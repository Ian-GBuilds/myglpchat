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

function slugifyHeading(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z0-9#]+;/gi, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64) || "section";
}

function stripTags(html) {
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function addHeadingIdsAndExtract(html) {
  const headings = [];
  const used = new Map();

  const updated = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/gi, (_, levelStr, inner) => {
    const level = Number(levelStr);
    const text = stripTags(inner);
    let baseId = slugifyHeading(text);
    const count = used.get(baseId) || 0;
    used.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    headings.push({ id, text, level });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html: updated, headings };
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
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
  const sanitized = sanitizeHtml(rawHtml, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "h3",
      "figure",
      "figcaption",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "blockquote",
      "hr",
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ["src", "alt", "title", "loading"],
      a: ["href", "name", "target", "rel"],
      h2: ["id"],
      h3: ["id"],
      th: ["align", "scope"],
      td: ["align"],
    },
  });

  const { html, headings } = addHeadingIdsAndExtract(sanitized);
  const plain = stripTags(html);
  const wordCount = plain ? plain.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.round(wordCount / 220));

  return {
    slug,
    title: data.title.trim(),
    dek: data.dek.trim(),
    date,
    displayDate: formatDisplayDate(date),
    updated: data.updated ? toIsoDate(data.updated, "updated", filename) : undefined,
    displayUpdated: data.updated ? formatDisplayDate(toIsoDate(data.updated, "updated", filename)) : undefined,
    category: data.category,
    tags,
    sources,
    draft: Boolean(data.draft),
    hero: typeof data.hero === "string" && data.hero.trim() ? data.hero.trim() : undefined,
    heroAlt: typeof data.heroAlt === "string" && data.heroAlt.trim() ? data.heroAlt.trim() : undefined,
    featured: typeof data.featured === "boolean" ? data.featured : undefined,
    markdown: content,
    html,
    headings,
    wordCount,
    readingTime,
    plainText: plain.slice(0, 400),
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

export function getRelatedArticles(current, allArticles, limit = 3) {
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));
  return allArticles
    .filter((a) => a.slug !== current.slug)
    .map((a) => {
      let score = a.category === current.category ? 3 : 0;
      for (const t of a.tags) {
        if (currentTags.has(t.toLowerCase())) score += 2;
      }
      return { article: a, score };
    })
    .sort((a, b) => b.score - a.score || (a.article.date < b.article.date ? 1 : -1))
    .slice(0, limit)
    .map((x) => x.article);
}
