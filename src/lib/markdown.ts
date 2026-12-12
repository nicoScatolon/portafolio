import { Marked, type Token } from "marked";
import { codeToHtml } from "shiki";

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

export async function renderMarkdown(markdown: string): Promise<string> {
  if (!markdown.trim()) {
    return "";
  }

  const highlightedBlocks = new WeakMap<Token, string>();

  const instance = new Marked({
    gfm: true,
    breaks: false,
    async: true,
    async walkTokens(token) {
      if (token.type === "code") {
        const html = await highlightCode(token.text, token.lang);
        highlightedBlocks.set(token, html);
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
