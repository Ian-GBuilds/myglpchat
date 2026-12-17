import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { CATEGORIES } from "./site.mjs";

const DATE_PREFIX_RE = /^\d{4}-\d{2}-\d{2}-/;
const CATEGORY_SET = new Set(CATEGORIES);

function toIsoDate(value, field, file) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value.trim())) {
    return value.trim().slice(0, 10);
  }
  throw new Error(`Invalid ${field} in ${file}: expected YYYY-MM-DD`);
}

export function parseArticleFile(filePath) {
  const filename = path.basename(filePath);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error(`Missing required title in ${filename}`);
  }
  if (typeof data.dek !== "string" || !data.dek.trim()) {
    throw new Error(`Missing required dek in ${filename}`);
  }
  const date = toIsoDate(data.date, "date", filename);
  if (typeof data.category !== "string" || !CATEGORY_SET.has(data.category)) {
    throw new Error(
      `Invalid category ${JSON.stringify(data.category)} in ${filename}; expected one of ${CATEGORIES.join(", ")}`
    );
  }

  const tags = Array.isArray(data.tags) ? data.tags.filter((t) => typeof t === "string") : [];
  const sources = Array.isArray(data.sources)
    ? data.sources
        .filter((s) => s && typeof s === "object" && typeof s.title === "string" && typeof s.url === "string")
        .map((s) => ({ title: s.title, url: s.url }))
    : [];

  const stem = filename.replace(/\.mdx?$/i, "");
  const slug = stem.replace(DATE_PREFIX_RE, "");
  const rawHtml = marked.parse(content, { async: false });
  const html = sanitizeHtml(rawHtml, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "h3", "figure", "figcaption"]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ["src", "alt", "title", "loading"],
      a: ["href", "name", "target", "rel"],
    },
  });

  return {
    slug,
    title: data.title.trim(),
    dek: data.dek.trim(),
    date,
    updated: data.updated ? toIsoDate(data.updated, "updated", filename) : undefined,
    category: data.category,
    tags,
    sources,
    draft: Boolean(data.draft),
    hero: typeof data.hero === "string" && data.hero.trim() ? data.hero.trim() : undefined,
    heroAlt: typeof data.heroAlt === "string" && data.heroAlt.trim() ? data.heroAlt.trim() : undefined,
    featured: typeof data.featured === "boolean" ? data.featured : undefined,
    markdown: content,
    html,
  };
}

export function loadPublishedArticles(articlesDir = path.join(process.cwd(), "src", "content", "articles")) {
  if (!fs.existsSync(articlesDir)) return [];
  return fs
    .readdirSync(articlesDir)
    .filter((f) => /\.mdx?$/i.test(f) && f.toLowerCase() !== "readme.md")
    .map((f) => parseArticleFile(path.join(articlesDir, f)))
    .filter((a) => !a.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}
