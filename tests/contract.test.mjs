import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadPublishedArticles, parseArticleFile } from "../lib/articles.mjs";
import { CATEGORIES } from "../lib/site.mjs";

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
