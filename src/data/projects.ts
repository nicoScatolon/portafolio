import { z } from "zod";
import { GITHUB_USER, PORTFOLIO_REPOS } from "./portfolio.config";
import rawGenerated from "./projects.generated.json";

export const ProjectMediaSchema = z.object({
  type: z.enum(["image", "video"]),
  src: z.string().min(1),
  poster: z.string().min(1).optional(),
  position: z.string().min(1).optional(),
});

const PortfolioConfigEntrySchema = z.object({
  repo: z.string().min(1),
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  techs: z.array(z.string().min(1)),
  tools: z.array(z.string().min(1)).optional(),
  demo: z.string().min(1).optional(),
  media: ProjectMediaSchema.optional(),
});

const GeneratedRepoSchema = z.object({
  repo: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  htmlUrl: z.string().url(),
  pushedAt: z.string(),
  homepage: z.string().nullable().optional(),
  defaultBranch: z.string().min(1),
  readme: z.string(),
});

const GeneratedProjectsFileSchema = z.object({
  generatedAt: z.string(),
  owner: z.string(),
  projects: z.array(GeneratedRepoSchema),
});

export const ProjectSchema = z.object({
  slug: z.string().min(1),
  repo: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  readme: z.string(),
  techs: z.array(z.string()),
  tools: z.array(z.string()),
  github: z.string().url(),
  demo: z.string().optional(),
  pushedAt: z.string(),
  defaultBranch: z.string().min(1),
  media: ProjectMediaSchema.optional(),
});

export type ProjectMedia = z.infer<typeof ProjectMediaSchema>;
export type Project = z.infer<typeof ProjectSchema>;

const validatedConfig = z.array(PortfolioConfigEntrySchema).parse(PORTFOLIO_REPOS);
const validatedGenerated = GeneratedProjectsFileSchema.parse(rawGenerated);

const generatedByRepo = new Map(
  validatedGenerated.projects.map((item) => [item.repo, item]),
);

function normalizeDemoUrl(url?: string | null): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export const projectsSyncMeta = {
  generatedAt: validatedGenerated.generatedAt,
  owner: validatedGenerated.owner,
};

export const projects: Project[] = validatedConfig.map((config) => {
  const generated = generatedByRepo.get(config.repo);

  return ProjectSchema.parse({
    slug: config.repo,
    repo: config.repo,
    title: config.title ?? generated?.name ?? config.repo,
    description:
      config.description ??
      (generated?.description || "Repositorio sincronizado desde GitHub."),
    readme: generated?.readme ?? "",
    techs: config.techs,
    tools: config.tools ?? [],
    github:
      generated?.htmlUrl ??
      `https://github.com/${encodeURIComponent(GITHUB_USER)}/${encodeURIComponent(config.repo)}`,
    demo: normalizeDemoUrl(config.demo) ?? normalizeDemoUrl(generated?.homepage),
    pushedAt: generated?.pushedAt ?? "",
    defaultBranch: generated?.defaultBranch ?? "main",
    media: config.media,
  });
});

export function resolveAssetUrl(
  src: string,
  baseUrl: string = import.meta.env.BASE_URL,
): string {
  if (/^(https?:)?\/\//i.test(src) || src.startsWith("data:")) {
    return src;
  }
  const cleanBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const cleanSrc = src.replace(/^\/+/, "");
  return `${cleanBase}${cleanSrc}`;
}
