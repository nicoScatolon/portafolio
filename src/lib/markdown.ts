import { readdir } from "node:fs/promises";
import path from "node:path";
import { Marked, Renderer, type Token } from "marked";
import { codeToHtml } from "shiki";

export interface RenderMarkdownOptions {
  baseUrl?: string;
  projectSlug?: string;
}

const defaultRenderer = new Renderer();

function normalizePdfKey(filename: string): string {
  return filename.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
}

function isRelativePdfHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return false;
  }
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return false;
  }
  const withoutHashOrQuery = trimmed.split(/[?#]/)[0];
  return withoutHashOrQuery.toLowerCase().endsWith(".pdf");
}

async function findPdfInDir(
  baseDir: string,
  relativeDir: string,
  targetKey: string,
): Promise<string | null> {
  const fullDir = relativeDir ? path.join(baseDir, relativeDir) : baseDir;
  try {
    const entries = await readdir(fullDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && normalizePdfKey(entry.name) === targetKey) {
        return relativeDir ? `${relativeDir}/${entry.name}` : entry.name;
      }
    }
  } catch {
    // El directorio puede no existir
  }
  return null;
}

async function resolveLocalPdfHref(
  rawHref: string,
  baseUrl: string,
  projectSlug?: string,
): Promise<string | null> {
  if (!isRelativePdfHref(rawHref)) {
    return null;
  }

  const [cleanPath, suffix = ""] = rawHref.trim().split(/(?=[?#])/);
  let decodedPath = cleanPath;
  try {
    decodedPath = decodeURIComponent(cleanPath);
  } catch {
    // Conservar path original si contiene escapes inválidos
  }

  const targetKey = normalizePdfKey(path.posix.basename(decodedPath));
  const publicDir = path.resolve(process.cwd(), "public");

  const searchDirs = [
    ...(projectSlug ? [`pdfs/${projectSlug}`] : []),
    "pdfs",
    "",
  ];

  for (const dir of searchDirs) {
    const match = await findPdfInDir(publicDir, dir, targetKey);
    if (match) {
      const cleanBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      const encodedPath = match
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");
      return `${cleanBase}${encodedPath}${suffix}`;
    }
  }

  return null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function highlightCode(code: string, lang?: string): Promise<string> {
  const normalizedLang = lang?.trim().split(/\s+/)[0]?.toLowerCase() || "text";

  try {
    return await codeToHtml(code, {
      lang: normalizedLang,
      theme: "github-dark",
    });
  } catch {
    try {
      return await codeToHtml(code, {
        lang: "text",
        theme: "github-dark",
      });
    } catch {
      return `<pre class="shiki fallback-pre"><code>${escapeHtml(code)}</code></pre>`;
    }
  }
}

export async function renderMarkdown(
  markdown: string,
  options: RenderMarkdownOptions = {},
): Promise<string> {
  if (!markdown.trim()) {
    return "";
  }

  const baseUrl = options.baseUrl ?? "/";
  const highlightedBlocks = new WeakMap<Token, string>();

  const instance = new Marked({
    gfm: true,
    breaks: false,
    async: true,
    async walkTokens(token) {
      if (token.type === "code") {
        const html = await highlightCode(token.text, token.lang);
        highlightedBlocks.set(token, html);
        return;
      }

      if (token.type === "link" && token.href) {
        const resolved = await resolveLocalPdfHref(
          token.href,
          baseUrl,
          options.projectSlug,
        );
        if (resolved) {
          token.href = resolved;
        }
      }
    },
    renderer: {
      code(token) {
        const cached = highlightedBlocks.get(token);
        if (cached) {
          return cached;
        }
        return `<pre><code>${escapeHtml(token.text)}</code></pre>`;
      },
      link(token) {
        const html = defaultRenderer.link.call(this, token);
        if (/\.pdf(?:[?#]|$)/i.test(token.href)) {
          return html.replace("<a ", '<a target="_blank" rel="noopener noreferrer" ');
        }
        return html;
      },
    },
    hooks: {
      postprocess(html) {
        return html
          .replace(/<table>/g, '<div class="table-wrapper"><table>')
          .replace(/<\/table>/g, "</table></div>");
      },
    },
  });

  return instance.parse(markdown);
}
