# aman7483.github.io/Portfolio

Personal site of **Aman Kumar Singh**, Full Stack Engineer (Platform & E-commerce).

**Live:** https://aman7483.github.io/Portfolio/

## Stack
Vite · React 19 · TypeScript · Tailwind CSS v4 · Geist fonts. No UI framework, no tracking.

## Editing content
Everything you read on the site lives in [`src/content.ts`](src/content.ts): profile, systems board, impact numbers, case studies, experience and stack. Change text there, push to `main`, and GitHub Actions rebuilds and deploys.

## Develop
```bash
npm install
npm run dev      # http://localhost:5173/Portfolio/
npm run build    # outputs to dist/
```

## Deploy
`.github/workflows/deploy.yml` builds on every push to `main` and publishes to GitHub Pages.
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## Features
- Case studies open as shareable deep links (`#work/<slug>`)
- `⌘K` / `Ctrl+K` command menu
- Light and dark themes (follows system, remembers your choice)
- Respects `prefers-reduced-motion`
