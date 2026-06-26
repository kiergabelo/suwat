# Suwat — Markdown Editor

A markdown editor with live preview, syntax highlighting, and export. Writes
to your browser's localStorage — no account, no server, no tracking.

**Cebuano:** *suwat* = to write.

## Features

- **Live preview** — type on the left, see rendered HTML on the right
- **Syntax highlighting** — 15+ languages (TS, JS, Python, Go, Rust, etc.)
- **Auto-save** — content persists in localStorage between sessions
- **Export** — download as `.md` or standalone `.html` with styling
- **Table of contents** — auto-generated from headings, click to jump
- **Copy** — one-click copy markdown to clipboard
- **View modes** — split, editor-only, or preview-only (works on desktop + mobile)
- **Mobile-friendly** — tab switching between editor and preview on phones
- **Keyboard shortcut** — `Ctrl/Cmd+S` to download markdown
- **Sanitized** — DOMPurify strips XSS from rendered HTML
- **50 KB gzipped** — tiny, loads instantly

## Stack

TypeScript 5 (strict) · Vite 6 · marked · DOMPurify · highlight.js (15 languages)

## Quick start

```bash
npm install
npm run dev        # http://localhost:5190
npm run build      # production build -> dist/
npm run preview    # serve production build
```

## Deploy

Cloudflare Pages (static):
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Domain:** `suwat.kierabelo.com`

No server-side component — pure static. Works offline once loaded.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + S` | Download as `.md` |
| `Tab` | Insert 2 spaces |

## License

MIT. Built by Kier Abelo.
