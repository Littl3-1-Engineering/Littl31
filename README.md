# Littl3.1

[![Deploy](https://github.com/Littl3-1-Engineering/Littl31/actions/workflows/deploy.yml/badge.svg)](https://github.com/Littl3-1-Engineering/Littl31/actions/workflows/deploy.yml)
[![Get it on Google Play](https://img.shields.io/badge/Google_Play-Alfr3d_Deck-3DDC84?logo=googleplay&logoColor=white)](https://play.google.com/store/apps/details?id=com.alfr3d.launcher)

Littl3.1 Engineering's product/marketing site — a static Pug/Stylus build deployed to GitHub Pages. Showcases [ALFR3D](https://github.com/Littl3-1-Engineering/alfr3d) (self-hosted home automation) and [Alfr3d Deck](https://github.com/Littl3-1-Engineering/alfr3d_deck) (its companion Android launcher) as the flagship product, plus a "Lab" page of one-off hardware/LED builds.

Live at **[www.littl31.com](https://www.littl31.com/)**.

## Stack

- [Pug](https://pugjs.org) templates, content driven by a single `src/content.yml` (compiled to JSON at build time)
- [Stylus](https://stylus-lang.com) + [Tailwind CSS v2](https://v2.tailwindcss.com) for styling
- [Locomotive Scroll](https://github.com/locomotivemtl/locomotive-scroll) for smooth/parallax scrolling, [Snap.svg](http://snapsvg.io) for the logo animation
- Vanilla JS (Browserify + Babel) — no framework
- Deployed via [`gh-pages`](https://github.com/tschaub/gh-pages) to the `live` branch (custom domain `www.littl31.com`)

## Features

### Pages

- **Home** (`index.pug`) — pitch, highlights (self-hosted, no ads ever, free core forever), and an about/CTA into the Lab.
- **ALFR3D** (`alfr3d.pug`) — the flagship product page: Alfr3d Kit, Alfr3d Deck, ALFR3D Core and Alfr3d Uplink, with pricing tiers and an info popover per tier.
- **Concierge** (`concierge.pug`) — the hands-on install offer and the waitlist form, stored by `functions/api/waitlist.js`.
- **Honesty** (`honesty.pug`) — what was investigated and stopped, rejected, only partly shipped or not built yet, and the rules the product follows.
- **Timeline** (`timeline.pug`) — history, current features, upcoming work, roadmap and cancelled items, from `src/assets/data/timeline.json`.
- **Privacy** and **Terms** (`privacy.pug`, `terms.pug`).
- **Lab** (`lab.pug`) — R&D/workbench write-ups for one-off hardware builds (LED strips, goggles, tent lighting, an interactive whiteboard).

## Build & Run

Requires Node 26 (the current LTS, pinned in `.nvmrc`, which CI reads) and npm 11 or newer.

```bash
npm ci

npm run dev          # server + watch: rebuilds on change, serves dist/ at :8080
npm run build:dev     # one-off dev build (unminified, unhashed assets)
npm run build:prod    # production build (minified CSS/JS, content-hashed filenames)
```

Editing `src/content.yml` covers most copy/pricing changes without touching a template. Adding a Tailwind variant class in a `.pug` file must go through a `class='...'` attribute string, not dot-chained syntax (`.hover:text-yellow-500` breaks Pug's parser, which reads `hover:` as filter syntax).

## Deployment

Pushing to `main` triggers [`Deploy`](.github/workflows/deploy.yml): installs deps, runs `npm run build:prod`, and publishes `dist/` to the `live` branch via `gh-pages`, which GitHub Pages serves at the custom domain `www.littl31.com`. `npm run release` does the same thing locally if needed.

## License

No LICENSE file is currently checked in — `package.json` lists `MIT` but that line has not been deliberately confirmed as the project's actual license. Treat this as unlicensed (all rights reserved) until that's resolved.
