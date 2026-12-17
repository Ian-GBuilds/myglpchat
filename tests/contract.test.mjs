import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadPublishedArticles, parseArticleFile } from "../lib/articles.mjs";
import { CATEGORIES } from "../lib/site.mjs";
import { buildSite } from "../scripts/build.mjs";

test("loads contract-compliant markdown and hides drafts", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bsig-contract-"));
  const cat = CATEGORIES[0];
  fs.writeFileSync(
    path.join(tmp, "2026-07-19-live-article.md"),
    `---
title: Live Contract Article
dek: Summary sentence for SEO and cards.
date: 2026-07-19
category: ${cat}
tags:
  - peptides
sources:
  - title: PubMed Study
    url: https://pubmed.ncbi.nlm.nih.gov/1/
draft: false
---

## Key takeaway

Body paragraph with **bold** text.
`
  );
  fs.writeFileSync(
    path.join(tmp, "2026-07-20-hidden-draft.md"),
    `---
title: Hidden Draft
dek: Must never appear.
date: 2026-07-20
category: ${cat}
tags: []
sources: []
draft: true
---

Secret draft body.
`
  );

  const published = loadPublishedArticles(tmp);
  assert.equal(published.length, 1);
  assert.equal(published[0].slug, "live-article");
  assert.equal(published[0].category, cat);
  assert.match(published[0].html, /<strong>bold<\/strong>/);
  assert.equal(published[0].headings.length, 1);
  assert.equal(published[0].headings[0].id, "key-takeaway");
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("rejects unknown category enum value", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bsig-contract-"));
  const bad = path.join(tmp, "2026-07-19-bad.md");
  fs.writeFileSync(
    bad,
    `---
title: Bad Cat
dek: Should fail validation.
date: 2026-07-19
category: not-a-real-category
draft: false
---
Body.
`
  );
  assert.throws(() => parseArticleFile(bad), /Invalid category/);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("buildSite renders published articles and excludes drafts from all outputs including search index", () => {
  const tmpArticles = fs.mkdtempSync(path.join(os.tmpdir(), "bsig-articles-"));
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), "bsig-dist-"));
  const cat = CATEGORIES[0];

  fs.writeFileSync(
    path.join(tmpArticles, "2026-08-01-public-guide.md"),
    `---
title: Public Guide Title
dek: Public guide dek summary.
date: 2026-08-01
category: ${cat}
tags:
  - semaglutide
sources:
  - title: NEJM Trial
    url: https://www.nejm.org/
draft: false
---

## First Section

Some clinical detail here.
`
  );
  fs.writeFileSync(
    path.join(tmpArticles, "2026-08-02-secret-draft.md"),
    `---
title: Secret Draft Leak Check
dek: Should never leak anywhere.
date: 2026-08-02
category: ${cat}
tags: []
sources: []
draft: true
---

Top secret draft content.
`
  );

  const built = buildSite(tmpArticles, tmpDist);
  assert.equal(built.length, 1);

  const indexHtml = fs.readFileSync(path.join(tmpDist, "index.html"), "utf-8");
  const articleHtml = fs.readFileSync(path.join(tmpDist, "articles/public-guide/index.html"), "utf-8");
  const rss = fs.readFileSync(path.join(tmpDist, "rss.xml"), "utf-8");
  const sitemap = fs.readFileSync(path.join(tmpDist, "sitemap.xml"), "utf-8");
  const searchIndex = fs.readFileSync(path.join(tmpDist, "search-index.json"), "utf-8");

  assert.match(indexHtml, /Public Guide Title/);
  assert.match(articleHtml, /id="first-section"/);
  assert.match(rss, /Public Guide Title/);
  assert.match(sitemap, /\/articles\/public-guide\//);
  assert.match(searchIndex, /Public Guide Title/);

  // Draft must be completely absent everywhere
  for (const content of [indexHtml, rss, sitemap, searchIndex]) {
    assert.doesNotMatch(content, /Secret Draft Leak Check/);
    assert.doesNotMatch(content, /secret-draft/);
  }
  assert.equal(fs.existsSync(path.join(tmpDist, "articles/secret-draft/index.html")), false);

  // Core interactive pages and assets exist
  for (const rel of [
    "qa/index.html",
    "tools/index.html",
    "visit-prep/index.html",
    "assets/styles.css",
    "assets/app.js",
  ]) {
    assert.equal(fs.existsSync(path.join(tmpDist, rel)), true, `Missing expected build output: ${rel}`);
  }

  fs.rmSync(tmpArticles, { recursive: true, force: true });
  fs.rmSync(tmpDist, { recursive: true, force: true });
});

test("all repository articles validate cleanly against the Biosignal contract", () => {
  const articles = loadPublishedArticles();
  assert.ok(articles.length >= 6, "Expected foundational articles in src/content/articles");
  for (const a of articles) {
    assert.ok(a.title && a.dek && a.date && CATEGORIES.includes(a.category));
    assert.ok(a.sources.length > 0, `Expected clinical sources on ${a.slug}`);
  }
});
