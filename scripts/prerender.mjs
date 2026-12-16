// Build-time pre-rendering (static site generation) for SEO.
// 1. `vite build` makes the client bundle in dist/.
// 2. `vite build --ssr` makes dist-ssr/entry-server.js.
// 3. This script renders <App /> to HTML, injects it plus JSON-LD into
//    dist/index.html, fills in the site URL, and writes sitemap.xml and
//    robots.txt. Crawlers and link previews then see the full content
//    without running JavaScript.
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const ssrEntry = resolve(root, "dist-ssr/entry-server.js");

const { render, paths, pageMeta, SITE_URL, person, services, skillGroups, socials } = await import(
  pathToFileURL(ssrEntry).href
);

if (!process.env.VITE_SITE_URL) {
  console.warn(
    `\n[prerender] VITE_SITE_URL is not set — using ${SITE_URL}. ` +
      "Set it to your real domain so canonical links, Open Graph and the sitemap are correct.\n",
  );
}

const sameAs = socials.filter((s) => s.href.startsWith("http")).map((s) => s.href);
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: person.name,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}${person.avatar}`,
      jobTitle: person.role,
      email: `mailto:${person.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Taguig",
        addressCountry: "PH",
      },
      alumniOf: { "@type": "CollegeOrUniversity", name: person.school },
      knowsAbout: skillGroups.flatMap((g) => g.items),
      sameAs,
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#services`,
      name: `${person.name} — ${person.role}`,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/og-image.jpg`,
      provider: { "@id": `${SITE_URL}/#person` },
      areaServed: ["PH", "Worldwide"],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.text },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: person.name,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

// One HTML file per page (dist/projects/index.html, …) with its own title,
// description, canonical and share URL, plus a 404 page.
const template = readFileSync(resolve(dist, "index.html"), "utf8");
const escapeAttr = (v) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ldScript = `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`;

function pageHtml(path, renderPath = path) {
  const { title, description } = pageMeta(path);
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  return template
    .replace("<!--app-html-->", render(renderPath))
    .replace("<!--seo-jsonld-->", path === "/" ? ldScript : "")
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeAttr(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeAttr(title)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${escapeAttr(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeAttr(description)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${escapeAttr(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replaceAll("%SITE_URL%", SITE_URL);
}

for (const path of paths) {
  const out = path === "/" ? resolve(dist, "index.html") : resolve(dist, path.slice(1), "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, pageHtml(path));
}
writeFileSync(
  resolve(dist, "404.html"),
  pageHtml("*", "/404")
    .replace('content="index, follow, max-image-preview:large"', 'content="noindex"')
    .replace(/\s*<link rel="canonical"[^>]*>/, "")
    .replace(/\s*<meta property="og:url"[^>]*>/, ""),
);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  resolve(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (p) => `  <url>
    <loc>${SITE_URL}${p === "/" ? "/" : p}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p === "/" ? "1.0" : "0.8"}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`,
);
writeFileSync(
  resolve(dist, "robots.txt"),
  `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
);

rmSync(resolve(root, "dist-ssr"), { recursive: true, force: true });
console.log(`[prerender] ${paths.length} pages + 404 pre-rendered for ${SITE_URL}`);
