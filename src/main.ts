import "./style.css";

const STORAGE_KEY = "suwat:content";
const STORAGE_VIEW = "suwat:view";

const DEFAULT_CONTENT = `# Welcome to Suwat

A **markdown editor** with live preview, syntax highlighting, and export.

## Features

- **Live preview** — type on the left, see it on the right
- **Syntax highlighting** — code blocks with proper colors
- **Auto-save** — your work is saved to your browser automatically
- **Export** — download as HTML or Markdown
- **Mobile-friendly** — switch between editor and preview with tabs
- **Keyboard shortcuts** — \`Ctrl/Cmd + S\` to download

## Code blocks get highlighted

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet("Cebu"));
\`\`\`

## Tables work too

| City | Region | Population |
|------|--------|------------|
| Cebu | Central Visayas | ~1M |
| Manila | NCR | ~14M |
| Davao | Davao Region | ~1.8M |

## Try it

Start editing this text. Everything saves automatically.

> Tip: Try switching to mobile view by resizing your browser.
`;

import { Editor } from "./components/Editor";

// Retrieve saved content from localStorage or use default.
function loadContent(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ?? DEFAULT_CONTENT;
  } catch {
    return DEFAULT_CONTENT;
  }
}

const app = document.getElementById("root")!;
const editor = new Editor(app, {
  initialContent: loadContent(),
  onContentChange: (content: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, content);
    } catch {
      // localStorage might be full or disabled
    }
  },
});
editor.render();

// Save view mode on change
export function saveViewMode(mode: string) {
  try {
    localStorage.setItem(STORAGE_VIEW, mode);
  } catch {
    // noop
  }
}

export function loadViewMode(): string | null {
  try {
    return localStorage.getItem(STORAGE_VIEW);
  } catch {
    return null;
  }
}
