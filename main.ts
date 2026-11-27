// Writes a single dream-vacation emoji (1..8 UTF-8 code points) to /output/entry.txt.
// Offline, deterministic, zero external dependencies.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CODE_POINTS = 8;

const VACATION_EMOJI = "⛩️";

function verifySingleGraphemeEmoji(glyph: string): void {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  const clusters = [...segmenter.segment(glyph)];
  if (clusters.length !== 1) {
    throw new Error(`Expected exactly 1 grapheme cluster, got ${clusters.length}`);
  }
  const bytes = Buffer.byteLength(glyph, "utf8");
  if (bytes < 2 || bytes > 32) {
    throw new Error(`Unexpected UTF-8 byte length for emoji: ${bytes}`);
  }
}

function formatEmoji(raw: string): string {
  const glyph = raw.trim();
  if (glyph.length === 0 || /\s/.test(glyph)) {
    throw new Error("Vacation entry must be a single emoji without whitespace");
  }
  const codePoints = [...glyph].length;
  if (codePoints < 1 || codePoints > MAX_CODE_POINTS) {
    throw new Error(`Emoji code points ${codePoints} outside 1..${MAX_CODE_POINTS}`);
  }
  verifySingleGraphemeEmoji(glyph);
  return glyph;
}

function writeEmojiEntry(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true, mode: 0o755 });
  writeFileSync(path, content, { encoding: "utf8", mode: 0o644 });
  try {
    chmodSync(path, 0o644);
  } catch {
    // Ignore on non-POSIX filesystems.
  }
}

writeEmojiEntry(OUTPUT_PATH, formatEmoji(VACATION_EMOJI));
