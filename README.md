<p align="center">
  English · <a href="./README.es.md">Español</a>
</p>

<div align="center">

# 💎 CyberGems Website

**cybergems.org — Official website for the CyberGems suite.**

*High-quality, open-source Windows apps — Free, No Ads, No Tracking.*

[![Website](https://img.shields.io/badge/Website-cybergems.org-0a66c2?style=for-the-badge&logo=google-chrome&logoColor=white)](https://cybergems.org)
[![Astro](https://img.shields.io/badge/Astro-5.12-BC52EE?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: GPL-3.0-only](https://img.shields.io/badge/License-GPL--3.0--only-blue?style=for-the-badge&logo=gnu&logoColor=white)](https://www.gnu.org/licenses/gpl-3.0)

![Bilingual](https://img.shields.io/badge/Bilingual-EN%20%2F%20ES-00b894?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Web-0078D6?style=flat-square&logo=google-chrome&logoColor=white)
![No Tracking](https://img.shields.io/badge/Privacy-No%20Tracking-success?style=flat-square)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-181717?style=flat-square&logo=github&logoColor=white)

</div>

---

### ✨ About

> **CyberGems** crafts free and open-source Windows applications that respect your privacy. The apps use local storage and have no hidden telemetry. Optional online features remain under your control. All projects use the **GPL-3.0-only** license.

This repository powers **[cybergems.org](https://cybergems.org)** — the official landing for the suite. It showcases published apps, per-app detail pages, a cross-repo changelog, a bilingual practical blog and auto-synced documentation, with English and Spanish site navigation. Wiki articles use available Spanish translations and show their source language.

🌐 **Live site:** [cybergems.org](https://cybergems.org) &nbsp;|&nbsp; 👨‍💻 **Org:** [github.com/CyberGems](https://github.com/CyberGems) &nbsp;|&nbsp; 📦 **Profile repo:** [CyberGems/CyberGems](https://github.com/CyberGems/CyberGems)

---

### 🖥️ What the site does

| Area | Route | Description |
|---|---|---|
| **Landing** | `/` (EN) · `/es/` (ES) | Planet showcase, searchable suite grid with task filters, principles and download links |
| **App pages** | `/apps/[slug]` · `/es/apps/[slug]` | Six leading highlights, expandable features and use cases, conceptual explainers or optional screenshots, download and documentation links |
| **Changelog** | `/changelog` · `/es/changelog` | Latest releases aggregated from GitHub Releases across the suite |
| **Blog** | `/blog` · `/es/blog` | Bilingual practical guides with article schema, reading time, related guides and CyberPaste calls to action |
| **Docs** | `/docs` · `/docs/[app]` · `/es/docs/...` | Wiki guides synced at build time, with a collapsible mobile menu, desktop sidebar and article-language labels |

The homepage features a cropped circular planet with atmospheric glow, app labels and cyan/violet light sweeps along its rim. A rotating track and counter-rotating icons share the planet's center, with a fixed gap from its responsive radius. Angles are calculated from the published app count, keeping icons upright and evenly spaced without CSS motion paths. Reduced-motion preferences show a static arrangement.

The hero's neutral starfield uses three SVG layers with gentle twinkling, pointer parallax and brighter stars near the cursor. It stays static without JavaScript or with reduced motion enabled, ignores touch gestures and pauses outside the viewport or in a hidden tab. The sky adds no image downloads or dependencies.

All pages are static, SEO-friendly and served from a custom domain. The website uses aggregate Umami analytics and respects Do Not Track and Global Privacy Control signals; see the [privacy page](https://cybergems.org/privacy/).

---

### 🛠️ Tech Stack

<div align="center">

![Astro](https://img.shields.io/badge/Astro-5.12-BC52EE?style=for-the-badge&logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Marked](https://img.shields.io/badge/Marked-Markdown-black?style=for-the-badge)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-181717?style=for-the-badge&logo=github&logoColor=white)

</div>

* **Framework:** [Astro 5](https://astro.build) with file-based routing
* **Styling:** [Tailwind CSS v4](https://tailwindcss.com) via `@tailwindcss/vite`, with prefixed daisyUI 5 controls and the custom CyberGems dark theme
* **Language:** TypeScript (`astro.config.mjs`, `src/data/*`, `src/components/*`)
* **Markdown:** [`marked`](https://github.com/markedjs/marked) for wiki rendering and Astro content collections for blog articles
* **Hosting:** GitHub Pages (custom domain `cybergems.org`), also compatible with Cloudflare Pages

---

### 📁 Project Structure

```
.
├── public/
│   ├── favicon.svg
│   ├── icons/apps/<slug>.png # canonical app icons synchronized at build time
│   ├── screenshots/<slug>/   # optional per-app screenshots (served as-is)
│   └── wikis/<slug>/         # wiki assets copied at build time
├── wikis/<slug>/             # cloned wiki repos (gitignored, generated)
├── scripts/sync-app-icons.mjs # fetches official icons from every app repo
├── scripts/fetch-wikis.mjs   # clones every <App>.wiki.git before dev/build
├── src/
│   ├── components/Landing.astro
│   ├── data/
│   │   ├── apps/             # one JSON per app — editable in the CMS (/admin)
│   │   ├── apps.ts           # types + loader for the JSON files
│   │   ├── ui.json           # shared UI strings (EN/ES) — editable in the CMS
│   ├── content/blog/         # bilingual Markdown articles (EN/ES)
│   ├── admin/                # public/admin — Sveltia CMS panel
│   └── pages/
│       ├── index.astro       # → /
│       ├── es/index.astro    # → /es/
│       ├── apps/[slug].astro # → /apps/* + /es/apps/*
│       ├── changelog.astro   # → /changelog + /es/changelog
│       ├── blog/             # → /blog + /es/blog article routes
│       └── docs/             # → /docs + /docs/[app]
├── astro.config.mjs          # site: https://cybergems.org
└── .github/workflows/deploy.yml
```

---

### 🧩 Content Model

* **`src/data/apps/`** — one JSON file per app (`published`, `slug`, `name`, `emoji`, `accent`, `stack`, `license`, bilingual `tagline`/`description`/`features`, `repo`, `wiki`, optional `winget`, `screenshot`). Screenshots are optional: set `screenshot` to a file inside `/public/screenshots/<slug>/` (or an absolute `/screenshots/...` path, as written by the CMS) or leave it `null` to render its conceptual explainer, when configured, or the gradient placeholder.
* **Publication:** every public app must explicitly set `published: true`. Missing or false means draft. The CMS defaults new entries to false. Draft source files remain available for editing, while app pages, documentation, navigation, releases, social images, generated wiki assets, app icons and `suite.json` exclude them. `npm run build` audits the complete output for draft references before deployment.
* **`src/data/catalog.ts`** defines the task labels and discovery groups for the published apps. Update this presentation mapping when adding an app.
* **`src/data/ui.json`** — shared UI strings for nav, hero, sections and footer (`en` / `es`), editable in the CMS.
* **`src/content/blog/`** — one Markdown file per article and locale, with title, description, category, dates, reading time, keywords, featured image and localized alt text. The build verifies bilingual structure, image files, internal links, schema, canonicals, `hreflang`, calls to action and sitemap coverage.
* **`src/pages/`** — `/` (English) and `/es/` (Spanish), plus `/apps/[slug]` per-app pages in both languages, plus `blog`, `changelog` and `docs`.
* **`public/screenshots/`** contains optional static screenshots. A configured conceptual explainer is used until a real screenshot is supplied.
* **Screenshots:** EN/ES pairs live in `public/screenshots/<slug>/` and keep the same scale, size and layout across both languages.
* **`wikis/` + `public/wikis/`** — generated; do not edit by hand (see below).

To update an app: edit its JSON in `src/data/apps/` or use the visual CMS at `/admin` — the landing, app pages, changelog and docs pick it up automatically.

---

### 🎛️ Visual editing (Sveltia CMS)

A content manager is available at **`/admin`** (`https://cybergems.org/admin`):

* Edits the `src/data/apps/*.json` files and uploads screenshots to `public/screenshots/`
* Also editable: `❓ FAQs` (`src/data/faqs.json`), `⚙️ Settings` (donation links + crypto in `src/data/site.json`), `🌐 UI Strings` (nav, hero, footer texts in `src/data/ui.json`) and `📄 Pages` (About, Privacy, Download copy in `src/data/pages.json`)
* Every save is a commit to `main` → the deploy workflow rebuilds the site automatically
* Login: **Sign In with Token** — paste a fine-grained PAT ([create one here](https://github.com/settings/tokens?type=beta)) with access to this repo and `Contents: Read and write`. No OAuth App, no auth server. Only accounts with write access to the repo can log in.
* Local dev: Sveltia CMS has a built-in local workflow — no proxy server needed

---

### ⚡ Commands

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Install dependencies                          |
| `npm run dev`     | Start local dev server at `localhost:4321`    |
| `npm run build`   | Build the production site to `./dist/`        |
| `npm run preview` | Preview the production build locally          |
| `npm run sync-icons` | Refresh app icons without a full build     |

> `predev` and `prebuild` synchronize app icons and wikis automatically. No manual copy step is needed.

---

### 🎨 App Icon Sync

Every app page and generated README banner reads the same file at `public/icons/apps/<slug>.png`. Before local development and production builds, `scripts/sync-app-icons.mjs` refreshes those files from the official PNG tracked in each app repository.

Local builds prefer sibling repositories under `C:\CyberGems`. CI downloads the canonical files directly from GitHub. Every candidate must be a valid square PNG of at least 128×128 pixels; failed or corrupt downloads leave the existing fallback untouched. The hourly Pages workflow means an icon pushed to an app repository reaches both its web hero and README banner without another README or website commit.

| App | Canonical icon |
|---|---|
| CyberClock | `master: src/assets/images/icon.png` |
| CyberFeeds | `main: resources/icon.png` |
| CyberGo | `main: public/icon.png` |
| CyberLauncher | `main: public/icon.png` |
| CyberManager | `main: src/CyberManager.UI/Assets/CyberManager.png` |
| CyberNotes | `main: public/icon.png` |
| CyberPaste | `main: src-tauri/icons/icon.png` |
| CyberSnap | `main: src/CyberSnap/Assets/CyberSnap_square.png` |
| CyberTray | `main: public/icon.png` |
| CyberViewer | `main: assets/icon.png` |
| CyberWall | `master: src/CyberWall.UI/Assets/CyberWall.png` |

---

### 📚 Documentation Sync

Wikis live as separate git repos (`https://github.com/CyberGems/<slug>.wiki.git`). On every `dev` and `build`:

1. `scripts/fetch-wikis.mjs` reads published slugs from `src/data/apps/*.json` and removes generated copies of draft wikis without changing sibling source repositories
2. Uses the sibling `<App>.wiki` repository when it exists locally (for example `../CyberViewer.wiki`); in CI, shallow-clones the wiki from GitHub into `wikis/<slug>/`
3. Copies non-markdown assets into `public/wikis/<slug>/` so images referenced in markdown are served as static files
4. Astro renders the markdown via `marked` into `/docs` routes through the shared `DocsPage.astro` and `DocsNav.astro` components
5. Spanish routes prefer matching `*-es.md` articles when available. Otherwise, the guide displays an English-language notice. Existing wiki URLs remain available; translations share one navigation entry

To refresh wikis locally without a full build: `node scripts/fetch-wikis.mjs`.

---

### 🚀 Deploy

* **Output:** static site in `dist/` (`astro build`)
* **CI:** `.github/workflows/deploy.yml`: `withastro/action@v3` on push to `main`, plus an hourly scheduled build that refreshes app icons, releases and wikis, plus `workflow_dispatch`
* **Hosting:** GitHub Pages with custom domain `cybergems.org` (also ready for Cloudflare Pages). No server, no runtime — just static assets.

---

### 📄 License

The CyberGems website is distributed under the terms of the GNU General Public License v3.0 only (GPL-3.0-only). See [`LICENSE`](LICENSE) for the full license text.

Copyright (C) 2026 CyberGems

---

### 🤝 Contributing & Support

All CyberGems apps use **GPL-3.0-only** — free forever. Contributions, bug reports and stars are welcome!

* ⭐ Star this repo or any app you like — it helps a lot
* 🐛 Open an issue if you find a bug
* 🔀 PRs are welcome — keep changes focused and bilingual strings in sync (`src/data/apps/` + `src/data/ui.json`)

<div align="center">

**[🌐 cybergems.org](https://cybergems.org) • [📦 All Repositories](https://github.com/CyberGems?tab=repositories) • [💎 Profile Repo](https://github.com/CyberGems/CyberGems)**

*Free • No Ads • No Tracking • Open Source*

</div>
