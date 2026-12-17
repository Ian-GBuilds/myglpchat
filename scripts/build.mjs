import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getRelatedArticles, loadPublishedArticles } from "../lib/articles.mjs";
import { GLOSSARY, MEDICATIONS, QA_ITEMS, QA_STAGES, RED_FLAGS, TITRATION_MODELS } from "../lib/qa-data.mjs";
import { CATEGORY_LABELS, CATEGORY_MAP, SITE } from "../lib/site.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_DIST = path.join(ROOT, "dist");
const ASSETS_SRC = path.join(ROOT, "src", "assets");

function esc(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escAttrJson(obj) {
  return esc(JSON.stringify(obj));
}

const ICONS = {
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  clipboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h6"/></svg>`,
  plus: `<svg class="icon-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
  check: `<svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  chevron: `<svg class="qa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
};

function subscribeWidget(heading = SITE.ctaHeading, sub = SITE.ctaSub) {
  return `
<div class="bsig-subscribe" data-endpoint="https://biosignal.dev/api/subscribe" data-source="${esc(SITE.domain)}">
  <form class="bsig-form" novalidate>
    <label class="bsig-label">${esc(heading)}</label>
    ${sub ? `<p class="bsig-subcopy">${esc(sub)}</p>` : ""}
    <div class="bsig-row">
      <input class="bsig-email" type="email" name="email" placeholder="you@example.com" required autocomplete="email" aria-label="Email address" />
      <button class="bsig-btn" type="submit">Get the briefing</button>
    </div>
    <label class="bsig-consent">
      <input type="checkbox" name="consent" required />
      <span>I agree to receive peptide-information emails and the newsletter from the Biosignal network.</span>
    </label>
    <input class="bsig-hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" />
    <p class="bsig-msg" role="status" aria-live="polite"></p>
  </form>
</div>`;
}

function renderSavePrepButton({ id, kind, text, href = "", label = "Visit Prep" }) {
  return `<button type="button" class="save-prep-btn" data-save-prep data-prep-id="${esc(id)}" data-prep-kind="${esc(kind)}" data-prep-text="${esc(text)}" data-prep-href="${esc(href)}" data-default-label="${esc(label)}" aria-pressed="false">${ICONS.plus}${ICONS.check}<span data-prep-label>${esc(label)}</span></button>`;
}

function renderQaItem(q, openFirst = false) {
  const searchBlob = `${q.question} ${q.shortAnswer} ${q.detail} ${q.meds.join(" ")} ${q.stage}`;
  return `<article class="qa-item${openFirst ? " is-open" : ""}" id="${esc(q.id)}" data-stage="${esc(q.stage)}" data-meds="${esc(q.meds.join(","))}" data-search="${esc(searchBlob)}">
  <button type="button" class="qa-trigger" aria-expanded="${openFirst ? "true" : "false"}">
    <span class="qa-q-text">${esc(q.question)}</span>
    ${ICONS.chevron}
  </button>
  <div class="qa-body">
    <p class="qa-short">${esc(q.shortAnswer)}</p>
    <p class="qa-detail">${esc(q.detail)}</p>
    <p class="qa-source">Source: ${esc(q.sourceLabel)}</p>
    <div class="qa-footer-actions">
      ${renderSavePrepButton({
        id: q.id,
        kind: "Question for prescriber",
        text: q.doctorPrompt,
        href: `/articles/${q.articleSlug}/`,
        label: "Add to Visit Prep",
      })}
      <a class="read-link" href="/articles/${esc(q.articleSlug)}/" style="font-size:.82rem">Read full guide ${ICONS.arrowRight}</a>
    </div>
  </div>
</article>`;
}

function renderStoryCard(a) {
  const catLabel = CATEGORY_LABELS[a.category] || a.category;
  const searchBlob = `${a.title} ${a.dek} ${catLabel} ${a.tags.join(" ")}`;
  return `<article class="story-card" data-article-card data-cat="${esc(a.category)}" data-search="${esc(searchBlob)}">
  <div>
    <div class="meta-line">
      <a class="story-card-cat" href="/category/${esc(a.category)}/">${esc(catLabel)}</a>
      <span class="meta-sep">·</span>
      <span>${esc(a.displayDate || a.date)}</span>
      <span class="meta-sep">·</span>
      <span>${a.readingTime} min read</span>
    </div>
    <h3><a href="/articles/${esc(a.slug)}/">${esc(a.title)}</a></h3>
    <p>${esc(a.dek)}</p>
  </div>
  <div class="story-card-foot">
    <a class="read-link" href="/articles/${esc(a.slug)}/">Read guide ${ICONS.arrowRight}</a>
    ${renderSavePrepButton({
      id: `article-${a.slug}`,
      kind: "Reading note",
      text: `Discuss findings from: "${a.title}"`,
      href: `/articles/${a.slug}/`,
      label: "Save",
    })}
  </div>
</article>`;
}

function renderWorkbenchSection({ compact = false } = {}) {
  const medCards = MEDICATIONS.map((m) => {
    const pct = Math.min(100, Math.round((m.trialLossPct / 24) * 100));
    const stepsHtml = m.steps.map((s) => `<span class="step-pill">${esc(s)}</span>`).join("");
    return `<div class="med-card" data-med-card data-costs="${escAttrJson(m.costs)}">
      <div class="med-head">
        <div>
          <h3 class="med-name">${esc(m.name)}</h3>
          <div class="med-generic">${esc(m.generic)} · ${esc(m.maker)}</div>
        </div>
        <span class="tag-pill">${esc(m.halfLifeDays)}d half-life</span>
      </div>
      <p class="med-mech"><strong>${esc(m.mechanism)}</strong> — ${esc(m.fdaIndications)}</p>
      <div class="cost-callout">
        <div class="cost-figure" data-cost-figure>${esc(m.costs.covered.range)}</div>
        <p class="cost-note" data-cost-note>${esc(m.costs.covered.note)}</p>
      </div>
      <div class="trial-bar-block">
        <div class="trial-bar-meta">
          <span>${esc(m.trialName)}</span>
          <strong>${esc(m.trialLossPct)}% avg loss</strong>
        </div>
        <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${pct}%"></div></div>
        <div style="font-size:.77rem;color:var(--muted)">${esc(m.headToHeadNote)}</div>
      </div>
      <div class="ladder-row">
        <span class="ladder-label">Dose ladder</span>
        ${stepsHtml}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:6px">
        <span style="font-family:var(--font-mono);font-size:.72rem;color:var(--muted)">List: ${esc(m.costs.listPrice)}</span>
        ${renderSavePrepButton({
          id: `med-compare-${m.id}`,
          kind: "Medication comparison",
          text: `Review ${m.name} (${m.generic}) — formulary tier, cash-pay vs. PA options, and starting titration.`,
          href: "/tools/",
          label: "Visit Prep",
        })}
      </div>
    </div>`;
  }).join("");

  const dayButtons = [0, 1, 2, 3, 4, 5, 6]
    .map(
      (d) =>
        `<button type="button" class="day-btn${d === 2 ? " is-active" : ""}" data-pk-day="${d}" aria-pressed="${d === 2 ? "true" : "false"}">${d === 0 ? "Shot" : "Day " + d}</button>`
    )
    .join("");

  const redFlagsList = RED_FLAGS.map((r) => `<li>${esc(r)}</li>`).join("");

  const headerRow = compact
    ? `<div class="section-header-row">
    <div>
      <p class="kicker"><span class="kicker-dot"></span>Interactive Patient Tools</p>
      <h2 class="section-heading">Compare real costs &amp; map your shot-day week</h2>
    </div>
    <a class="read-link" href="/tools/">Open full tools hub ${ICONS.arrowRight}</a>
  </div>`
    : "";

  return `<section class="workbench-section" id="tools" data-workbench${compact ? "" : ' style="margin-top:26px"'}>
  ${headerRow}
  <div class="workbench-shell">
    <div class="workbench-tabs" role="tablist" aria-label="GLP-1 Interactive Tools">
      <button type="button" class="wb-tab is-active" role="tab" aria-selected="true" data-wb-tab="compare">
        <span class="wb-tab-kicker">Tool 01 · Access &amp; Trial Data</span>
        <span class="wb-tab-title">Medication &amp; Real-Cost Explorer</span>
      </button>
      <button type="button" class="wb-tab" role="tab" aria-selected="false" data-wb-tab="titration">
        <span class="wb-tab-kicker">Tool 02 · Pharmacokinetics</span>
        <span class="wb-tab-title">Shot-Day Curve &amp; Side-Effect Window</span>
      </button>
    </div>

    <div class="wb-panel" role="tabpanel" data-wb-panel="compare" data-cost-explorer>
      <div class="coverage-bar">
        <span class="coverage-label">Choose your coverage situation:</span>
        <div class="coverage-pills" role="group" aria-label="Coverage scenario">
          <button type="button" class="chip-btn is-active" data-coverage-mode="covered" aria-pressed="true">Commercial insurance (covered)</button>
          <button type="button" class="chip-btn" data-coverage-mode="deniedCommercial" aria-pressed="false">Commercial plan denied / excluded</button>
          <button type="button" class="chip-btn" data-coverage-mode="uninsuredMedicare" aria-pressed="false">Uninsured or Medicare</button>
        </div>
      </div>
      <div class="med-grid">${medCards}</div>
      <p style="margin:16px 0 0;font-size:.8rem;color:var(--muted)">
        Pricing reflects manufacturer direct-pay programs and typical insured copay structures in 2026; exact out-of-pocket costs depend on plan formulary, deductible status, and current manufacturer terms. Trial percentages come from separate pivotal trials except where SURMOUNT-5 head-to-head results are noted.
      </p>
    </div>

    <div class="wb-panel" role="tabpanel" data-wb-panel="titration" hidden data-pk-explorer>
      <script type="application/json" data-pk-json>${JSON.stringify(TITRATION_MODELS).replaceAll("</", "<\\/")}</script>
      <div class="pk-controls">
        <div style="display:flex;flex-wrap:wrap;gap:8px" role="group" aria-label="Select molecule">
          <button type="button" class="chip-btn is-active" data-pk-med="semaglutide" aria-pressed="true">Semaglutide (Wegovy / Ozempic)</button>
          <button type="button" class="chip-btn" data-pk-med="tirzepatide" aria-pressed="false">Tirzepatide (Zepbound / Mounjaro)</button>
        </div>
        <span style="font-family:var(--font-mono);font-size:.74rem;color:var(--muted)">Click any day below to inspect that window</span>
      </div>
      <div class="pk-layout">
        <div>
          <div class="pk-stats-row">
            <div class="pk-stat"><span class="pk-stat-label">Half-life</span><span class="pk-stat-val" data-pk-halflife>~7 days</span></div>
            <div class="pk-stat"><span class="pk-stat-label">Typical Peak</span><span class="pk-stat-val" data-pk-peak>Day 1 to Day 3</span></div>
            <div class="pk-stat"><span class="pk-stat-label">Steady State</span><span class="pk-stat-val" data-pk-steadystate>4 to 5 weeks</span></div>
          </div>
          <div class="pk-chart-box">
            <svg class="pk-svg" viewBox="0 0 560 190" role="img" aria-label="Illustrative weekly GLP-1 plasma concentration curve across days 0 to 6">
              <defs>
                <linearGradient id="pkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#1B4D3E" stop-opacity="0.28" />
                  <stop offset="100%" stop-color="#1B4D3E" stop-opacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="36" y1="152" x2="536" y2="152" stroke="#DFD7C9" stroke-width="1" />
              <line x1="36" y1="88" x2="536" y2="88" stroke="#EDE6DA" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="36" y1="26" x2="536" y2="26" stroke="#EDE6DA" stroke-width="1" stroke-dasharray="4 4" />
              <text x="8" y="30" fill="#615A51" font-size="10" font-family="IBM Plex Mono, monospace">Peak</text>
              <text x="8" y="92" fill="#615A51" font-size="10" font-family="IBM Plex Mono, monospace">Mid</text>
              <text x="8" y="154" fill="#615A51" font-size="10" font-family="IBM Plex Mono, monospace">Low</text>
              <path data-pk-area d="" fill="url(#pkGrad)" />
              <line data-pk-vline x1="202" y1="20" x2="202" y2="152" stroke="#C2522D" stroke-width="1.5" stroke-dasharray="3 3" />
              <path data-pk-path d="" fill="none" stroke="#1B4D3E" stroke-width="3" stroke-linecap="round" />
              <circle data-pk-dot cx="202" cy="30" r="6.5" fill="#C2522D" stroke="#FFFFFF" stroke-width="2.5" />
              <g font-size="10.5" fill="#615A51" font-family="IBM Plex Mono, monospace" text-anchor="middle">
                <text x="36" y="174">Shot</text>
                <text x="119" y="174">D1</text>
                <text x="202" y="174">D2</text>
                <text x="286" y="174">D3</text>
                <text x="369" y="174">D4</text>
                <text x="452" y="174">D5</text>
                <text x="536" y="174">D6</text>
              </g>
            </svg>
            <div class="day-selector" role="group" aria-label="Day since injection">${dayButtons}</div>
          </div>
          <p style="margin:10px 0 0;font-size:.78rem;color:var(--muted)">
            Illustrative steady-state profile derived from FDA clinical pharmacology half-life and Tmax ranges. Individual absorption varies.
          </p>
        </div>

        <div>
          <div class="day-detail-card">
            <span class="day-badge" data-day-badge>Relative level: Peak</span>
            <h3 data-day-title>Day 2 · Peak Window</h3>
            <p data-day-expect></p>
            <div class="habit-box">
              <strong>Practical habit for this day</strong>
              <span data-day-habit></span>
            </div>
            <button type="button" class="save-prep-btn" data-save-prep data-day-save data-prep-id="pk-semaglutide-d2" data-prep-kind="Shot-day pattern" data-prep-text="" data-prep-href="/tools/?tool=titration" data-default-label="Add this day's note to Visit Prep" aria-pressed="false">
              ${ICONS.plus}${ICONS.check}<span data-prep-label>Add this day's note to Visit Prep</span>
            </button>
          </div>
          <details class="red-flag-box">
            <summary>When side effects are NOT normal — red flags to call a clinician about</summary>
            <ul>${redFlagsList}</ul>
          </details>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

function layout({ title, description, canonicalPath, body, activeNav = "", showProgress = false, ogType = "website" }) {
  const canonical = `https://${SITE.domain}${canonicalPath}`;
  const catLinks = SITE.categories
    .map(
      (c) =>
        `<a href="/category/${c.key}/"${activeNav === c.key ? ' aria-current="page"' : ""}>${esc(c.label)}</a>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:site_name" content="${esc(SITE.name)}" />
  <meta property="og:type" content="${esc(ogType)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta name="twitter:card" content="summary" />
  <link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="/rss.xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/styles.css" />
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  ${showProgress ? `<div class="read-progress" id="read-progress" aria-hidden="true"></div>` : ""}

  <header class="site-header">
    <div class="wrap">
      <div class="masthead-top">
        <a class="brand-lockup" href="/">
          <span class="brand-name">My GLP <em>Chat</em></span>
          <span class="brand-edition">${esc(SITE.editionLabel)}</span>
        </a>

        <nav class="primary-nav" aria-label="Primary">
          <a href="/articles/"${activeNav === "articles" ? ' aria-current="page"' : ""}>Guides</a>
          <a href="/qa/"${activeNav === "qa" ? ' aria-current="page"' : ""}>Reader Q&amp;A</a>
          <a href="/tools/"${activeNav === "tools" ? ' aria-current="page"' : ""}>Cost &amp; Shot Tools</a>
          <a href="/visit-prep/"${activeNav === "visit-prep" ? ' aria-current="page"' : ""}>Visit Prep</a>
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-pill-btn" data-open-search aria-label="Search guides and Q&A">
            ${ICONS.search}
            <span class="search-btn-label">Search</span>
            <kbd class="kbd-hint">/</kbd>
          </button>
          <button type="button" class="icon-pill-btn prep-btn" data-open-drawer aria-label="Open Doctor Visit Prep list">
            ${ICONS.clipboard}
            <span>Visit Prep</span>
            <span class="prep-count" data-prep-count data-empty="true">0</span>
          </button>
        </div>
      </div>

      <nav class="mobile-nav-strip" aria-label="Mobile navigation">
        <a href="/"${activeNav === "home" ? ' aria-current="page"' : ""}>Front Desk</a>
        <a href="/articles/"${activeNav === "articles" ? ' aria-current="page"' : ""}>Guides</a>
        <a href="/qa/"${activeNav === "qa" ? ' aria-current="page"' : ""}>Reader Q&amp;A</a>
        <a href="/tools/"${activeNav === "tools" ? ' aria-current="page"' : ""}>Cost &amp; Shot Tools</a>
        <a href="/visit-prep/"${activeNav === "visit-prep" ? ' aria-current="page"' : ""}>Visit Prep</a>
      </nav>
    </div>

    <div class="section-ribbon">
      <div class="wrap ribbon-inner">
        <span class="ribbon-label">Desks:</span>
        ${catLinks}
      </div>
    </div>
  </header>

  <main id="main-content" class="wrap">${body}</main>

  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <div class="brand-name" style="font-size:1.35rem">My GLP <em>Chat</em></div>
        <p style="margin:8px 0 0;max-width:52ch">${esc(SITE.tagline)}</p>
        <div class="footer-links">
          <a href="/articles/">All Guides</a>
          <a href="/qa/">Reader Q&amp;A</a>
          <a href="/tools/">Cost &amp; Shot Tools</a>
          <a href="/visit-prep/">Doctor Visit Prep</a>
          <a href="/rss.xml">RSS</a>
          <a href="/sitemap.xml">Sitemap</a>
        </div>
        <div class="footer-disclaimer">${esc(SITE.disclaimer)}</div>
        <p style="margin:0;font-size:.8rem">© ${new Date().getFullYear()} ${esc(SITE.name)} · Independent editorial resource. Visit Prep notes stay privately in your browser.</p>
      </div>
      ${subscribeWidget()}
    </div>
  </footer>

  <!-- Instant Search Modal -->
  <div class="overlay-backdrop" id="search-modal-backdrop" hidden role="dialog" aria-modal="true" aria-label="Search My GLP Chat">
    <div class="search-modal">
      <div class="search-modal-head">
        ${ICONS.search}
        <input id="global-search-input" class="search-modal-input" type="search" placeholder="Search guides, sulfur burps, LillyDirect, SURMOUNT-5..." autocomplete="off" />
        <button type="button" class="remove-btn" data-close-search aria-label="Close search">${ICONS.close}</button>
      </div>
      <div class="search-results" id="global-search-results"></div>
    </div>
  </div>

  <!-- Visit Prep Slide-Over Drawer -->
  <div class="drawer-backdrop" id="prep-drawer-backdrop" hidden role="dialog" aria-modal="true" aria-label="Doctor Visit Prep Sheet">
    <div class="drawer-panel">
      <div class="drawer-head">
        <div>
          <h2>Doctor Visit Prep</h2>
          <div style="font-size:.79rem;color:var(--muted)">Saved privately on this device</div>
        </div>
        <button type="button" class="remove-btn" data-close-drawer aria-label="Close drawer">${ICONS.close}</button>
      </div>
      <div class="drawer-body">
        <ul class="saved-list" id="drawer-prep-list"></ul>
      </div>
      <div class="drawer-foot">
        <a class="btn-primary" href="/visit-prep/" style="flex:1;justify-content:center">Open full printable sheet</a>
        <button type="button" class="btn-secondary" data-copy-brief>Copy text</button>
      </div>
    </div>
  </div>

  <div class="toast" id="site-toast" role="status" aria-live="polite" hidden></div>
  <script src="/assets/app.js" defer></script>
</body>
</html>`;
}

export function buildSite(articlesDir, distDir = DEFAULT_DIST) {
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  // Copy static assets
  const assetsOut = path.join(distDir, "assets");
  fs.mkdirSync(assetsOut, { recursive: true });
  for (const file of ["styles.css", "app.js"]) {
    fs.copyFileSync(path.join(ASSETS_SRC, file), path.join(assetsOut, file));
  }

  function writePage(relPath, content) {
    const full = path.join(distDir, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, "utf-8");
  }

  const articles = loadPublishedArticles(articlesDir);
  const featured = articles.find((a) => a.featured) || articles[0];
  const restArticles = featured ? articles.filter((a) => a.slug !== featured.slug) : [];

  // 1. Front Page (/)
  const leadStoryHtml = featured
    ? `<div class="lead-story-box">
        <div class="meta-line">
          <a class="story-card-cat" href="/category/${esc(featured.category)}/">${esc(CATEGORY_LABELS[featured.category] || featured.category)}</a>
          <span class="meta-sep">·</span>
          <span>${esc(featured.displayDate)}</span>
          <span class="meta-sep">·</span>
          <span>${featured.readingTime} min read</span>
          ${featured.sources.length ? `<span class="meta-sep">·</span><span>${featured.sources.length} clinical sources</span>` : ""}
        </div>
        <h2><a href="/articles/${esc(featured.slug)}/">${esc(featured.title)}</a></h2>
        <p>${esc(featured.dek)}</p>
        <div class="story-actions">
          <a class="read-link" href="/articles/${esc(featured.slug)}/">Read the breakdown ${ICONS.arrowRight}</a>
          ${renderSavePrepButton({
            id: `article-${featured.slug}`,
            kind: "Reading note",
            text: `Discuss findings from: "${featured.title}"`,
            href: `/articles/${featured.slug}/`,
            label: "Save to Visit Prep",
          })}
        </div>
      </div>`
    : `<div class="lead-story-box">
        <p style="margin:0;color:var(--muted)">New evidence-linked GLP-1 guides publish here weekly. Use the Reader Desk and interactive tools while new issues arrive.</p>
      </div>`;

  const deskPreviewTabs = [
    { key: "all", label: "Top questions" },
    { key: "side-effects", label: "Side effects" },
    { key: "access-cost", label: "Cost & PA" },
    { key: "dosing", label: "Dosing" },
    { key: "long-term", label: "Maintenance" },
  ]
    .map(
      (t, i) =>
        `<button type="button" class="chip-btn${i === 0 ? " is-active" : ""}" data-stage-filter="${t.key}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(t.label)}</button>`
    )
    .join("");

  const deskQaHtml = QA_ITEMS.map((q, idx) => renderQaItem(q, idx === 0)).join("");

  const gridStories = (restArticles.length ? restArticles : articles).slice(0, 6);
  const storiesHtml =
    gridStories.length > 0
      ? `<div class="editorial-grid">${gridStories.map(renderStoryCard).join("")}</div>`
      : `<p style="color:var(--muted)">New reporting publishes here weekly.</p>`;

  const glossaryHtml = GLOSSARY.map(
    (g) => `<div class="glossary-card"><dt>${esc(g.term)}</dt><dd>${esc(g.definition)}</dd></div>`
  ).join("");

  writePage(
    "index.html",
    layout({
      title: `${SITE.name} — ${SITE.tagline}`,
      description: SITE.tagline,
      canonicalPath: "/",
      activeNav: "home",
      body: `
<section class="front-desk">
  <div class="hero-editorial">
    <p class="kicker"><span class="kicker-dot"></span>Patient-First GLP-1 Reporting &amp; Tools</p>
    <h1 class="display-h1">Straight talk on GLP&#8209;1 medications, built for the <em>week between shots</em>.</h1>
    <p class="lead-copy">${esc(SITE.heroSub)}</p>

    <div class="situation-strip">
      <p class="situation-label">Jump straight to what you're dealing with:</p>
      <div class="situation-pills">
        <a class="situation-pill" href="/qa/?stage=starting">Comparing meds / starting out</a>
        <a class="situation-pill" href="/tools/?tool=titration">Day 2 nausea or fatigue</a>
        <a class="situation-pill" href="/qa/?stage=access-cost">Insurance denied my PA</a>
        <a class="situation-pill" href="/qa/?stage=dosing">Scale stalled / stay on dose?</a>
        <a class="situation-pill" href="/qa/?stage=long-term">Maintenance &amp; stopping</a>
      </div>
    </div>

    ${leadStoryHtml}
  </div>

  <aside class="desk-panel" data-qa-root data-qa-limit="4" aria-label="Reader Q&A Desk">
    <div class="desk-panel-header">
      <div>
        <h2 class="desk-panel-title">The Reader Desk</h2>
        <p class="desk-panel-sub">Direct answers to the questions people ask between doctor visits.</p>
      </div>
      <a class="read-link" href="/qa/" style="font-size:.82rem;white-space:nowrap">All ${QA_ITEMS.length} Q&amp;As ${ICONS.arrowRight}</a>
    </div>
    <div class="desk-tabs" role="group" aria-label="Filter desk questions">${deskPreviewTabs}</div>
    <div class="qa-accordion-list">${deskQaHtml}</div>
    <p data-qa-empty hidden style="color:var(--muted);font-size:.88rem;margin:12px 0 0">No matching questions in this view.</p>
  </aside>
</section>

${renderWorkbenchSection({ compact: true })}

<section class="articles-section">
  <div class="section-header-row">
    <div>
      <p class="kicker"><span class="kicker-dot"></span>Latest Guides &amp; Trial Breakdowns</p>
      <h2 class="section-heading">Evidence you can actually read in five minutes</h2>
    </div>
    <a class="read-link" href="/articles/">Browse all guides ${ICONS.arrowRight}</a>
  </div>
  ${storiesHtml}
</section>

<section class="prep-banner">
  <div>
    <p class="kicker"><span class="kicker-dot"></span>Private Browser Tool · No Account Required</p>
    <h2>Walk into your next appointment with a crisp 1-page Visit Prep sheet.</h2>
    <p>Collect questions from any Q&amp;A or article, note your current dose and shot-day side effects, and copy a clean summary for your patient portal—or print one page to hand your prescriber.</p>
  </div>
  <div class="prep-banner-actions">
    <a class="btn-primary" href="/visit-prep/">Build my Visit Prep sheet</a>
    <button type="button" class="btn-secondary" data-open-drawer>View saved items</button>
  </div>
</section>

<section class="articles-section">
  <div class="section-header-row">
    <div>
      <p class="kicker"><span class="kicker-dot"></span>Plain-English Decoder</p>
      <h2 class="section-heading">Terms insurers and trial papers throw around</h2>
    </div>
  </div>
  <dl class="glossary-grid">${glossaryHtml}</dl>
</section>
`,
    })
  );

  // 2. Filterable Articles Archive (/articles/)
  const catFilterChips = [
    `<button type="button" class="chip-btn is-active" data-archive-cat="all" aria-pressed="true">All (${articles.length})</button>`,
    ...SITE.categories.map((c) => {
      const count = articles.filter((a) => a.category === c.key).length;
      return `<button type="button" class="chip-btn" data-archive-cat="${esc(c.key)}" aria-pressed="false">${esc(c.shortLabel || c.label)} (${count})</button>`;
    }),
  ].join("");

  writePage(
    "articles/index.html",
    layout({
      title: `Guides & Reporting | ${SITE.name}`,
      description: SITE.tagline,
      canonicalPath: "/articles/",
      activeNav: "articles",
      body: `
<div data-archive-root>
  <p class="kicker"><span class="kicker-dot"></span>Editorial Archive</p>
  <h1 class="display-h1">All GLP-1 Guides &amp; Trial Breakdowns</h1>
  <p class="lead-copy">Every article links directly to primary clinical papers, FDA labeling, or manufacturer benefit terms.</p>

  <div class="filter-toolbar">
    <div style="display:flex;flex-wrap:wrap;gap:6px" role="group" aria-label="Filter by desk">${catFilterChips}</div>
    <input type="search" class="inline-search-input" data-archive-search placeholder="Filter guides by topic (e.g., titration, LillyDirect, protein)..." aria-label="Filter guides" />
  </div>

  ${
    articles.length > 0
      ? `<div class="editorial-grid">${articles.map(renderStoryCard).join("")}</div>`
      : `<p style="color:var(--muted)">New guides publish here weekly.</p>`
  }
  <p data-archive-empty hidden style="margin-top:24px;color:var(--muted)">No guides match that filter. Try clearing the search box or switching desks.</p>
</div>
`,
    })
  );

  // 3. Category Hubs (/category/<key>/)
  for (const cat of SITE.categories) {
    const inCat = articles.filter((a) => a.category === cat.key);
    const catQas = QA_ITEMS.filter((q) => q.category === cat.key);
    const listHtml =
      inCat.length > 0
        ? `<div class="editorial-grid">${inCat.map(renderStoryCard).join("")}</div>`
        : `<p style="margin-top:20px;color:var(--muted)">No published guides in ${esc(cat.label)} yet.</p>`;

    const qaBlock = catQas.length
      ? `<section class="articles-section">
          <div class="section-header-row">
            <div>
              <p class="kicker"><span class="kicker-dot"></span>Reader Desk</p>
              <h2 class="section-heading">Common ${esc(cat.shortLabel || cat.label)} questions</h2>
            </div>
            <a class="read-link" href="/qa/">Full Reader Q&amp;A ${ICONS.arrowRight}</a>
          </div>
          <div class="qa-accordion-list">${catQas.map((q, i) => renderQaItem(q, i === 0)).join("")}</div>
        </section>`
      : "";

    writePage(
      `category/${cat.key}/index.html`,
      layout({
        title: `${cat.label} | ${SITE.name}`,
        description: cat.description || `${cat.label} coverage from ${SITE.name}.`,
        canonicalPath: `/category/${cat.key}/`,
        activeNav: cat.key,
        body: `
<p class="kicker"><span class="kicker-dot"></span>Topic Desk</p>
<h1 class="display-h1">${esc(cat.label)}</h1>
<p class="lead-copy" style="margin-bottom:28px">${esc(cat.description || "")}</p>
${listHtml}
${qaBlock}
`,
      })
    );
  }

  // 4. Individual Article Pages (/articles/<slug>/)
  for (const a of articles) {
    const catMeta = CATEGORY_MAP[a.category];
    const heroHtml = a.hero
      ? `<figure style="margin:0 0 24px"><img src="${esc(a.hero)}" alt="${esc(a.heroAlt || a.title)}" loading="eager" /></figure>`
      : "";

    const tocHtml =
      a.headings.length > 0
        ? `<div class="sidebar-card">
            <h2 class="sidebar-title">In this guide</h2>
            <ul class="toc-list">
              ${a.headings
                .map((h) => `<li class="toc-h${h.level}"><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`)
                .join("")}
            </ul>
          </div>`
        : "";

    const sourcesHtml =
      a.sources.length > 0
        ? `<section class="sources-box" id="sources">
            <h2>Primary Sources &amp; References (${a.sources.length})</h2>
            <ol>${a.sources
              .map(
                (s) =>
                  `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`
              )
              .join("")}</ol>
          </section>`
        : "";

    const tagsHtml =
      a.tags.length > 0
        ? `<div class="tag-row">${a.tags.map((t) => `<span class="tag-pill">#${esc(t)}</span>`).join("")}</div>`
        : "";

    const related = getRelatedArticles(a, articles, 3);
    const relatedHtml =
      related.length > 0
        ? `<section class="articles-section">
            <div class="section-header-row">
              <div>
                <p class="kicker"><span class="kicker-dot"></span>Keep Reading</p>
                <h2 class="section-heading">Related guides</h2>
              </div>
              <a class="read-link" href="/articles/">All guides ${ICONS.arrowRight}</a>
            </div>
            <div class="editorial-grid">${related.map(renderStoryCard).join("")}</div>
          </section>`
        : "";

    writePage(
      `articles/${a.slug}/index.html`,
      layout({
        title: `${a.title} | ${SITE.name}`,
        description: a.dek,
        canonicalPath: `/articles/${a.slug}/`,
        activeNav: "articles",
        showProgress: true,
        ogType: "article",
        body: `
<div class="article-layout">
  <article class="article-sheet">
    <header class="article-header">
      <div class="meta-line">
        <a href="/articles/">← All guides</a>
        <span class="meta-sep">·</span>
        <a class="story-card-cat" href="/category/${esc(a.category)}/">${esc(catMeta ? catMeta.label : a.category)}</a>
        <span class="meta-sep">·</span>
        <time datetime="${esc(a.date)}">${esc(a.displayDate)}</time>
        ${a.displayUpdated ? `<span class="meta-sep">·</span><span>Updated ${esc(a.displayUpdated)}</span>` : ""}
        <span class="meta-sep">·</span>
        <span>${a.readingTime} min read</span>
      </div>
      <h1 class="article-title">${esc(a.title)}</h1>
      <p class="article-dek">${esc(a.dek)}</p>
      <div class="qa-footer-actions">
        ${renderSavePrepButton({
          id: `article-${a.slug}`,
          kind: "Reading note",
          text: `Discuss with prescriber: "${a.title}"`,
          href: `/articles/${a.slug}/`,
          label: "Save to Visit Prep",
        })}
        <button type="button" class="save-prep-btn" data-copy-url>Copy link</button>
      </div>
    </header>

    ${heroHtml}
    <div class="article-body">${a.html}</div>
    ${tagsHtml}
    ${sourcesHtml}

    <div style="margin-top:30px">${subscribeWidget("Get the next GLP-1 breakdown by email", "One plain-English briefing per week when pricing rules or trial data change.")}</div>
  </article>

  <aside class="article-sidebar" aria-label="Guide tools">
    ${tocHtml}
    <div class="sidebar-card">
      <h2 class="sidebar-title">Bring this to your visit</h2>
      <p style="margin:0 0 12px;font-size:.86rem;color:var(--ink-soft)">Save this article or any Reader Q&amp;A prompt into your private 1-page Doctor Visit Prep sheet.</p>
      ${renderSavePrepButton({
        id: `article-${a.slug}`,
        kind: "Reading note",
        text: `Discuss with prescriber: "${a.title}"`,
        href: `/articles/${a.slug}/`,
        label: "Add guide to Visit Prep",
      })}
      <div style="margin-top:10px"><a class="read-link" href="/visit-prep/" style="font-size:.83rem">Open Visit Prep sheet ${ICONS.arrowRight}</a></div>
    </div>
    <div class="sidebar-card">
      <h2 class="sidebar-title">Interactive tools</h2>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:.86rem">
        <a href="/tools/?tool=compare">Compare Wegovy, Zepbound &amp; cash-pay costs →</a>
        <a href="/tools/?tool=titration">Check shot-day peak &amp; side-effect curve →</a>
      </div>
    </div>
  </aside>
</div>
${relatedHtml}
`,
      })
    );
  }

  // 5. Dedicated Reader Q&A Desk (/qa/)
  const fullStageBtns = QA_STAGES.map(
    (s, i) =>
      `<button type="button" class="chip-btn${i === 0 ? " is-active" : ""}" data-stage-filter="${esc(s.key)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(s.label)}</button>`
  ).join("");

  writePage(
    "qa/index.html",
    layout({
      title: `Reader Q&A Desk | ${SITE.name}`,
      description: "Plain-English, source-linked answers to the questions GLP-1 patients actually ask between appointments.",
      canonicalPath: "/qa/",
      activeNav: "qa",
      body: `
<div data-qa-root>
  <p class="kicker"><span class="kicker-dot"></span>Reader Q&amp;A Desk</p>
  <h1 class="display-h1">The questions people ask between shots.</h1>
  <p class="lead-copy">Filter by medication or stage, read the clinical answer, and save any doctor-ready question straight to your private Visit Prep sheet.</p>

  <div class="filter-toolbar">
    <div style="display:flex;flex-wrap:wrap;gap:6px" role="group" aria-label="Filter by stage">${fullStageBtns}</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;flex:1;justify-content:flex-end">
      <div style="display:flex;gap:6px" role="group" aria-label="Filter by medication">
        <button type="button" class="chip-btn is-active" data-med-filter="all" aria-pressed="true">Both meds</button>
        <button type="button" class="chip-btn" data-med-filter="semaglutide" aria-pressed="false">Semaglutide</button>
        <button type="button" class="chip-btn" data-med-filter="tirzepatide" aria-pressed="false">Tirzepatide</button>
      </div>
      <input type="search" class="inline-search-input" data-qa-search placeholder="Search sulfur burps, day 5 hunger, vials..." aria-label="Search Q&A" style="max-width:290px" />
    </div>
  </div>

  <div class="qa-accordion-list">${QA_ITEMS.map((q, i) => renderQaItem(q, i < 2)).join("")}</div>
  <p data-qa-empty hidden style="margin-top:20px;color:var(--muted)">No questions match those filters. Try switching back to "All topics" or clearing the search box.</p>
</div>
`,
    })
  );

  // 6. Dedicated Interactive Tools Hub (/tools/)
  writePage(
    "tools/index.html",
    layout({
      title: `GLP-1 Cost & Shot-Day Tools | ${SITE.name}`,
      description: "Compare Wegovy, Zepbound, Mounjaro, and Ozempic trial data and real cash-pay vs. insurance costs, plus explore weekly shot-day pharmacokinetic curves.",
      canonicalPath: "/tools/",
      activeNav: "tools",
      body: `
<p class="kicker"><span class="kicker-dot"></span>Interactive Reference Tools</p>
<h1 class="display-h1">GLP-1 Cost Explorer &amp; Shot-Day Curve</h1>
<p class="lead-copy">Built from FDA prescribing labels, SURMOUNT and STEP trial data, and current manufacturer direct-pay rules. Save any comparison directly into your Doctor Visit Prep sheet.</p>
${renderWorkbenchSection({ compact: false })}
<section class="articles-section">
  <div class="section-header-row">
    <div>
      <p class="kicker"><span class="kicker-dot"></span>Plain-English Decoder</p>
      <h2 class="section-heading">Key insurance &amp; pharmacology terms</h2>
    </div>
  </div>
  <dl class="glossary-grid">${glossaryHtml}</dl>
</section>
`,
    })
  );

  // 7. Interactive Doctor Visit Prep Builder (/visit-prep/)
  writePage(
    "visit-prep/index.html",
    layout({
      title: `Doctor Visit Prep Sheet | ${SITE.name}`,
      description: "Build a private, printable 1-page summary of your current GLP-1 dose, symptoms, and questions for your next medical appointment.",
      canonicalPath: "/visit-prep/",
      activeNav: "visit-prep",
      body: `
<div class="no-print">
  <p class="kicker"><span class="kicker-dot"></span>Private Browser Tool · Never Sent to a Server</p>
  <h1 class="display-h1">Your 1-Page Doctor Visit Prep Sheet</h1>
  <p class="lead-copy">Appointments fly by in fifteen minutes. Fill in your quick snapshot below, review the questions you saved across My GLP Chat, and either print one clean page or copy a ready-to-send patient portal note.</p>
</div>

<div class="prep-grid">
  <section class="prep-card no-print">
    <h2 class="section-heading" style="font-size:1.35rem;margin-bottom:14px">1. Your quick snapshot (optional)</h2>
    <form id="visit-prep-form" class="form-stack">
      <div class="field-group">
        <label for="vp-med">Medication you take or are considering</label>
        <select id="vp-med" name="med">
          <option value="">Select medication…</option>
          <option value="Zepbound (tirzepatide)">Zepbound (tirzepatide)</option>
          <option value="Wegovy (semaglutide)">Wegovy (semaglutide)</option>
          <option value="Mounjaro (tirzepatide)">Mounjaro (tirzepatide)</option>
          <option value="Ozempic (semaglutide)">Ozempic (semaglutide)</option>
          <option value="Not started yet — comparing options">Not started yet — comparing options</option>
        </select>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="field-group">
          <label for="vp-dose">Current dose</label>
          <input id="vp-dose" name="dose" type="text" placeholder="e.g., 5 mg weekly" />
        </div>
        <div class="field-group">
          <label for="vp-weeks">Weeks at this dose</label>
          <input id="vp-weeks" name="weeks" type="text" placeholder="e.g., 6 weeks" />
        </div>
      </div>
      <div class="field-group">
        <label for="vp-coverage">Insurance / payment path</label>
        <input id="vp-coverage" name="coverage" type="text" placeholder="e.g., Commercial PA renewal coming up / LillyDirect vials" />
      </div>
      <div class="field-group">
        <label for="vp-symptoms">Side effects or patterns (include which day after shot)</label>
        <textarea id="vp-symptoms" name="symptoms" rows="3" placeholder="e.g., Mild nausea on Day 2, hunger back on Day 5, constipation improving with fiber..."></textarea>
      </div>
      <div class="field-group">
        <label for="vp-goal">Main decision you want from this visit</label>
        <input id="vp-goal" name="goal" type="text" placeholder="e.g., Stay at 5 mg another month vs. move to 7.5 mg" />
      </div>
    </form>

    <hr style="border:0;border-top:1px solid var(--line);margin:22px 0" />
    <h2 class="section-heading" style="font-size:1.25rem;margin-bottom:10px">2. Add your own question</h2>
    <form id="custom-question-form" style="display:flex;gap:8px;flex-wrap:wrap">
      <input type="text" name="customQuestion" class="inline-search-input" placeholder="Type any question you don't want to forget..." aria-label="Custom question" />
      <button type="submit" class="bsig-btn">Add</button>
    </form>
  </section>

  <section class="prep-card">
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px">
      <h2 class="section-heading" style="font-size:1.35rem">Your Visit Sheet</h2>
      <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn-primary" data-copy-brief>Copy for portal</button>
        <button type="button" class="btn-secondary" data-print-brief>Print 1 page</button>
      </div>
    </div>

    <ul class="saved-list" id="page-prep-list" style="margin-bottom:20px"></ul>

    <div style="background:var(--surface-warm);border:1px solid var(--line);border-radius:var(--radius-sm);padding:16px">
      <div style="font-family:var(--font-mono);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:8px">Formatted Brief Preview</div>
      <pre id="visit-brief-preview" style="margin:0;white-space:pre-wrap;font-family:var(--font-mono);font-size:.81rem;line-height:1.55;color:var(--ink)"></pre>
    </div>
  </section>
</div>
`,
    })
  );

  // 8. Client-side Search Index (STRICTLY published articles only — zero drafts!)
  const searchIndex = [
    ...articles.map((a) => ({
      kind: `Guide · ${CATEGORY_LABELS[a.category] || a.category}`,
      title: a.title,
      sub: a.dek,
      tags: `${a.tags.join(" ")} ${a.plainText}`,
      url: `/articles/${a.slug}/`,
    })),
    ...QA_ITEMS.map((q) => ({
      kind: "Reader Q&A",
      title: q.question,
      sub: q.shortAnswer,
      tags: `${q.meds.join(" ")} ${q.stage} ${q.detail}`,
      url: `/qa/#${q.id}`,
    })),
    ...GLOSSARY.map((g) => ({
      kind: "Glossary",
      title: g.term,
      sub: g.definition,
      tags: g.definition,
      url: "/tools/#tools",
    })),
  ];
  writePage("search-index.json", JSON.stringify(searchIndex, null, 2));

  // 9. Sitemap (STRICTLY published articles only — zero drafts!)
  const urls = [
    `https://${SITE.domain}/`,
    `https://${SITE.domain}/articles/`,
    `https://${SITE.domain}/qa/`,
    `https://${SITE.domain}/tools/`,
    `https://${SITE.domain}/visit-prep/`,
    ...SITE.categories.map((c) => `https://${SITE.domain}/category/${c.key}/`),
    ...articles.map((a) => `https://${SITE.domain}/articles/${a.slug}/`),
  ];
  writePage(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}
</urlset>
`
  );

  // 10. RSS Feed (STRICTLY published articles only — zero drafts!)
  const rssItems = articles
    .slice(0, 30)
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>https://${SITE.domain}/articles/${esc(a.slug)}/</link>
      <description>${esc(a.dek)}</description>
      <pubDate>${new Date(a.date + "T12:00:00Z").toUTCString()}</pubDate>
    </item>`
    )
    .join("\n");
  writePage(
    "rss.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(SITE.name)}</title>
    <link>https://${SITE.domain}/</link>
    <description>${esc(SITE.tagline)}</description>
${rssItems}
  </channel>
</rss>
`
  );

  return articles;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const articles = buildSite();
  console.log(`Built ${SITE.name} (${articles.length} published article(s)) -> dist/`);
}
