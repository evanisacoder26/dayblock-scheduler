// SEO, GEO and AEO for the GitHub Pages build.
// - Per page: title, description, canonical URL, robots, Open Graph / Twitter previews, icons, JSON-LD.
// - Site files: robots.txt, sitemap.xml, llms.txt (a plain summary for AI assistants), web manifest, 404 page.
// Private pages (dashboard, settings, planner, login) are marked noindex so search results only show public pages.

const BRAND = "Dayblock";

export const PAGE_SEO = {
  "index.html": {
    path: "/", index: true, priority: "1.0", changefreq: "weekly",
    title: "Dayblock – Free AI Day Planner & Daily Schedule Maker",
    description: "Dayblock is a free AI day planner. Type everything on your mind and it builds your daily schedule, with time estimates, priorities and a drag-and-drop timeline.",
    schema: ["website", "app", "faq"],
  },
  "guide.html": {
    path: "/guide.html", index: true, priority: "0.8", changefreq: "monthly",
    title: "Dayblock User Guide: How to Plan Your Day with AI",
    description: "Learn to use Dayblock: turn a brain dump into a schedule, use the timeline, week view and repeating events, chat with the AI assistant, and manage your account.",
    schema: ["faq", "breadcrumb"],
  },
  "signup.html": {
    path: "/signup.html", index: true, priority: "0.6", changefreq: "yearly",
    title: "Create a Free Dayblock Account",
    description: "Sign up for Dayblock, the free AI day planner. Plan your whole day from one brain dump and sync it across your devices.",
  },
  "privacy.html": {
    path: "/privacy.html", index: true, priority: "0.3", changefreq: "yearly",
    title: "Privacy Policy & Terms of Use · Dayblock",
    description: "How Dayblock handles your data, which services it uses, your rights, and the terms for using the AI day planner.",
  },
  "terms.html": { path: "/terms.html", canonical: "/privacy.html", index: true, title: "Terms of Use · Dayblock", description: "The terms for using Dayblock, the free AI day planner." },
  "login.html": { path: "/login.html", index: false, title: "Log in · Dayblock", description: "Log in to Dayblock, the free AI day planner." },
  "dashboard.html": { path: "/dashboard.html", index: false, title: "Dashboard · Dayblock" },
  "settings.html": { path: "/settings.html", index: false, title: "Account settings · Dayblock" },
  "planner.html": { path: "/planner.html", index: false, title: "Planner · Dayblock" },
};

const FEATURES = [
  "AI brain dump that turns plain-language notes into a timed schedule",
  "24-hour drag-and-drop timeline with day and week views",
  "Repeating events (daily, weekdays, weekly, monthly)",
  "AI event suggestions for duration, priority and a free time slot",
  "AI chat assistant that reviews and edits your schedule, with undo",
  "Overload warnings, Focus Mode and one-click Reschedule Remaining",
  "Dashboard with daily progress and weekly time breakdown",
  "Email one-time-code sign-in and sync across devices",
  "Light and dark mode",
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const stripTags = (html) => html
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/\s+/g, " ").trim();

// Questions and answers exactly as written on the page (<details><summary>Q</summary><div>A</div></details>).
export function extractFaq(html) {
  return [...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div>([\s\S]*?)<\/div>\s*<\/details>/g)]
    .map((m) => ({ q: stripTags(m[1]), a: stripTags(m[2]) }))
    .filter((x) => x.q && x.a);
}

function jsonLd(page, html, site) {
  const url = site + page.path;
  const graph = [];
  if (page.schema?.includes("website")) {
    graph.push({ "@type": "WebSite", "@id": `${site}/#website`, name: BRAND, url: `${site}/`, description: page.description, inLanguage: "en" });
  }
  if (page.schema?.includes("app")) {
    graph.push({
      "@type": "WebApplication", "@id": `${site}/#app`, name: BRAND, url: `${site}/`,
      applicationCategory: "ProductivityApplication", applicationSubCategory: "Calendar and day planner",
      operatingSystem: "Any (web browser)", browserRequirements: "Requires a modern web browser with JavaScript",
      description: page.description, featureList: FEATURES, image: `${site}/icon-512.png`, screenshot: `${site}/og-image.png`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isAccessibleForFree: true, inLanguage: "en",
    });
  }
  if (page.schema?.includes("faq")) {
    const faq = extractFaq(html);
    if (faq.length) graph.push({ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  }
  if (page.schema?.includes("breadcrumb")) {
    graph.push({ "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: BRAND, item: `${site}/` },
      { "@type": "ListItem", position: 2, name: page.title.split(":")[0].replace(/^Dayblock /, ""), item: url },
    ] });
  }
  if (!graph.length) return "";
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
}

// Adds the head tags for one built page.
export function applySeo(html, file, site) {
  const page = PAGE_SEO[file];
  if (!page) return html;
  const url = site + page.path, canonical = site + (page.canonical || page.path);
  if (page.title) html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>\s*/g, "");
  const tags = [
    page.description ? `<meta name="description" content="${esc(page.description)}">` : "",
    `<link rel="canonical" href="${canonical}">`,
    `<meta name="robots" content="${page.index ? "index, follow, max-image-preview:large, max-snippet:-1" : "noindex, follow"}">`,
    `<meta name="theme-color" content="#1e1b4b">`,
    `<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="site.webmanifest">`,
  ];
  if (page.index) {
    const t = esc(page.title), d = esc(page.description || "");
    tags.push(
      `<meta property="og:type" content="website"><meta property="og:site_name" content="${BRAND}"><meta property="og:locale" content="en_US">`,
      `<meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${site}/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Dayblock: your whole day, planned from one brain dump">`,
      `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${t}"><meta name="twitter:description" content="${d}"><meta name="twitter:image" content="${site}/og-image.png">`,
      jsonLd(page, html, site),
    );
  }
  if (!html.includes("</head>")) throw new Error(`seo: no </head> in ${file}`);
  return html.replace("</head>", `${tags.filter(Boolean).join("\n")}\n</head>`);
}

export function siteFiles(site, { landingHtml, guideHtml }) {
  const today = new Date().toISOString().slice(0, 10);
  const indexed = Object.values(PAGE_SEO).filter((p) => p.index && !p.canonical);
  const faq = [...extractFaq(landingHtml)];

  const robots = `# Dayblock welcomes search engines and AI assistants.
User-agent: *
Allow: /

# AI search and answer engines (listed explicitly so they know they're welcome)
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /

Sitemap: ${site}/sitemap.xml
`;

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.map((p) => `  <url><loc>${site}${p.path}</loc><lastmod>${today}</lastmod><changefreq>${p.changefreq || "monthly"}</changefreq><priority>${p.priority || "0.5"}</priority></url>`).join("\n")}
</urlset>
`;

  const llms = `# Dayblock

> Dayblock is a free AI day planner on the web. You type everything you need to do in plain language (a "brain dump"), and it turns that into a timed daily schedule on a 24-hour drag-and-drop timeline, estimating durations, setting priorities and categories, and fitting tasks into free time without double-booking.

Website: ${site}/
Price: free, no ads. Works in any modern browser on phone, tablet or computer; plans sync across devices after signing in.

## Key features
${FEATURES.map((f) => `- ${f}`).join("\n")}

## How it works
1. Create a free account with an email address (sign-in uses a one-time code sent by email).
2. Type a brain dump such as "finish report 2 hrs, call dentist 15m, standup at 9am" and select Auto-Schedule with AI.
3. Adjust the plan by dragging blocks, use the week view and repeating events, or ask the AI assistant to make changes such as "move gym to 7pm".

## Frequently asked questions
${faq.map(({ q, a }) => `### ${q}\n${a}`).join("\n\n")}

## Pages
- [Home](${site}/): what Dayblock is and its features
- [User guide](${site}/guide.html): step-by-step help for every feature, keyboard shortcuts and troubleshooting
- [Create an account](${site}/signup.html)
- [Privacy policy and terms](${site}/privacy.html): what data is stored, AI processing by Google Gemini, providers (Supabase, Resend, GitHub Pages)
`;

  const manifest = JSON.stringify({
    name: "Dayblock – AI Day Planner", short_name: BRAND, description: PAGE_SEO["index.html"].description,
    start_url: "planner.html", scope: "./", display: "standalone", background_color: "#0a0f1c", theme_color: "#1e1b4b",
    icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  }, null, 2);

  const notFound = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found · Dayblock</title><meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
:root{--bg:#f8fafc;--fg:#0f172a;--muted:#475569;--accent:#4f46e5;--on:#fff;--line:#cbd5e1}
@media (prefers-color-scheme:dark){:root{--bg:#0a0f1c;--fg:#f1f5f9;--muted:#a3b1c6;--accent:#818cf8;--on:#0a0f1c;--line:#334155;color-scheme:dark}}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--fg);font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px;box-sizing:border-box}
main{max-width:460px;text-align:center;display:grid;gap:14px;justify-items:center}
.n{font-size:72px;font-weight:800;letter-spacing:-.04em;color:var(--accent);line-height:1}
h1{margin:0;font-size:24px}p{margin:0;color:var(--muted)}
nav{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px}
a{display:inline-flex;align-items:center;height:42px;padding:0 18px;border-radius:10px;text-decoration:none;font-weight:600;border:1px solid var(--line);color:var(--fg)}
a.p{background:var(--accent);border-color:var(--accent);color:var(--on)}
</style></head><body><main>
<div class="n" aria-hidden="true">404</div><h1>This page doesn't exist</h1>
<p>The link may be old or mistyped. Here's where you probably want to go:</p>
<nav><a class="p" href="/">Home</a><a href="/planner.html">Planner</a><a href="/guide.html">User guide</a></nav>
</main></body></html>
`;
  return { "robots.txt": robots, "sitemap.xml": sitemap, "llms.txt": llms, "site.webmanifest": manifest, "404.html": notFound };
}
