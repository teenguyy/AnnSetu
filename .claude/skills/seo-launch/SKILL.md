---
name: seo-launch
description: Get the AnnSetu website found on Google after it's built - live domain, Google Search Console and sitemap submission, per-page titles, meta descriptions and keywords, social previews, useful content that answers what donors and NGOs search for, speed, mobile and broken links. Use when launching or changing public pages, adding a domain, asking "why isn't my site on Google", "how do I get traffic", or doing SEO.
---

# SEO launch (AnnSetu)

Source: a beginner-vs-expert conversation. The beginner thinks building the site is the end and Claude
will "put it on Google". The expert's order is below. Search engines don't find a site automatically, and
traffic takes time: content plus patience.

## The expert's order
1. **Connect a domain and make sure the site is live.** Today it's `https://annsetu-inky.vercel.app`. When a custom domain is added, update every absolute URL: `<link rel="canonical">`, `og:url`/`og:image`, the JSON-LD `url`/`logo` in `index.html`, `robots.txt` (Sitemap line), `sitemap.xml`, and the generator values in the legal pages.
2. **Set up Google Search Console and submit the sitemap** so Google knows the site exists. Owner steps:
   search.google.com/search-console → Add property (Domain property via DNS TXT for a custom domain, or
   URL-prefix + HTML meta tag for the vercel.app URL) → verify → Sitemaps → submit `/sitemap.xml` → URL
   Inspection → Request indexing for the home page. If verification uses a meta tag, add it to `index.html` `<head>`.
   Also consider Bing Webmaster Tools (it can import from Search Console).
3. **Per-page SEO:** unique `<title>` (under 65 characters, main keyword first), meta description (50–160 characters,
   says what the visitor gets), exactly one `<h1>`, canonical URL, Open Graph + Twitter card with
   `assets/brand/og-image.png` (1200×630), `robots` meta. Private dashboards (`donor/receiver/admin/rep.html`)
   are `noindex` and disallowed in `robots.txt`, and are never in the sitemap. Keywords people actually search:
   "donate surplus food", "food donation NGO near me", "restaurant leftover food donation", "community kitchen food".
4. **Post useful content** that answers the specific questions donors and NGOs search for (how to donate leftover
   wedding food, is donated food safe, how NGOs get verified, FSSAI rules for surplus food). FAQ answers in
   the admin Content section are a start. Real, accurate articles beat keyword stuffing. Never invent statistics.
5. **Fast, mobile-friendly, no broken links.** Check with `npm run audit` (links, titles, descriptions,
   accessibility) and PageSpeed Insights / Lighthouse on the live URL. Known weight: 5 Google Font families
   and client-rendered landing content (`#root` is empty until JS runs). Trim fonts, and consider pre-rendering
   the landing text if Search Console shows rendering problems.
6. **Wait.** Indexing takes days, ranking takes weeks to months. Watch Search Console → Pages (indexing errors)
   and Performance (queries, clicks). Re-submit the sitemap after adding pages and update `<lastmod>`.

## Checklist when adding a public page
- Add it to `sitemap.xml` with today's `lastmod`.
- Give it a title, description, canonical, OG tags and one h1, and link to it from the footer or nav.
- Run `npm run build && npm test && npm run audit`.

## Don't
- Claim Claude or the build "submits to Google". Only the owner can verify a Search Console property.
- Hide text, stuff keywords or create doorway pages. These get sites penalised.
