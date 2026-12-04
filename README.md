# Abo Alhussn Ali — portfolio (v2)

Static, bilingual (Arabic default / English) portfolio for **Abo Alhussn Ali — Product & UI/UX Designer who builds the frontend**.
Live: https://aboalhussnali.vercel.app

## Structure

```
index.html            home, Arabic URL (/)          en/index.html        home, English URL (/en)
work/*.html           case studies, Arabic          en/work/*.html       case studies, English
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
Every page is written twice: the Arabic URL (`<html lang="ar" dir="rtl">`) and the English URL under `/en/` (`lang="en" dir="ltr"`), each with its own canonical and hreflang alternates, so both languages work without JavaScript.
The language toggle is a real link to the other URL; with JS it switches instantly, updates the URL and points internal links at that language.
`?lang=en` / `?lang=ar` redirect to the matching URL (vercel.json redirects without JS, a tiny head script with JS).
The intro preloader is on the home page only (every load); case pages render instantly.
Case study images link to the full-size file; site.js turns them into an accessible lightbox (dialog, Escape, arrows, swipe, focus return).
The degree wording is one constant (`DEGREE` in `_src/content.py`); case-study TL;DRs are in `TLDR` there.
Latin tokens inside Arabic text (`.NET`, `C#`, `UI/UX`, `@mr_habzbz`, phone numbers) are wrapped in `<bdi dir="ltr">` automatically by the build.

## Local preview

```
python3 -m http.server 8000
```

## Deploy (Vercel)

No build step: `vercel.json` sets `framework: null`, `cleanUrls: true` (so `/work/bdarbi` works) and long-lived cache headers for `/assets`.
`.vercelignore` keeps `_src/` and `_shots/` out of the deployment.
