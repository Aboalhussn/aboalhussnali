# Abo Alhussn Ali — portfolio (v2)

Static, bilingual (Arabic default / English) portfolio for **Abo Alhussn Ali — Product & UI/UX Designer who builds the frontend**.
Live: https://aboalhussnali.vercel.app

## Structure

```
index.html            home (pre-rendered, AR + EN in the HTML)
work/*.html           case study pages (pre-rendered)
assets/site.css       shared styles      assets/site.js   small progressive-enhancement script
assets/fonts/         self-hosted Readex Pro (Arabic) + Space Grotesk (Latin) subsets
assets/img/           hero photo (480/720/1080 WebP), logos
assets/projects/      screenshots (full + "-sm" thumbnails)
assets/case/          case study diagrams (*-ar.svg / *-en.svg)
assets/cv/            Abo_Alhussn_Ali_CV.pdf
assets/og-image.jpg   1200×630 social card
sitemap.xml robots.txt favicon.svg favicon-32.png apple-touch-icon.png vercel.json
_src/                 build sources (not deployed)
_shots/               QA screenshots (not deployed)
```

## Build

Requires Python 3 + Pillow.

```
python3 _src/build.py
```

Content lives in `_src/content.py` (home copy) and the case study JSON (`casestudies.json`, path set in `_src/build.py`).
Both languages are rendered into every page: elements carry `class="ar" lang="ar"` / `class="en" lang="en"` and CSS shows the one that matches `<html lang>`.
Without JavaScript the Arabic version is fully visible. `?lang=en` opens the English version and remembers it.
Latin tokens inside Arabic text (`.NET`, `C#`, `UI/UX`, `@mr_habzbz`, phone numbers) are wrapped in `<bdi dir="ltr">` automatically by the build.

## Local preview

```
python3 -m http.server 8000
```

## Deploy (Vercel)

No build step: `vercel.json` sets `framework: null`, `cleanUrls: true` (so `/work/bdarbi` works) and long-lived cache headers for `/assets`.
`.vercelignore` keeps `_src/` and `_shots/` out of the deployment.
