import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getRelatedArticles, loadPublishedArticles } from "../lib/articles.mjs";
import {
  COVERAGE_PATHS,
  GLOSSARY,
  MEDICATIONS,
  QA_ITEMS,
  QA_STAGES,
  RED_FLAGS,
  TITRATION_MODELS,
} from "../lib/qa-data.mjs";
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

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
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
      <button class="bsig-btn" type="submit">Subscribe</button>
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
    <div class="inline-actions">
      ${renderSavePrepButton({
        id: q.id,
        kind: "Question for prescriber",
        text: q.doctorPrompt,
        href: `/articles/${q.articleSlug}/`,
        label: "Add to Visit Prep",
      })}
      <a class="text-cta" href="/articles/${esc(q.articleSlug)}/" style="font-size:.875rem">Read full guide ${ICONS.arrowRight}</a>
    </div>
  </div>
</article>`;
}

function renderStoryCard(a, { showThumb = true } = {}) {
  const catLabel = CATEGORY_LABELS[a.category] || a.category;
  const searchBlob = `${a.title} ${a.dek} ${catLabel} ${a.tags.join(" ")}`;
  const thumbHtml =
    showThumb && a.hero
      ? `<a class="story-thumb" href="/articles/${esc(a.slug)}/"><img src="${esc(a.hero)}" alt="${esc(a.heroAlt || a.title)}" loading="lazy" /></a>`
      : "";
  return `<article class="story-item" data-article-card data-cat="${esc(a.category)}" data-search="${esc(searchBlob)}">
  <div>
    ${thumbHtml}
    <div class="meta-row">
      <a class="meta-cat" href="/category/${esc(a.category)}/">${esc(catLabel)}</a>
      <span>·</span>
      <span class="meta-mono">${esc(a.displayDate || a.date)}</span>
      <span>·</span>
      <span>${a.readingTime} min read</span>
    </div>
    <h3><a href="/articles/${esc(a.slug)}/">${esc(a.title)}</a></h3>
    <p>${esc(a.dek)}</p>
  </div>
  <div class="story-foot">
    <a class="text-cta" href="/articles/${esc(a.slug)}/">Read guide ${ICONS.arrowRight}</a>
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

function renderWorkbenchBand({ standalone = false } = {}) {
  const tableRows = MEDICATIONS.map((m) => {
    const pct = Math.min(100, Math.round((m.trialLossPct / 24) * 100));
    return `<tr data-med-card data-costs="${escAttrJson(m.costs)}">
      <td>
        <span class="compare-med-name">${esc(m.name)}</span>
        <span class="compare-med-sub">${esc(m.generic)} · ${esc(m.maker)}</span>
        <span class="compare-med-sub">${esc(m.mechanism)}</span>
      </td>
      <td>
        <span class="cost-big" data-cost-figure>${esc(m.costs.covered.range)}</span>
        <p class="cost-sub" data-cost-note>${esc(m.costs.covered.note)}</p>
      </td>
      <td>
        <div class="bar-wrap">
          <div class="bar-top">
            <span>${esc(m.trialName)}</span>
            <span class="bar-pct">${esc(m.trialLossPct)}%</span>
          </div>
          <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span class="compare-med-sub" style="margin-top:6px">${esc(m.headToHeadNote)}</span>
        </div>
      </td>
      <td>
        <div class="step-inline">${esc(m.steps.join(" → "))}</div>
        <span class="compare-med-sub" style="margin-top:6px">Half-life ~${esc(m.halfLifeDays)} days</span>
      </td>
      <td>
        ${renderSavePrepButton({
          id: `med-compare-${m.id}`,
          kind: "Medication comparison",
          text: `Review ${m.name} (${m.generic}) — formulary tier, cash-pay vs. PA options, and starting titration.`,
          href: "/tools/",
          label: "Visit Prep",
        })}
      </td>
    </tr>`;
  }).join("");

  const dayButtons = [0, 1, 2, 3, 4, 5, 6]
    .map(
      (d) =>
        `<button type="button" class="day-btn${d === 2 ? " is-active" : ""}" data-pk-day="${d}" aria-pressed="${d === 2 ? "true" : "false"}">${d === 0 ? "Shot" : "Day " + d}</button>`
    )
    .join("");

  const redFlagsList = RED_FLAGS.map((r) => `<li>${esc(r)}</li>`).join("");

  return `<section class="dark-band" id="tools" data-workbench aria-label="Interactive GLP-1 Workbench">
  <div class="wrap">
    <div class="wb-header">
      <div>
        <h2 class="section-h2">${standalone ? "Three tools built for real patient decisions" : "Interactive GLP&#8209;1 Workbench"}</h2>
        <p class="lead-dek" style="margin-top:8px">Compare real out-of-pocket costs, inspect your weekly drug-level curve, or generate an exact script for your pharmacy benefits call.</p>
      </div>
      ${standalone ? "" : `<a class="btn-outline" href="/tools/">Open dedicated tools page ${ICONS.arrowRight}</a>`}
    </div>

    <div class="wb-tabs" role="tablist" aria-label="Choose a tool">
      <button type="button" class="wb-tab is-active" role="tab" aria-selected="true" data-wb-tab="compare">
        <span class="wb-num">01</span> Medication &amp; Real-Cost Table
      </button>
      <button type="button" class="wb-tab" role="tab" aria-selected="false" data-wb-tab="titration">
        <span class="wb-num">02</span> Shot-Day Curve &amp; Side Effects
      </button>
      <button type="button" class="wb-tab" role="tab" aria-selected="false" data-wb-tab="coverage">
        <span class="wb-num">03</span> Coverage &amp; PBM Phone Script
      </button>
    </div>

    <!-- Tool 01: Medication & Real-Cost Comparison Table -->
    <div class="wb-panel" role="tabpanel" data-wb-panel="compare" data-cost-explorer>
      <div class="seg-row">
        <span class="seg-label">Select your insurance situation:</span>
        <div class="seg-group" role="group" aria-label="Coverage scenario">
          <button type="button" class="seg-btn is-active" data-coverage-mode="covered" aria-pressed="true">Commercial (covered)</button>
          <button type="button" class="seg-btn" data-coverage-mode="deniedCommercial" aria-pressed="false">Commercial (denied / excluded)</button>
          <button type="button" class="seg-btn" data-coverage-mode="uninsuredMedicare" aria-pressed="false">Uninsured or Medicare</button>
        </div>
      </div>
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th scope="col">Medication</th>
              <th scope="col">Estimated monthly cost</th>
              <th scope="col">Pivotal trial average loss</th>
              <th scope="col">Titration ladder</th>
              <th scope="col">Save</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
      <p style="margin:16px 0 0;font-size:.875rem;line-height:1.5;color:#A5AEBC">
        Costs reflect 2026 manufacturer direct-pay vial/pharmacy programs and typical insured copay structures; exact pricing depends on plan formulary and current manufacturer terms.
      </p>
    </div>

    <!-- Tool 02: Shot-Day Absorption Curve -->
    <div class="wb-panel" role="tabpanel" data-wb-panel="titration" hidden data-pk-explorer>
      <script type="application/json" data-pk-json>${JSON.stringify(TITRATION_MODELS).replaceAll("</", "<\\/")}</script>
      <div class="seg-row">
        <div class="seg-group" role="group" aria-label="Select molecule">
          <button type="button" class="seg-btn is-active" data-pk-med="semaglutide" aria-pressed="true">Semaglutide (Wegovy / Ozempic)</button>
          <button type="button" class="seg-btn" data-pk-med="tirzepatide" aria-pressed="false">Tirzepatide (Zepbound / Mounjaro)</button>
        </div>
        <span style="font-size:.875rem;color:#A5AEBC">Select any day below to inspect that window</span>
      </div>

      <div class="pk-grid">
        <div>
          <div class="pk-metrics">
            <div class="pk-metric"><span class="pk-metric-k">Half-life</span><span class="pk-metric-v" data-pk-halflife>~7 days</span></div>
            <div class="pk-metric"><span class="pk-metric-k">Peak window</span><span class="pk-metric-v" data-pk-peak>Day 1 to Day 3</span></div>
            <div class="pk-metric"><span class="pk-metric-k">Steady state</span><span class="pk-metric-v" data-pk-steadystate>4 to 5 weeks</span></div>
          </div>

          <div class="pk-chart-frame">
            <svg class="pk-svg" viewBox="0 0 560 190" role="img" aria-label="Illustrative weekly GLP-1 plasma concentration curve across days 0 to 6">
              <defs>
                <linearGradient id="pkGradDark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#6EA8FE" stop-opacity="0.34" />
                  <stop offset="100%" stop-color="#6EA8FE" stop-opacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="36" y1="152" x2="536" y2="152" stroke="#2F3640" stroke-width="1" />
              <line x1="36" y1="88" x2="536" y2="88" stroke="#262C35" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="36" y1="26" x2="536" y2="26" stroke="#262C35" stroke-width="1" stroke-dasharray="4 4" />
              <text x="6" y="30" fill="#A5AEBC" font-size="11" font-family="IBM Plex Mono, monospace">Peak</text>
              <text x="6" y="92" fill="#A5AEBC" font-size="11" font-family="IBM Plex Mono, monospace">Mid</text>
              <text x="6" y="154" fill="#A5AEBC" font-size="11" font-family="IBM Plex Mono, monospace">Low</text>
              <path data-pk-area d="" fill="url(#pkGradDark)" />
              <line data-pk-vline x1="202" y1="20" x2="202" y2="152" stroke="#F07152" stroke-width="1.5" stroke-dasharray="3 3" />
              <path data-pk-path d="" fill="none" stroke="#8FC0FF" stroke-width="3" stroke-linecap="round" />
              <circle data-pk-dot cx="202" cy="30" r="6.5" fill="#F07152" stroke="#111315" stroke-width="2.5" />
              <g font-size="11" fill="#C7CFD9" font-family="IBM Plex Mono, monospace" text-anchor="middle">
                <text x="36" y="175">Shot</text>
                <text x="119" y="175">D1</text>
                <text x="202" y="175">D2</text>
                <text x="286" y="175">D3</text>
                <text x="369" y="175">D4</text>
                <text x="452" y="175">D5</text>
                <text x="536" y="175">D6</text>
              </g>
            </svg>
            <div class="day-strip" role="group" aria-label="Day since injection">${dayButtons}</div>
          </div>
          <p style="margin:12px 0 0;font-size:.875rem;line-height:1.5;color:#A5AEBC">
            Illustrative steady-state profile from FDA clinical pharmacology half-life and Tmax ranges. Individual absorption varies.
          </p>
        </div>

        <div>
          <div class="pk-detail">
            <span class="pk-level" data-day-badge>Relative level: Peak</span>
            <h3 data-day-title>Day 2 · Peak Window</h3>
            <p data-day-expect></p>
            <div class="pk-habit">
              <strong>Practical habit for this day</strong>
              <span data-day-habit></span>
            </div>
            <button type="button" class="save-prep-btn" data-save-prep data-day-save data-prep-id="pk-semaglutide-d2" data-prep-kind="Shot-day pattern" data-prep-text="" data-prep-href="/tools/?tool=titration" data-default-label="Add this day's note to Visit Prep" aria-pressed="false">
              ${ICONS.plus}${ICONS.check}<span data-prep-label>Add this day's note to Visit Prep</span>
            </button>
          </div>
          <details class="red-flag-details">
            <summary>When symptoms are NOT normal — red flags to call a clinician about</summary>
            <ul>${redFlagsList}</ul>
          </details>
        </div>
      </div>
    </div>

    <!-- Tool 03: Coverage & PBM Phone-Script Decision Finder -->
    <div class="wb-panel" role="tabpanel" data-wb-panel="coverage" hidden data-decision-finder>
      <script type="application/json" data-decision-json>${JSON.stringify(COVERAGE_PATHS).replaceAll("</", "<\\/")}</script>
      <div class="decision-grid">
        <div class="decision-controls">
          <div>
            <p class="decision-group-title">1. What kind of insurance do you have?</p>
            <div class="seg-group" role="group" aria-label="Insurance type">
              <button type="button" class="seg-btn is-active" data-dec-ins="commercial" aria-pressed="true">Commercial / Employer</button>
              <button type="button" class="seg-btn" data-dec-ins="medicare" aria-pressed="false">Medicare / Part D</button>
              <button type="button" class="seg-btn" data-dec-ins="uninsured" aria-pressed="false">Uninsured / Self-pay</button>
            </div>
          </div>
          <div>
            <p class="decision-group-title">2. Which medical indication applies?</p>
            <div class="seg-group" role="group" aria-label="Medical indication">
              <button type="button" class="seg-btn is-active" data-dec-reason="weight" aria-pressed="true">Weight management</button>
              <button type="button" class="seg-btn" data-dec-reason="t2d" aria-pressed="false">Type 2 Diabetes</button>
              <button type="button" class="seg-btn" data-dec-reason="secondary" aria-pressed="false">Heart disease or Sleep Apnea</button>
            </div>
          </div>
          <p style="margin:0;font-size:.875rem;line-height:1.55;color:#A5AEBC">
            Use the phone script on the right when calling the pharmacy benefits number on the back of your insurance card, or save it straight to your Doctor Visit Prep sheet.
          </p>
        </div>

        <div class="decision-output">
          <h3 data-dec-headline></h3>
          <p class="decision-range" data-dec-range></p>
          <p style="margin:0;font-size:.9375rem;line-height:1.6;color:#D4DAE3" data-dec-summary></p>
          <ol class="decision-steps" data-dec-steps></ol>
          <div class="script-box">
            <p class="script-label">Verbatim script to ask your PBM or clinic</p>
            <p class="script-text" data-dec-script></p>
          </div>
          <div class="inline-actions">
            <button type="button" class="btn-outline" data-copy-script>Copy phone script</button>
            <button type="button" class="save-prep-btn" data-save-prep data-dec-save data-prep-id="coverage-commercial:weight" data-prep-kind="Coverage strategy" data-prep-text="" data-prep-href="/tools/?tool=coverage" data-default-label="Add script to Visit Prep" aria-pressed="false">
              ${ICONS.plus}${ICONS.check}<span data-prep-label>Add script to Visit Prep</span>
            </button>
          </div>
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
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="/rss.xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Public+Sans:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/styles.css" />
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  ${showProgress ? `<div class="read-progress" id="read-progress" aria-hidden="true"></div>` : ""}

  <header class="site-header">
    <div class="wrap">
      <div class="masthead-row">
        <a class="brand-lockup" href="/">
          <span class="brand-name">My GLP Chat</span>
          <span class="brand-tag">${esc(SITE.editionLabel)}</span>
        </a>

        <nav class="primary-nav" aria-label="Primary">
          <a href="/articles/"${activeNav === "articles" ? ' aria-current="page"' : ""}>Guides</a>
          <a href="/qa/"${activeNav === "qa" ? ' aria-current="page"' : ""}>Q&amp;A Desk</a>
          <a href="/tools/"${activeNav === "tools" ? ' aria-current="page"' : ""}>Tools</a>
          <a href="/visit-prep/"${activeNav === "visit-prep" ? ' aria-current="page"' : ""}>Visit Prep</a>
        </nav>

        <div class="header-actions">
          <button type="button" class="header-btn" data-open-search aria-label="Search guides and Q&A">
            ${ICONS.search}
            <span class="search-btn-label">Search</span>
            <kbd class="kbd-hint">/</kbd>
          </button>
          <button type="button" class="header-btn prep-btn" data-open-drawer aria-label="Open Doctor Visit Prep list">
            ${ICONS.clipboard}
            <span>Visit Prep</span>
            <span class="prep-count" data-prep-count data-empty="true">0</span>
          </button>
        </div>
      </div>

      <nav class="mobile-nav-row" aria-label="Mobile navigation">
        <a href="/"${activeNav === "home" ? ' aria-current="page"' : ""}>Front Page</a>
        <a href="/articles/"${activeNav === "articles" ? ' aria-current="page"' : ""}>Guides</a>
        <a href="/qa/"${activeNav === "qa" ? ' aria-current="page"' : ""}>Q&amp;A Desk</a>
        <a href="/tools/"${activeNav === "tools" ? ' aria-current="page"' : ""}>Tools</a>
        <a href="/visit-prep/"${activeNav === "visit-prep" ? ' aria-current="page"' : ""}>Visit Prep</a>
      </nav>
    </div>
  </header>

  <div class="desk-bar">
    <div class="wrap desk-bar-inner">
      <div class="desk-links" aria-label="Desks">
        ${catLinks}
      </div>
      <span class="desk-note">Source-linked reporting · Private browser tools</span>
    </div>
  </div>

  <main id="main-content" class="wrap">${body}</main>

  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <div class="brand-name" style="font-size:1.35rem">My GLP Chat</div>
        <p style="margin:8px 0 0;max-width:52ch">${esc(SITE.tagline)}</p>
        <div class="footer-links">
          <a href="/articles/">Guides</a>
          <a href="/qa/">Q&amp;A Desk</a>
          <a href="/tools/">Cost &amp; Shot Tools</a>
          <a href="/visit-prep/">Doctor Visit Prep</a>
          <a href="/rss.xml">RSS</a>
          <a href="/sitemap.xml">Sitemap</a>
        </div>
        <div class="footer-disclaimer">${esc(SITE.disclaimer)}</div>
        <p style="margin:0;font-size:.875rem">© ${new Date().getFullYear()} ${esc(SITE.name)}. Visit Prep notes remain privately in your browser.</p>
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

  <!-- Visit Prep Drawer -->
  <div class="drawer-backdrop" id="prep-drawer-backdrop" hidden role="dialog" aria-modal="true" aria-label="Doctor Visit Prep Sheet">
    <div class="drawer-panel">
      <div class="drawer-head">
        <div>
          <h2>Doctor Visit Prep</h2>
          <div style="font-size:.8125rem;color:var(--muted)">Saved privately on this device</div>
        </div>
        <button type="button" class="remove-btn" data-close-drawer aria-label="Close drawer">${ICONS.close}</button>
      </div>
      <div class="drawer-body">
        <ul class="saved-list" id="drawer-prep-list"></ul>
      </div>
      <div class="drawer-foot">
        <a class="btn-solid" href="/visit-prep/" style="flex:1;justify-content:center">Open full printable sheet</a>
        <button type="button" class="btn-outline" data-copy-brief>Copy text</button>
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

  // Copy static assets (CSS, JS, and editorial art)
  copyDirRecursive(ASSETS_SRC, path.join(distDir, "assets"));

  function writePage(relPath, content) {
    const full = path.join(distDir, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, "utf-8");
  }

  const articles = loadPublishedArticles(articlesDir);
  const featured = articles.find((a) => a.featured) || articles[0];
  const restArticles = featured ? articles.filter((a) => a.slug !== featured.slug) : [];

  // 1. Front Page (/)
  const leadHeroArt = featured?.hero || "/assets/art/lead-surmount.jpg";
  const leadHeroAlt =
    featured?.heroAlt ||
    "Editorial illustration of a precision balance scale weighing two botanical and molecular glass vessels.";

  const leadBlockHtml = featured
    ? `<article class="lead-feature">
        <figure class="editorial-figure">
          <a href="/articles/${esc(featured.slug)}/"><img src="${esc(leadHeroArt)}" alt="${esc(leadHeroAlt)}" loading="eager" /></a>
          <figcaption class="editorial-figcaption">
            <span>Lead Breakdown · ${esc(CATEGORY_LABELS[featured.category] || featured.category)}</span>
            <span class="meta-mono">${esc(featured.displayDate)} · ${featured.readingTime} min read · ${featured.sources.length} clinical sources</span>
          </figcaption>
        </figure>
        <div class="lead-story-copy">
          <h1 class="page-h1" style="max-width:26ch;margin-bottom:4px"><a href="/articles/${esc(featured.slug)}/" style="color:inherit;text-decoration:none">${esc(featured.title)}</a></h1>
          <p class="lead-dek">${esc(featured.dek)}</p>
          <div class="lead-actions">
            <a class="btn-solid" href="/articles/${esc(featured.slug)}/">Read the full breakdown ${ICONS.arrowRight}</a>
            ${renderSavePrepButton({
              id: `article-${featured.slug}`,
              kind: "Reading note",
              text: `Discuss findings from: "${featured.title}"`,
              href: `/articles/${featured.slug}/`,
              label: "Save to Visit Prep",
            })}
            <a class="text-cta" href="/tools/?tool=coverage">Check my insurance path ${ICONS.arrowRight}</a>
          </div>
        </div>
      </article>`
    : `<div class="lead-feature">
        <h1 class="page-h1">${esc(SITE.heroTitle)}</h1>
        <p class="lead-dek">${esc(SITE.heroSub)}</p>
      </div>`;

  const deskTabs = [
    { key: "all", label: "Top" },
    { key: "side-effects", label: "Side effects" },
    { key: "access-cost", label: "Cost & PA" },
    { key: "dosing", label: "Dosing" },
    { key: "long-term", label: "Maintenance" },
  ]
    .map(
      (t, i) =>
        `<button type="button" class="tab-link-btn${i === 0 ? " is-active" : ""}" data-stage-filter="${t.key}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(t.label)}</button>`
    )
    .join("");

  const deskQaHtml = QA_ITEMS.map((q, idx) => renderQaItem(q, idx === 0)).join("");

  const gridStories = (restArticles.length ? restArticles : articles).slice(0, 6);
  const illustratedStories = gridStories.filter((a) => a.hero);
  const wireStories = gridStories.filter((a) => !a.hero);
  const storiesHtml =
    gridStories.length > 0
      ? `${illustratedStories.length ? `<div class="story-grid">${illustratedStories.map((a) => renderStoryCard(a, { showThumb: true })).join("")}</div>` : ""}
         ${wireStories.length ? `<div class="wire-grid">${wireStories.map((a) => renderStoryCard(a, { showThumb: false })).join("")}</div>` : ""}`
      : `<p style="color:var(--muted)">New reporting publishes here weekly.</p>`;

  const glossaryHtml = GLOSSARY.map(
    (g) => `<div class="glossary-entry"><dt>${esc(g.term)}</dt><dd>${esc(g.definition)}</dd></div>`
  ).join("");

  writePage(
    "index.html",
    layout({
      title: `${SITE.name} — ${SITE.tagline}`,
      description: SITE.tagline,
      canonicalPath: "/",
      activeNav: "home",
      body: `
<section class="front-grid">
  ${leadBlockHtml}

  <aside class="front-rail" data-qa-root data-qa-limit="5" aria-label="Reader Q&A Desk">
    <div class="rail-head">
      <h2 class="section-h2" style="font-size:1.5rem">The Reader Desk</h2>
      <a class="text-cta" href="/qa/" style="font-size:.875rem">All ${QA_ITEMS.length} Q&amp;As ${ICONS.arrowRight}</a>
    </div>
    <p class="rail-sub">Straight answers for the week between shots. Open any question and save the prompt for your next visit.</p>
    <div class="tab-strip" role="group" aria-label="Filter desk questions">${deskTabs}</div>
    <div class="qa-list">${deskQaHtml}</div>
    <p data-qa-empty hidden style="color:var(--muted);font-size:.9375rem;margin:14px 0 0">No matching questions in this view.</p>
  </aside>
</section>

${renderWorkbenchBand({ standalone: false })}

<section class="editorial-section">
  <div class="section-bar">
    <h2 class="section-h2">Latest Guides &amp; Reporting</h2>
    <a class="text-cta" href="/articles/">Browse full archive ${ICONS.arrowRight}</a>
  </div>
  ${storiesHtml}
</section>

<section class="prep-band">
  <div>
    <h2 class="section-h2">Build a private 1-page Doctor Visit Prep sheet</h2>
    <p class="lead-dek" style="margin-top:8px">Collect saved questions, note your current dose and shot-day patterns, and copy a clean portal message or print one page to hand your prescriber. Everything stays in your browser.</p>
  </div>
  <div class="prep-band-actions">
    <a class="btn-solid" href="/visit-prep/">Open Visit Prep builder</a>
    <button type="button" class="btn-outline" data-open-drawer>View saved items</button>
  </div>
</section>

<section class="editorial-section">
  <div class="section-bar">
    <h2 class="section-h2">Plain-English Insurance &amp; Trial Decoder</h2>
    <a class="text-cta" href="/tools/?tool=coverage">Generate PBM phone script ${ICONS.arrowRight}</a>
  </div>
  <dl class="glossary-list">${glossaryHtml}</dl>
</section>
`,
    })
  );

  // 2. Guides Archive (/articles/)
  const catFilterBtns = [
    `<button type="button" class="filter-btn is-active" data-archive-cat="all" aria-pressed="true">All (${articles.length})</button>`,
    ...SITE.categories.map((c) => {
      const count = articles.filter((a) => a.category === c.key).length;
      return `<button type="button" class="filter-btn" data-archive-cat="${esc(c.key)}" aria-pressed="false">${esc(c.shortLabel || c.label)} (${count})</button>`;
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
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Front Page</a> <span>/</span> <span>Guides</span></nav>
  <h1 class="page-h1">All GLP&#8209;1 Guides &amp; Trial Breakdowns</h1>
  <p class="lead-dek">Every guide links directly to primary clinical papers, FDA labeling, or manufacturer benefit terms.</p>

  <div class="filter-bar">
    <div class="filter-pills" role="group" aria-label="Filter by desk">${catFilterBtns}</div>
    <input type="search" class="inline-input" data-archive-search placeholder="Filter by topic (titration, LillyDirect, protein)..." aria-label="Filter guides" />
  </div>

  <h2 class="section-h2" style="margin-bottom:22px">Published Guides</h2>
  ${
    articles.length > 0
      ? `<div class="story-grid">${articles.map((a) => renderStoryCard(a, { showThumb: true })).join("")}</div>`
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
        ? `<div class="story-grid">${inCat.map((a) => renderStoryCard(a, { showThumb: true })).join("")}</div>`
        : `<p style="margin-top:20px;color:var(--muted)">No published guides in ${esc(cat.label)} yet.</p>`;

    const qaBlock = catQas.length
      ? `<section class="editorial-section">
          <div class="section-bar">
            <h2 class="section-h2">Reader Q&amp;As on ${esc(cat.label)}</h2>
            <a class="text-cta" href="/qa/">Full Reader Desk ${ICONS.arrowRight}</a>
          </div>
          <div class="qa-list">${catQas.map((q, i) => renderQaItem(q, i === 0)).join("")}</div>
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
<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Front Page</a> <span>/</span> <span>${esc(cat.label)}</span></nav>
<h1 class="page-h1">${esc(cat.label)}</h1>
<p class="lead-dek" style="margin-bottom:28px">${esc(cat.description || "")}</p>
<div class="section-bar"><h2 class="section-h2">Reporting in this desk</h2></div>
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
      ? `<figure class="editorial-figure" style="margin-bottom:28px"><img src="${esc(a.hero)}" alt="${esc(a.heroAlt || a.title)}" loading="eager" /></figure>`
      : "";

    const tocHtml =
      a.headings.length > 0
        ? `<div class="sidebar-block">
            <h2 class="sidebar-heading">In this guide</h2>
            <ul class="toc-list">
              ${a.headings
                .map((h) => `<li class="toc-h${h.level}"><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`)
                .join("")}
            </ul>
          </div>`
        : "";

    const sourcesHtml =
      a.sources.length > 0
        ? `<section class="sources-block" id="sources">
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
        ? `<div class="tag-row">${a.tags.map((t) => `<span class="tag-item">#${esc(t)}</span>`).join("")}</div>`
        : "";

    const related = getRelatedArticles(a, articles, 3);
    const relatedHtml =
      related.length > 0
        ? `<section class="editorial-section">
            <div class="section-bar">
              <h2 class="section-h2">Related Guides</h2>
              <a class="text-cta" href="/articles/">All guides ${ICONS.arrowRight}</a>
            </div>
            <div class="story-grid">${related.map((r) => renderStoryCard(r, { showThumb: true })).join("")}</div>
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
<nav class="breadcrumb" aria-label="Breadcrumb">
  <a href="/">Front Page</a> <span>/</span>
  <a href="/category/${esc(a.category)}/">${esc(catMeta ? catMeta.label : a.category)}</a>
</nav>

<div class="article-layout">
  <article>
    <header class="article-header">
      <h1 class="article-h1">${esc(a.title)}</h1>
      <p class="lead-dek" style="margin-bottom:18px">${esc(a.dek)}</p>
      <div class="meta-row" style="margin-bottom:16px">
        <a class="meta-cat" href="/category/${esc(a.category)}/">${esc(catMeta ? catMeta.label : a.category)}</a>
        <span>·</span>
        <time class="meta-mono" datetime="${esc(a.date)}">${esc(a.displayDate)}</time>
        ${a.displayUpdated ? `<span>·</span><span>Updated ${esc(a.displayUpdated)}</span>` : ""}
        <span>·</span>
        <span>${a.readingTime} min read</span>
      </div>
      <div class="inline-actions">
        ${renderSavePrepButton({
          id: `article-${a.slug}`,
          kind: "Reading note",
          text: `Discuss with prescriber: "${a.title}"`,
          href: `/articles/${a.slug}/`,
          label: "Save to Visit Prep",
        })}
        <button type="button" class="btn-outline" data-copy-url>Copy link</button>
      </div>
    </header>

    ${heroHtml}
    <div class="article-body">${a.html}</div>
    ${tagsHtml}
    ${sourcesHtml}

    <div style="margin-top:36px">${subscribeWidget("Get the next GLP-1 breakdown by email", "One plain-English briefing per week when pricing rules or trial data shift.")}</div>
  </article>

  <aside class="article-sidebar" aria-label="Guide tools">
    ${tocHtml}
    <div class="sidebar-block">
      <h2 class="sidebar-heading">Bring this to your visit</h2>
      <p style="margin:0 0 12px;font-size:.9375rem;line-height:1.5;color:var(--ink-soft)">Save this article or any Reader Q&amp;A prompt into your private 1-page Doctor Visit Prep sheet.</p>
      ${renderSavePrepButton({
        id: `article-${a.slug}`,
        kind: "Reading note",
        text: `Discuss with prescriber: "${a.title}"`,
        href: `/articles/${a.slug}/`,
        label: "Add guide to Visit Prep",
      })}
      <div style="margin-top:12px"><a class="text-cta" href="/visit-prep/" style="font-size:.875rem">Open Visit Prep sheet ${ICONS.arrowRight}</a></div>
    </div>
    <div class="sidebar-block">
      <h2 class="sidebar-heading">Interactive tools</h2>
      <div style="display:flex;flex-direction:column;gap:10px;font-size:.9375rem;line-height:1.45">
        <a href="/tools/?tool=compare">Medication &amp; real-cost table →</a>
        <a href="/tools/?tool=titration">Shot-day absorption curve →</a>
        <a href="/tools/?tool=coverage">PBM phone-script finder →</a>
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
      `<button type="button" class="filter-btn${i === 0 ? " is-active" : ""}" data-stage-filter="${esc(s.key)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(s.label)}</button>`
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
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Front Page</a> <span>/</span> <span>Q&amp;A Desk</span></nav>
  <h1 class="page-h1">Questions people ask between shots</h1>
  <p class="lead-dek">Filter by medication or stage, read the clinical answer, and save any doctor-ready question straight to your private Visit Prep sheet.</p>

  <div class="filter-bar">
    <div class="filter-pills" role="group" aria-label="Filter by stage">${fullStageBtns}</div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;flex:1;justify-content:flex-end">
      <div class="filter-pills" role="group" aria-label="Filter by medication">
        <button type="button" class="filter-btn is-active" data-med-filter="all" aria-pressed="true">Both meds</button>
        <button type="button" class="filter-btn" data-med-filter="semaglutide" aria-pressed="false">Semaglutide</button>
        <button type="button" class="filter-btn" data-med-filter="tirzepatide" aria-pressed="false">Tirzepatide</button>
      </div>
      <input type="search" class="inline-input" data-qa-search placeholder="Search sulfur burps, day 5 hunger, vials..." aria-label="Search Q&A" style="max-width:290px" />
    </div>
  </div>

  <div class="qa-list">${QA_ITEMS.map((q, i) => renderQaItem(q, i < 2)).join("")}</div>
  <p data-qa-empty hidden style="margin-top:20px;color:var(--muted)">No questions match those filters. Try switching back to "All topics" or clearing the search box.</p>
</div>
`,
    })
  );

  // 6. Dedicated Interactive Tools Hub (/tools/)
  writePage(
    "tools/index.html",
    layout({
      title: `GLP-1 Cost, Shot-Day & Coverage Tools | ${SITE.name}`,
      description: "Compare Wegovy, Zepbound, Mounjaro, and Ozempic trial data and real cash-pay vs. insurance costs, explore weekly shot-day curves, and generate a PBM phone script.",
      canonicalPath: "/tools/",
      activeNav: "tools",
      body: `
<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Front Page</a> <span>/</span> <span>Tools</span></nav>
<h1 class="page-h1">GLP&#8209;1 Cost, Shot&#8209;Day &amp; Coverage Tools</h1>
<p class="lead-dek">Built from FDA prescribing labels, SURMOUNT and STEP trial data, and current manufacturer direct-pay terms.</p>

${renderWorkbenchBand({ standalone: true })}

<section class="editorial-section">
  <div class="section-bar">
    <h2 class="section-h2">Plain-English Insurance &amp; Pharmacology Decoder</h2>
  </div>
  <dl class="glossary-list">${glossaryHtml}</dl>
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
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Front Page</a> <span>/</span> <span>Doctor Visit Prep</span></nav>
  <h1 class="page-h1">Your 1-Page Doctor Visit Prep Sheet</h1>
  <p class="lead-dek">Appointments fly by in fifteen minutes. Fill in your quick snapshot below, review the questions saved from My GLP Chat, and either print one clean page or copy a ready-to-send patient portal note. Nothing leaves your browser.</p>
</div>

<div class="prep-grid">
  <section class="prep-pane no-print">
    <h2 class="section-h2" style="font-size:1.35rem;margin-bottom:16px">1. Your quick snapshot (optional)</h2>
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
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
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
        <input id="vp-coverage" name="coverage" type="text" placeholder="e.g., Commercial PA renewal / LillyDirect vials" />
      </div>
      <div class="field-group">
        <label for="vp-symptoms">Side effects or patterns (include which day after shot)</label>
        <textarea id="vp-symptoms" name="symptoms" rows="3" placeholder="e.g., Mild nausea on Day 2, hunger back on Day 5..."></textarea>
      </div>
      <div class="field-group">
        <label for="vp-goal">Main decision you want from this visit</label>
        <input id="vp-goal" name="goal" type="text" placeholder="e.g., Stay at 5 mg another month vs. move to 7.5 mg" />
      </div>
    </form>

    <hr style="border:0;border-top:1px solid var(--line);margin:24px 0" />
    <h2 class="section-h2" style="font-size:1.25rem;margin-bottom:12px">2. Add your own question</h2>
    <form id="custom-question-form" style="display:flex;gap:10px;flex-wrap:wrap">
      <input type="text" name="customQuestion" class="inline-input" placeholder="Type any question you don't want to forget..." aria-label="Custom question" />
      <button type="submit" class="bsig-btn">Add</button>
    </form>
  </section>

  <section class="prep-pane">
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px">
      <h2 class="section-h2" style="font-size:1.35rem">Your Visit Sheet</h2>
      <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="btn-solid" data-copy-brief>Copy for portal</button>
        <button type="button" class="btn-outline" data-print-brief>Print 1 page</button>
      </div>
    </div>

    <ul class="saved-list" id="page-prep-list" style="margin-bottom:22px"></ul>

    <div style="background:var(--surface-alt);border:1px solid var(--line);padding:18px">
      <div style="font-size:.8125rem;font-weight:700;color:var(--muted);margin-bottom:10px">Formatted Brief Preview</div>
      <pre id="visit-brief-preview" style="margin:0;white-space:pre-wrap;font-family:var(--font-mono);font-size:.875rem;line-height:1.58;color:var(--ink)"></pre>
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
