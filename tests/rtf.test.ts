import assert from "node:assert/strict";
import { test } from "node:test";
import { rtfToText } from "../src/rtf.ts";

test("drops the header, font table and formatting", () => {
  const rtf = String.raw`{\rtf1\ansi{\fonttbl{\f0 Times New Roman;}}{\*\generator X;}\f0\fs24 Hello \b bold\b0  text.\par Second.\par}`;
  assert.equal(rtfToText(rtf), "Hello bold text.\n\nSecond.");
});

test("decodes escaped characters", () => {
  assert.equal(rtfToText(String.raw`{\rtf1 Pi\'f1a \{a\} \\ \ldblquote hi\rdblquote}`), "Piña {a} \\ “hi”");
});

test("uses the Unicode character, not its fallback", () => {
  assert.equal(rtfToText(String.raw`{\rtf1 \u8369?100 {\uc2\u8369\'50\'50}5}`), "₱100 ₱5");
});

test("ignores line breaks in the source file", () => {
  assert.equal(rtfToText("{\\rtf1 one \r\ntwo\\line three}"), "one two\nthree");
});
