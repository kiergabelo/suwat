import { marked } from "marked";
import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import css from "highlight.js/lib/languages/css";
import xml from "highlight.js/lib/languages/xml";
import json from "highlight.js/lib/languages/json";
import bash from "highlight.js/lib/languages/bash";
import sql from "highlight.js/lib/languages/sql";
import go from "highlight.js/lib/languages/go";
import rust from "highlight.js/lib/languages/rust";
import java from "highlight.js/lib/languages/java";
import yaml from "highlight.js/lib/languages/yaml";
import markdown from "highlight.js/lib/languages/markdown";
import { saveViewMode, loadViewMode } from "../main";

// Register only common languages — keeps the bundle under 100KB gzipped.
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("python", python);
hljs.registerLanguage("css", css);
hljs.registerLanguage("html", xml);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("json", json);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("shell", bash);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("go", go);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("java", java);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("markdown", markdown);

// Configure marked.
marked.setOptions({
  breaks: true,
  gfm: true,
});

interface EditorConfig {
  initialContent: string;
  onContentChange: (content: string) => void;
}

type ViewMode = "split" | "editor" | "preview";

export class Editor {
  private container: HTMLElement;
  private config: EditorConfig;
  private content: string;
  private mode: ViewMode;
  private toastTimer: number | null = null;
  private elements: {
    textarea?: HTMLTextAreaElement;
    preview?: HTMLDivElement;
    tocList?: HTMLUListElement;
    wordCount?: HTMLSpanElement;
    charCount?: HTMLSpanElement;
    saveStatus?: HTMLSpanElement;
    tocPanel?: HTMLDivElement;
    editorPane?: HTMLDivElement;
    previewPane?: HTMLDivElement;
    mobileTabEditor?: HTMLButtonElement;
    mobileTabPreview?: HTMLButtonElement;
  } = {};

  constructor(container: HTMLElement, config: EditorConfig) {
    this.container = container;
    this.config = config;
    this.content = config.initialContent;
    const saved = loadViewMode();
    this.mode = (saved as ViewMode) || "split";
  }

  render() {
    this.container.innerHTML = `
      <div class="app fade-in">
        <header>
          <div class="logo">
            <svg width="24" height="24" viewBox="0 0 100 100">
              <rect width="100" height="100" rx="22" fill="var(--card)" stroke="var(--line)"/>
              <path d="M 70 35 Q 70 20 50 20 Q 30 20 30 38 Q 30 52 50 55 Q 72 58 72 72 Q 72 82 52 82 Q 30 82 28 68"
                fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Suwat</span>
            <span class="subtitle">markdown editor</span>
          </div>
          <div class="toolbar">
            <select class="toolbar-select" id="view-select">
              <option value="split">Split view</option>
              <option value="editor">Editor only</option>
              <option value="preview">Preview only</option>
            </select>
            <button id="btn-toc" title="Table of contents">TOC</button>
            <button id="btn-copy" title="Copy markdown">Copy</button>
            <button id="btn-export-md" title="Download .md">.md</button>
            <button id="btn-export-html" title="Download .html" class="primary">Export HTML</button>
            <button id="btn-cheatsheet" title="Markdown formatting guide">? Guide</button>
          </div>
        </header>

        <div class="mobile-tabs">
          <button class="mobile-tab active" data-tab="editor">Editor</button>
          <button class="mobile-tab" data-tab="preview">Preview</button>
        </div>

        <div class="editor-body">
          <div class="pane editor-pane active-mobile">
            <div class="pane-header">
              <span>Markdown</span>
            </div>
            <div class="pane-content">
              <textarea class="textarea" id="editor" spellcheck="false" placeholder="Type markdown here..."></textarea>
            </div>
          </div>

          <div class="divider" id="divider"></div>

          <div class="pane preview-pane">
            <div class="pane-header">
              <span>Preview</span>
            </div>
            <div class="pane-content">
              <div class="preview-content" id="preview"></div>
            </div>
          </div>
        </div>

        <div class="status-bar">
          <div>
            <span id="word-count">0 words</span>
            <span id="char-count">0 chars</span>
            <span>Ln <span id="ln-count">1</span>, Col <span id="col-count">1</span></span>
          </div>
          <div>
            <span><kbd>Ctrl+S</kbd> export</span>
          </div>
        </div>

        <div class="toc" id="toc">
          <div class="toc-title">Contents</div>
          <ul id="toc-list"></ul>
        </div>

        <div class="cheatsheet-overlay" id="cheatsheet-overlay">
          <div class="cheatsheet-modal">
            <div class="cheatsheet-header">
              <span>Markdown Guide</span>
              <button id="btn-cheatsheet-close" title="Close">&times;</button>
            </div>
            <div class="cheatsheet-body">
<div class="cs-row"><div class="cs-syntax"><code># Heading 1</code></div><div class="cs-result"><h1>Heading 1</h1></div></div>
<div class="cs-row"><div class="cs-syntax"><code>## Heading 2</code></div><div class="cs-result"><h2>Heading 2</h2></div></div>
<div class="cs-row"><div class="cs-syntax"><code>### Heading 3</code></div><div class="cs-result"><h3>Heading 3</h3></div></div>
<div class="cs-row"><div class="cs-syntax"><code>**bold**</code></div><div class="cs-result"><strong>bold</strong></div></div>
<div class="cs-row"><div class="cs-syntax"><code>*italic*</code></div><div class="cs-result"><em>italic</em></div></div>
<div class="cs-row"><div class="cs-syntax"><code>~~strikethrough~~</code></div><div class="cs-result"><del>strikethrough</del></div></div>
<div class="cs-row"><div class="cs-syntax"><code>[link](https://...)</code></div><div class="cs-result"><a href="#">link</a></div></div>
<div class="cs-row"><div class="cs-syntax"><code>![alt](image.jpg)</code></div><div class="cs-result">image</div></div>
<div class="cs-row"><div class="cs-syntax"><code>- item</code></div><div class="cs-result">- item</div></div>
<div class="cs-row"><div class="cs-syntax"><code>1. item</code></div><div class="cs-result">1. item</div></div>
<div class="cs-row"><div class="cs-syntax"><code>&gt; quote</code></div><div class="cs-result"><blockquote>quote</blockquote></div></div>
<div class="cs-row"><div class="cs-syntax"><code>\`inline code\`</code></div><div class="cs-result"><code>inline code</code></div></div>
<div class="cs-row cs-multiline"><div class="cs-syntax"><code>~~~js / code block / ~~~</code></div><div class="cs-result">code block</div></div>
<div class="cs-row"><div class="cs-syntax"><code>--- (horizontal rule)</code></div><div class="cs-result"><hr></div></div>
<div class="cs-row cs-multiline"><div class="cs-syntax"><code>| A | B | / |---|---| / | 1 | 2 |</code></div><div class="cs-result">table</div></div>
<div class="cs-row"><div class="cs-syntax"><code>- [ ] task</code></div><div class="cs-result"><input type="checkbox" disabled> task</div></div>
            </div>
          </div>
        </div>

        <div class="toast" id="toast"></div>
      </div>
    `;

    this.cacheElements();
    this.bindEvents();
    this.updatePreview();
    this.updateStats();
    this.updateCursorPosition();
    this.applyViewMode();
  }

  private cacheElements() {
    const $ = (id: string) => document.getElementById(id);
    this.elements.textarea = $("editor") as HTMLTextAreaElement;
    this.elements.preview = $("preview") as HTMLDivElement;
    this.elements.tocList = $("toc-list") as HTMLUListElement;
    this.elements.wordCount = $("word-count") as HTMLSpanElement;
    this.elements.charCount = $("char-count") as HTMLSpanElement;
    this.elements.saveStatus = document.querySelector(".status-bar") as HTMLElement;
    this.elements.tocPanel = $("toc") as HTMLDivElement;
    this.elements.editorPane = document.querySelector(".editor-pane") as HTMLDivElement;
    this.elements.previewPane = document.querySelector(".preview-pane") as HTMLDivElement;
    this.elements.mobileTabEditor = document.querySelector('.mobile-tab[data-tab="editor"]') as HTMLButtonElement;
    this.elements.mobileTabPreview = document.querySelector('.mobile-tab[data-tab="preview"]') as HTMLButtonElement;
  }

  private bindEvents() {
    const ta = this.elements.textarea!;
    ta.value = this.content;

    // Live preview on input.
    ta.addEventListener("input", () => {
      this.content = ta.value;
      this.config.onContentChange(this.content);
      this.updatePreview();
      this.updateStats();
      this.updateCursorPosition();
    });

    // Track cursor position for the status bar.
    ta.addEventListener("keyup", () => this.updateCursorPosition());
    ta.addEventListener("click", () => this.updateCursorPosition());
    ta.addEventListener("select", () => this.updateCursorPosition());

    // Tab key inserts spaces.
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        ta.value = ta.value.substring(0, start) + "  " + ta.value.substring(end);
        ta.selectionStart = ta.selectionEnd = start + 2;
        this.content = ta.value;
        this.config.onContentChange(this.content);
        this.updatePreview();
        this.updateStats();
      }
      // Ctrl/Cmd+S → export markdown.
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        this.exportMarkdown();
      }
    });

    // View mode select.
    const select = document.getElementById("view-select") as HTMLSelectElement;
    select.value = this.mode;
    select.addEventListener("change", () => {
      this.mode = select.value as ViewMode;
      saveViewMode(this.mode);
      this.applyViewMode();
    });

    // Mobile tabs.
    this.elements.mobileTabEditor?.addEventListener("click", () => this.switchMobileTab("editor"));
    this.elements.mobileTabPreview?.addEventListener("click", () => this.switchMobileTab("preview"));

    // TOC toggle.
    document.getElementById("btn-toc")?.addEventListener("click", () => {
      this.elements.tocPanel?.classList.toggle("open");
      this.updateTOC();
    });

    // Copy.
    document.getElementById("btn-copy")?.addEventListener("click", () => {
      navigator.clipboard.writeText(this.content).then(() => {
        this.showToast("Copied to clipboard");
      }).catch(() => {
        this.showToast("Copy failed");
      });
    });

    // Export buttons.
    document.getElementById("btn-export-md")?.addEventListener("click", () => this.exportMarkdown());
    document.getElementById("btn-export-html")?.addEventListener("click", () => this.exportHTML());

    // Cheatsheet modal.
    document.getElementById("btn-cheatsheet")?.addEventListener("click", () => {
      document.getElementById("cheatsheet-overlay")?.classList.add("open");
    });
    document.getElementById("btn-cheatsheet-close")?.addEventListener("click", () => {
      document.getElementById("cheatsheet-overlay")?.classList.remove("open");
    });
    document.getElementById("cheatsheet-overlay")?.addEventListener("click", (e) => {
      if (e.target === e.currentTarget) {
        (e.currentTarget as HTMLElement).classList.remove("open");
      }
    });

    // Detect mobile on resize.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        this.elements.editorPane?.classList.add("active-mobile");
        this.elements.previewPane?.classList.add("active-mobile");
      } else {
        // On mobile, only show active tab.
        this.applyViewMode();
      }
    });
  }

  private updatePreview() {
    const raw = marked.parse(this.content) as string;
    const clean = DOMPurify.sanitize(raw, {
      ADD_ATTR: ["target", "rel"],
    });
    this.elements.preview!.innerHTML = clean;

    // Add target="_blank" to all links.
    this.elements.preview!.querySelectorAll("a").forEach((a) => {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });

    // Re-highlight any missed code blocks.
    this.elements.preview!.querySelectorAll("pre code").forEach((block) => {
      try { hljs.highlightElement(block as HTMLElement); } catch { /* noop */ }
    });
  }

  private updateStats() {
    const text = this.content;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    this.elements.wordCount!.textContent = `${words} words`;
    this.elements.charCount!.textContent = `${chars} chars`;
  }

  private updateCursorPosition() {
    const ta = this.elements.textarea;
    if (!ta) return;
    const pos = ta.selectionStart;
    const textUntilCursor = ta.value.substring(0, pos);
    const lines = textUntilCursor.split("\n");
    const ln = lines.length;
    const col = (lines[lines.length - 1]?.length ?? 0) + 1;
    const lnEl = document.getElementById("ln-count");
    if (lnEl) lnEl.textContent = String(ln);
    const colEl = document.getElementById("col-count");
    if (colEl) colEl.textContent = String(col);
  }

  private updateTOC() {
    const headings = this.elements.preview!.querySelectorAll("h1, h2, h3, h4");
    this.elements.tocList!.innerHTML = "";
    headings.forEach((h, i) => {
      const level = parseInt(h.tagName[1]!, 10);
      const text = h.textContent || "";
      const id = `heading-${i}`;
      h.id = id;
      const li = document.createElement("li");
      li.textContent = text;
      li.dataset["level"] = String(level);
      li.addEventListener("click", () => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      this.elements.tocList!.appendChild(li);
    });
  }

  private applyViewMode() {
    const { editorPane, previewPane } = this.elements;
    const divider = document.getElementById("divider");
    const isMobile = window.innerWidth <= 768;
    const showDivider = !isMobile && this.mode === "split";

    // On mobile, split mode defaults to editor tab.
    const effective = isMobile && this.mode === "split" ? "editor" : this.mode;

    if (effective === "editor") {
      editorPane!.style.display = "flex";
      previewPane!.style.display = "none";
    } else if (effective === "preview") {
      editorPane!.style.display = "none";
      previewPane!.style.display = "flex";
    } else {
      // Split (desktop only)
      editorPane!.style.display = "flex";
      previewPane!.style.display = "flex";
    }

    if (divider) divider.style.display = showDivider ? "block" : "none";

    const mobileTabs = document.querySelectorAll(".mobile-tab");
    mobileTabs.forEach((t) => t.classList.remove("active"));
    if (isMobile) {
      const sel = effective === "preview" ? '.mobile-tab[data-tab="preview"]' : '.mobile-tab[data-tab="editor"]';
      document.querySelector(sel)?.classList.add("active");
    }
  }

  private switchMobileTab(tab: "editor" | "preview") {
    const { editorPane, previewPane } = this.elements;
    if (tab === "editor") {
      editorPane!.style.display = "flex";
      previewPane!.style.display = "none";
    } else {
      editorPane!.style.display = "none";
      previewPane!.style.display = "flex";
    }
    // Update tab active states
    document.querySelectorAll(".mobile-tab").forEach((t) => t.classList.remove("active"));
    document.querySelector(`.mobile-tab[data-tab="${tab}"]`)?.classList.add("active");
  }

  private exportMarkdown() {
    const blob = new Blob([this.content], { type: "text/markdown" });
    this.download(blob, "document.md");
    this.showToast("Downloaded .md");
  }

  private exportHTML() {
    const raw = marked.parse(this.content) as string;
    const clean = DOMPurify.sanitize(raw);
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Document</title>
<style>
body { max-width: 720px; margin: 2rem auto; padding: 0 1rem; font-family: -apple-system, sans-serif; line-height: 1.7; color: #1a1a1a; }
pre { background: #f4f4f4; padding: 1rem; border-radius: 8px; overflow-x: auto; }
code { font-family: ui-monospace, monospace; font-size: 0.9em; background: #f4f4f4; padding: 0.1em 0.3em; border-radius: 3px; }
pre code { background: transparent; padding: 0; }
blockquote { border-left: 3px solid #4ade80; padding-left: 1em; color: #555; margin: 1em 0; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #ddd; padding: 0.5em 0.75em; }
th { background: #f4f4f4; }
img { max-width: 100%; }
</style>
</head>
<body>
${clean}
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html" });
    this.download(blob, "document.html");
    this.showToast("Downloaded .html");
  }

  private download(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  private showToast(message: string) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 2000);
  }
}
