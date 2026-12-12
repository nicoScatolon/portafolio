import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GITHUB_USER, PORTFOLIO_REPOS } from "../src/data/portfolio.config";

interface GitHubRepoApiResponse {
  name: string;
  description: string | null;
  html_url: string;
  pushed_at: string;
  homepage: string | null;
  default_branch: string;
}

interface GitHubReadmeApiResponse {
  path: string;
  encoding?: string;
  content?: string;
  download_url?: string | null;
}

export interface GeneratedProject {
  repo: string;
  name: string;
  description: string;
  htmlUrl: string;
  pushedAt: string;
  homepage: string | null;
  defaultBranch: string;
  readme: string;
}

export interface GeneratedProjectsFile {
  generatedAt: string;
  owner: string;
  projects: GeneratedProject[];
}

const IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".svg",
  ".avif",
  ".bmp",
  ".ico",
]);

function loadLocalEnv(): void {
  const loadEnvFile = (process as NodeJS.Process & { loadEnvFile?: (path?: string) => void }).loadEnvFile;
  if (typeof loadEnvFile !== "function") return;
  try {
    loadEnvFile();
  } catch {
    // .env es opcional
  }
}

function buildHeaders(accept = "application/vnd.github+json"): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: accept,
    "User-Agent": "portafolio-sync-github",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function fetchGitHubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: buildHeaders() });

  if (!response.ok) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    const rateHint =
      response.status === 403 && remaining === "0"
        ? " (rate limit excedido; configurá GITHUB_TOKEN para aumentar el límite)"
        : "";
    throw new Error(`Error ${response.status} al consultar ${url}${rateHint}`);
  }

  return (await response.json()) as T;
}

async function fetchRepoReadme(
  owner: string,
  repo: string,
): Promise<{ content: string; readmePath: string }> {
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`;
  const response = await fetch(url, { headers: buildHeaders() });

  if (response.status === 404) {
    console.warn(`⚠️  El repositorio ${owner}/${repo} no tiene README.md`);
    return { content: "", readmePath: "README.md" };
  }

  if (!response.ok) {
    throw new Error(`Error ${response.status} al obtener README de ${owner}/${repo}`);
  }

  const data = (await response.json()) as GitHubReadmeApiResponse;
  const readmePath = data.path || "README.md";

  if (data.content && data.encoding === "base64") {
    return {
      content: Buffer.from(data.content, "base64").toString("utf-8"),
      readmePath,
    };
  }

  if (data.download_url) {
    const rawRes = await fetch(data.download_url, {
      headers: buildHeaders("text/plain"),
    });
    if (rawRes.ok) {
      return { content: await rawRes.text(), readmePath };
    }
  }

  return { content: "", readmePath };
}

function isRelativeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return false;
  }
  return !/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
}

function toRawGitHubUrl(
  rawTarget: string,
  owner: string,
  repo: string,
  defaultBranch: string,
  readmeDir: string,
): string {
  const trimmed = rawTarget.trim();
  const unwrapped =
    trimmed.startsWith("<") && trimmed.endsWith(">")
      ? trimmed.slice(1, -1).trim()
      : trimmed;

  if (!isRelativeUrl(unwrapped)) {
    return rawTarget;
  }

  const encodedBranch = encodeURIComponent(defaultBranch);
  const repoRootBase = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodedBranch}/`;
  const readmeDirBase = readmeDir
    ? `${repoRootBase}${readmeDir.split("/").filter(Boolean).map(encodeURIComponent).join("/")}/`
    : repoRootBase;

  const base = unwrapped.startsWith("/") ? repoRootBase : readmeDirBase;
  const relativePart = unwrapped.startsWith("/") ? unwrapped.slice(1) : unwrapped;

  try {
    const resolved = new URL(relativePart, base).toString();
    return resolved.startsWith(repoRootBase) ? resolved : rawTarget;
  } catch {
    return rawTarget;
  }
}

function hasImageExtension(target: string): boolean {
  const clean = target.trim().replace(/^<|>$/g, "").split(/[?#]/)[0];
  const ext = path.posix.extname(clean).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}

function rewriteSegmentImages(
  segment: string,
  imageRefIds: Set<string>,
  owner: string,
  repo: string,
  defaultBranch: string,
  readmeDir: string,
): string {
  // 1. Imágenes Markdown inline: ![alt](url) o ![alt](url "title")
  let out = segment.replace(
    /!\[([^\]]*)\]\((<[^>]+>|[^\s)]+)(\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\)/g,
    (match, alt: string, target: string, titlePart: string | undefined) => {
      const resolved = toRawGitHubUrl(target, owner, repo, defaultBranch, readmeDir);
      if (resolved === target) return match;
      return `![${alt}](${resolved}${titlePart ?? ""})`;
    },
  );

  // 2. Definiciones por referencia: [id]: ./ruta/imagen.png
  out = out.replace(
    /^(\[([^\]]+)\]:\s*)(<[^>]+>|\S+)(.*)$/gm,
    (match, prefix: string, refId: string, target: string, rest: string) => {
      const isImageRef = imageRefIds.has(refId.toLowerCase()) || hasImageExtension(target);
      if (!isImageRef) return match;
      const resolved = toRawGitHubUrl(target, owner, repo, defaultBranch, readmeDir);
      if (resolved === target) return match;
      return `${prefix}${resolved}${rest}`;
    },
  );

  // 3. Etiquetas HTML <img ... src="...">
  out = out.replace(
    /<img\b([^>]*?)\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')([^>]*)>/gi,
    (match, before: string, doubleSrc: string | undefined, singleSrc: string | undefined, after: string) => {
      const quote = doubleSrc !== undefined ? '"' : "'";
      const originalSrc = doubleSrc ?? singleSrc ?? "";
      const resolved = toRawGitHubUrl(originalSrc, owner, repo, defaultBranch, readmeDir);
      if (resolved === originalSrc) return match;
      return `<img${before}src=${quote}${resolved}${quote}${after}>`;
    },
  );

  return out;
}

export function rewriteReadmeImages(
  markdown: string,
  owner: string,
  repo: string,
  defaultBranch: string,
  readmePath = "README.md",
): string {
  if (!markdown) return "";

  const normalizedDir = path.posix.dirname(readmePath);
  const readmeDir = normalizedDir === "." ? "" : normalizedDir;

  // Recolectar referencias usadas por sintaxis de imagen ![alt][id] o ![id][]
  const imageRefIds = new Set<string>();
  for (const match of markdown.matchAll(/!\[([^\]]*)\]\[([^\]]*)\]/g)) {
    const id = (match[2] || match[1]).trim().toLowerCase();
    if (id) imageRefIds.add(id);
  }

  // Preservar bloques de código cercados sin alterar su contenido
  const parts = markdown.split(/(^(?:```|~~~)[\s\S]*?^(?:```|~~~)[ \t]*$)/gm);
  return parts
    .map((part, index) =>
      index % 2 === 1
        ? part
        : rewriteSegmentImages(part, imageRefIds, owner, repo, defaultBranch, readmeDir),
    )
    .join("");
}

async function syncRepositories(): Promise<void> {
  loadLocalEnv();

  if (PORTFOLIO_REPOS.length === 0) {
    console.warn("⚠️  PORTFOLIO_REPOS está vacío.");
  }

  const results: GeneratedProject[] = [];

  for (const entry of PORTFOLIO_REPOS) {
    const repoUrl = `https://api.github.com/repos/${encodeURIComponent(GITHUB_USER)}/${encodeURIComponent(entry.repo)}`;
    console.log(`🔄 Sincronizando ${GITHUB_USER}/${entry.repo}...`);

    const repoData = await fetchGitHubJson<GitHubRepoApiResponse>(repoUrl);
    const { content: rawReadme, readmePath } = await fetchRepoReadme(GITHUB_USER, entry.repo);
    const rewrittenReadme = rewriteReadmeImages(
      rawReadme,
      GITHUB_USER,
      entry.repo,
      repoData.default_branch,
      readmePath,
    );

    results.push({
      repo: entry.repo,
      name: repoData.name,
      description: repoData.description?.trim() ?? "",
      htmlUrl: repoData.html_url,
      pushedAt: repoData.pushed_at,
      homepage: repoData.homepage?.trim() || null,
      defaultBranch: repoData.default_branch,
      readme: rewrittenReadme,
    });
  }

  const output: GeneratedProjectsFile = {
    generatedAt: new Date().toISOString(),
    owner: GITHUB_USER,
    projects: results,
  };

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const outputPath = path.resolve(currentDir, "../src/data/projects.generated.json");

  await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf-8");
  console.log(`✅ ${results.length} repositorios guardados en ${outputPath}`);
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  syncRepositories().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`❌ Error sincronizando repositorios de GitHub: ${message}`);
    process.exitCode = 1;
  });
}
