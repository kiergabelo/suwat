// Groups that hold metadata or binary data instead of document text.
const SKIP = new Set([
  "fonttbl", "colortbl", "stylesheet", "listtable", "listoverridetable",
  "rsidtbl", "generator", "info", "pict", "object", "themedata", "header",
  "footer", "footnote", "fldinst", "xmlnstbl", "latentstyles", "datastore",
]);

const TEXT: Record<string, string> = {
  par: "\n\n", sect: "\n\n", page: "\n\n", line: "\n", row: "\n",
  tab: "\t", cell: "\t", emdash: "—", endash: "–", bullet: "•",
  lquote: "‘", rquote: "’", ldblquote: "“", rdblquote: "”",
};

const TOKEN = /\\([a-z]+)(-?\d+)? ?|\\'([0-9a-f]{2})|\\([^a-z])|([{}])|([^\\{}\r\n]+)|[\r\n]+/gi;
const cp1252 = new TextDecoder("windows-1252");

/** Extracts plain text from RTF. Formatting, tables and images are dropped. */
export function rtfToText(rtf: string): string {
  const stack: { skip: boolean; uc: number }[] = [];
  let state = { skip: false, uc: 1 };
  let fallback = 0; // characters to drop after \uN, for readers without Unicode
  let out = "";

  const emit = (text: string) => {
    const dropped = Math.min(fallback, text.length);
    fallback -= dropped;
    if (!state.skip) out += text.slice(dropped);
  };

  for (const [, word, arg, hex, symbol, brace, text] of rtf.matchAll(TOKEN)) {
    if (brace === "{") {
      stack.push({ ...state });
      fallback = 0;
    } else if (brace === "}") {
      state = stack.pop() ?? state;
      fallback = 0;
    } else if (word) {
      if (SKIP.has(word)) state.skip = true;
      else if (word === "uc") state.uc = Number(arg ?? 1);
      else if (word === "u" && arg) {
        fallback = 0;
        emit(String.fromCharCode(Number(arg) & 0xffff));
        fallback = state.uc;
      } else if (Object.hasOwn(TEXT, word)) emit(TEXT[word] ?? "");
    } else if (hex) {
      emit(cp1252.decode(Uint8Array.of(parseInt(hex, 16))));
    } else if (symbol) {
      if (symbol === "*") state.skip = true;
      else if (symbol === "~") emit("\u00a0");
      else if (symbol === "\n" || symbol === "\r") emit("\n\n");
      else if ("\\{}".includes(symbol)) emit(symbol);
    } else if (text) {
      emit(text);
    }
  }

  return out.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
