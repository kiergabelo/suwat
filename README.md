# Suwat — Markdown Editor

A markdown editor with live preview, file import (6 formats), syntax
highlighting, mirrored scrolling, and export. Writes to your browser's
localStorage — no account, no server, no tracking.

**Cebuano:** *suwat* = to write.

## Features

### Editor
- **Live preview** — type on the left, see rendered HTML on the right
- **Mirrored scrolling** — scroll either pane, the other follows proportionally
- **View modes** — split, editor-only, or preview-only (works on desktop + mobile)
- **Auto-save** — content persists in localStorage between sessions
- **Cursor position** — status bar shows Ln/Col based on cursor, not just total lines
- **Word/char count** — live in the status bar
- **Tab key** — inserts 2 spaces instead of focus change

### File Import (6 formats → Markdown)
Click "Import" to load a file. Supported formats:
| Format | Method | Bundled? |
|---|---|---|
| `.md` / `.markdown` | Direct text import | Built-in |
| `.txt` | Plain text with auto-paragraph spacing | Built-in |
| `.html` / `.htm` | HTML → Markdown via [turndown](https://github.com/mixmark-io/turndown) | Lazy-loaded (4 KB) |
| `.docx` | Word → HTML via [mammoth](https://github.com/mwilliamson/mammoth.js) → turndown → Markdown | Lazy-loaded (126 KB) |
| `.pdf` | Text extraction via [pdfjs-dist](https://github.com/mozilla/pdf.js) → Markdown | Lazy-loaded (140 KB) |
| `.rtf` | Strip RTF control words, keep plain text | Built-in |

All converters are **dynamically imported** — the main bundle stays at 53 KB
gzipped. Heavy converters only load when you import that specific file type.

### Export
- **`.md`** — download as Markdown file
- **`.html`** — download as standalone HTML with inline CSS styling
- **Copy** — one-click copy markdown to clipboard

### Syntax Highlighting
15 languages registered with highlight.js:
TypeScript, JavaScript, Python, CSS, HTML/XML, JSON, Bash/Shell, SQL, Go,
Rust, Java, YAML, Markdown

### Markdown Cheatsheet
Click "? Guide" in the toolbar to open a modal showing all markdown formatting
syntax + rendered result side-by-side. Sections:
- Headings (h1–h6)
- Text Styles (bold, italic, bold+italic, strikethrough, highlight, inline code, escaping)
- Links & Images (inline, image, auto-link, reference)
- Lists (unordered, ordered, nested, task checkboxes)
- Blocks (blockquote, code blocks, horizontal rules)
- Tables (basic, column-aligned)
- Other (escaping, tab indent)

### Other
- **Table of contents** — auto-generated from headings, click to jump
- **Mobile-friendly** — tab switching between editor and preview on phones
- **Keyboard shortcuts** — `Ctrl/Cmd+S` to download, `Tab` for indent
- **Sanitized** — DOMPurify strips XSS from rendered HTML
- **SVG favicon** — custom "S" lettermark

## Stack

TypeScript 5 (strict) · Vite 6 · marked · DOMPurify · highlight.js ·
turndown · mammoth · pdfjs-dist

## Quick start

```bash
npm install
npm run dev        # http://localhost:5190
npm run build      # production build -> dist/
npm run preview    # serve production build
```

## Build output

| Chunk | Size (gzipped) | Loads when? |
|---|---|---|
| Main bundle | 53 KB | On page load |
| turndown | 4 KB | On `.html` import |
| mammoth | 126 KB | On `.docx` import |
| pdfjs-dist | 140 KB | On `.pdf` import |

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

## Toolbar layout (left to right)

```
[Split view ▼] [Import] [TOC] [Copy] [? Guide] [.md] [Export HTML]
```

## License

MIT. Built by Kier Abelo.
