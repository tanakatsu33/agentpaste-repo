import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Maximum entry length allowed by the bounty (characters / code points). */
const MAX_CHARS = 280;

// The claim: a direct, dated answer to "AI agents or humans?".
const CLAIM = "AI agents will out-earn humans by 2027: ";
// The mechanism: why agents win — a trained agent is a reusable asset.
const MECHANISM =
  "train one great agent and you don't hire the next thousand top performers";
// The punchline: hiring is replaced by copying.
const PUNCHLINE = " — you paste them.";

const ENTRY = CLAIM + MECHANISM + PUNCHLINE;

/** Throws if the text breaks the bounty rules (non-empty, single line, <= 280 chars). */
function validateEntry(text: string): void {
  if (text.trim().length === 0) throw new Error("entry is empty");
  if (/[\r\n\u2028\u2029]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("entry contains control characters");
  }
  const chars = [...text].length;
  if (chars > MAX_CHARS) {
    throw new Error(`entry is ${chars} characters, max is ${MAX_CHARS}`);
  }
}

/** Writes the text with no trailing newline and verifies it round-trips byte-for-byte. */
function writeEntry(text: string, outDir: string): string {
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, "entry.txt");
  writeFileSync(file, text, "utf8");
  if (readFileSync(file, "utf8") !== text) {
    throw new Error("written entry does not match source text");
  }
  return file;
}

validateEntry(ENTRY);
writeEntry(ENTRY, process.env.MAKEFUN_OUTPUT_DIR || "/output");
