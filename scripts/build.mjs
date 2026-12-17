import fs from "node:fs";
import path from "node:path";
import { loadPublishedArticles } from "../lib/articles.mjs";
import { CATEGORY_LABELS, SITE } from "../lib/site.mjs";

const DIST = path.join(process.cwd(), "dist");

function esc(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function subscribeWidget(heading = SITE.ctaHeading) {
  return `
<div class="bsig-subscribe" data-endpoint="https://biosignal.dev/api/subscribe" data-source="${esc(SITE.domain)}">
  <form class="bsig-form" novalidate>
    <label class="bsig-label">${esc(heading)}</label>
    <div class="bsig-row">
      <input class="bsig-email" type="email" name="email" placeholder="you@example.com" required autocomplete="email" />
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

const SUBSCRIBE_SCRIPT = `
<script>
document.querySelectorAll(".bsig-subscribe").forEach(function (root) {
  var form = root.querySelector(".bsig-form");
  var msg = root.querySelector(".bsig-msg");
  var btn = root.querySelector(".bsig-btn");
  var endpoint = root.getAttribute("data-endpoint") || "https://biosignal.dev/api/subscribe";
  var source = root.getAttribute("data-source") || location.hostname;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    msg.className = "bsig-msg";
    msg.textContent = "";
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.className = "bsig-msg err";
      msg.textContent = "Please enter a valid email.";
      return;
    }
    if (!form.consent.checked) {
      msg.className = "bsig-msg err";
      msg.textContent = "Please tick the box to agree.";
      return;
    }
    btn.disabled = true;
    fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: email, consent: true, source: source, company: form.company.value }),
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return { ok: r.ok, b: b }; }); })
      .then(function (res) {
        if (res.ok && res.b && res.b.ok) {
          form.reset();
          msg.className = "bsig-msg ok";
          msg.textContent = "You're in — thanks for subscribing!";
        } else {
          msg.className = "bsig-msg err";
          msg.textContent = "Something went wrong. Please try again.";
        }
      })
      .catch(function () {
        msg.className = "bsig-msg err";
        msg.textContent = "Something went wrong. Please try again.";
      })
      .finally(function () { btn.disabled = false; });
  });
});
</script>`;

function layout({ title, description, canonicalPath, body }) {
  const canonical = `https://${SITE.domain}${canonicalPath}`;
  const navLinks = SITE.categories
    .map((c) => `<a href="/category/${c.key}/">${esc(c.label)}</a>`)
    .join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="/rss.xml" />
  <style>
    :root { --bg: ${SITE.bg}; --ink: ${SITE.ink}; --muted: ${SITE.muted}; --accent: ${SITE.accent}; --accent-dark: ${SITE.accentDark}; --line: #e2e8f0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.65; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1020px; margin: 0 auto; padding: 0 20px; }
    header { background: #fff; border-bottom: 1px solid var(--line); }
    .hdr { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 0; }
    .brand { font-weight: 800; font-size: 1.15rem; color: var(--ink); letter-spacing: -0.02em; }
    nav { display: flex; flex-wrap: wrap; gap: 16px; font-size: .92rem; }
    nav a { color: var(--muted); font-weight: 500; }
    nav a:hover { color: var(--ink); }
    main { padding: 40px 0 64px; }
    .hero { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 36px; display: grid; gap: 28px; grid-template-columns: 1fr; }
    @media (min-width: 820px) { .hero { grid-template-columns: 1.25fr 1fr; align-items: center; } }
    h1 { margin: 0 0 12px; font-size: clamp(1.75rem, 3.5vw, 2.5rem); line-height: 1.15; letter-spacing: -0.025em; }
    .lead { margin: 0; color: var(--muted); font-size: 1.05rem; }
    .grid { display: grid; gap: 20px; margin-top: 28px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
    .card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 22px; display: flex; flex-direction: column; justify-content: space-between; }
    .meta { font-size: .78rem; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); font-weight: 600; }
    .card h2 { margin: 8px 0; font-size: 1.2rem; line-height: 1.3; }
    .card h2 a { color: var(--ink); }
    .card p { margin: 0; color: var(--muted); font-size: .95rem; }
    .prose { max-width: 740px; margin: 0 auto; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 36px; }
    .prose img { max-width: 100%; height: auto; border-radius: 10px; margin: 20px 0; }
    .prose h2 { margin-top: 2rem; font-size: 1.35rem; }
    .sources { margin-top: 32px; padding: 20px; background: var(--bg); border: 1px solid var(--line); border-radius: 12px; }
    .bsig-subscribe { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 18px; }
    .bsig-form { display: flex; flex-direction: column; gap: 10px; }
    .bsig-label { font-weight: 700; font-size: .95rem; }
    .bsig-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .bsig-email { flex: 1 1 180px; min-width: 0; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: .95rem; }
    .bsig-btn { padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
    .bsig-btn:hover { background: var(--accent-dark); }
    .bsig-btn[disabled] { opacity: .6; cursor: default; }
    .bsig-consent { display: flex; gap: 8px; align-items: flex-start; font-size: .8rem; color: var(--muted); }
    .bsig-consent input { margin-top: 3px; }
    .bsig-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
    .bsig-msg { font-size: .85rem; margin: 0; min-height: 1.2em; font-weight: 600; }
    .bsig-msg.ok { color: #047857; }
    .bsig-msg.err { color: #b91c1c; }
    footer { background: #fff; border-top: 1px solid var(--line); padding: 36px 0; color: var(--muted); font-size: .88rem; }
    .ftr { display: grid; gap: 24px; grid-template-columns: 1fr; }
    @media (min-width: 820px) { .ftr { grid-template-columns: 1.2fr 1fr; align-items: start; } }
  </style>
</head>
<body>
  <header>
    <div class="wrap hdr">
      <a class="brand" href="/">${esc(SITE.name)}</a>
      <nav aria-label="Primary">
        <a href="/articles/">Articles</a>
        ${navLinks}
      </nav>
    </div>
  </header>
  <main class="wrap">${body}</main>
  <footer>
    <div class="wrap ftr">
      <div>
        <strong style="color:var(--ink)">${esc(SITE.name)}</strong>
        <p>${esc(SITE.disclaimer)}</p>
        <p>© ${new Date().getFullYear()} ${esc(SITE.name)} · <a href="/articles/">Articles</a> · <a href="/rss.xml">RSS</a> · <a href="/sitemap.xml">Sitemap</a></p>
      </div>
      ${subscribeWidget()}
    </div>
  </footer>
  ${SUBSCRIBE_SCRIPT}
</body>
</html>`;
}

function writePage(relPath, html) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf-8");
}

function renderCard(a) {
  return `<article class="card">
  <div>
    <div class="meta">${esc(CATEGORY_LABELS[a.category] || a.category)} · ${esc(a.date)}</div>
    <h2><a href="/articles/${esc(a.slug)}/">${esc(a.title)}</a></h2>
    <p>${esc(a.dek)}</p>
  </div>
  <p style="margin-top:14px"><a href="/articles/${esc(a.slug)}/">Read article →</a></p>
</article>`;
}

export function buildSite(articlesDir) {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  const articles = loadPublishedArticles(articlesDir);

  const cardsHtml =
    articles.length > 0
      ? `<div class="grid">${articles.map(renderCard).join("")}</div>`
      : `<p style="margin-top:24px;color:var(--muted)">New articles publish here weekly. Subscribe above to get every issue in your inbox.</p>`;

  writePage(
    "index.html",
    layout({
      title: `${SITE.name} — ${SITE.tagline}`,
      description: SITE.tagline,
      canonicalPath: "/",
      body: `<section class="hero">
  <div>
    <p class="meta">${esc(SITE.name)}</p>
    <h1>${esc(SITE.heroTitle)}</h1>
    <p class="lead">${esc(SITE.heroSub)}</p>
  </div>
  ${subscribeWidget()}
</section>
<section style="margin-top:40px">
  <h2 style="margin:0;font-size:1.35rem">Latest articles</h2>
  ${cardsHtml}
</section>`,
    })
  );

  writePage(
    "articles/index.html",
    layout({
      title: `Articles | ${SITE.name}`,
      description: SITE.tagline,
      canonicalPath: "/articles/",
      body: `<h1>All Articles</h1><p class="lead">${esc(SITE.tagline)}</p>${cardsHtml}`,
    })
  );

  for (const cat of SITE.categories) {
    const inCat = articles.filter((a) => a.category === cat.key);
    const list =
      inCat.length > 0
        ? `<div class="grid">${inCat.map(renderCard).join("")}</div>`
        : `<p style="margin-top:24px;color:var(--muted)">No articles in ${esc(cat.label)} yet.</p>`;
    writePage(
      `category/${cat.key}/index.html`,
      layout({
        title: `${cat.label} | ${SITE.name}`,
        description: `${cat.label} coverage from ${SITE.name}.`,
        canonicalPath: `/category/${cat.key}/`,
        body: `<p class="meta">Category</p><h1>${esc(cat.label)}</h1>${list}`,
      })
    );
  }

  for (const a of articles) {
    const heroHtml = a.hero
      ? `<figure style="margin:20px 0 0"><img src="${esc(a.hero)}" alt="${esc(a.heroAlt || a.title)}" /></figure>`
      : "";
    const sourcesHtml =
      a.sources.length > 0
        ? `<section class="sources"><h2 style="margin-top:0;font-size:1rem">Sources</h2><ul>${a.sources
            .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`)
            .join("")}</ul></section>`
        : "";
    writePage(
      `articles/${a.slug}/index.html`,
      layout({
        title: `${a.title} | ${SITE.name}`,
        description: a.dek,
        canonicalPath: `/articles/${a.slug}/`,
        body: `<article class="prose">
  <div class="meta"><a href="/articles/">← Articles</a> · ${esc(CATEGORY_LABELS[a.category] || a.category)} · ${esc(a.date)}</div>
  <h1 style="margin-top:12px">${esc(a.title)}</h1>
  <p class="lead">${esc(a.dek)}</p>
  ${heroHtml}
  <div style="margin-top:24px">${a.html}</div>
  ${sourcesHtml}
  <div style="margin-top:32px">${subscribeWidget()}</div>
</article>`,
      })
    );
  }

  const urls = [
    `https://${SITE.domain}/`,
    `https://${SITE.domain}/articles/`,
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
