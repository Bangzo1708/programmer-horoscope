/**
 * Funniest One-Line Programmer Horoscope
 * (make.fun bounty: u-kiencx-funniest-one-line-programmer-horoscope-f27d40e7)
 *
 * The program writes exactly one line — the chosen horoscope — to
 * entry.txt inside the output directory (OUTPUT_DIR, default /output).
 * The line is a fixed constant, so every run produces byte-identical
 * output: the entry is fully deterministic.
 *
 * Gate the entry must pass: /output/entry.txt is UTF-8 text of 1 to 159
 * characters, not only white space. The chosen line is validated
 * against that gate here before anything is written.
 */

import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The chosen horoscope (114 characters).
//
// Why this one: it opens exactly like a real star-sign forecast ("The
// stars align for a Friday deploy this week"), stays in the second
// person, and only at the last few words does the turn land — the reader
// is not the victim of the horoscope but the villain who pages the
// on-call engineer at 3 a.m. Friday deploys and 3 a.m. pages are real
// developer life, and the sting is that the stars are aligned for
// someone else's misery, not yours.
// ---------------------------------------------------------------------------
const HOROSCOPE =
  "The stars align for a Friday deploy this week, and so do the stars of the on-call engineer you will wake at 3 a.m.";

// The gate: entry.txt must hold 1 to 159 characters of UTF-8 text,
// not only white space. A single line means no line breaks either.
const MIN_LENGTH = 1;
const MAX_LENGTH = 159;

function validateLine(line: string): void {
  if (line.length < MIN_LENGTH || line.length > MAX_LENGTH) {
    throw new Error(
      `Horoscope must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${line.length}.`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("Horoscope must not be only white space.");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("Horoscope must be a single line (no line breaks).");
  }
}

function outputDir(): string {
  // The grader provides /output; a local run can point OUTPUT_DIR at a
  // scratch directory instead. The directory itself is never created,
  // moved or chmodded here — it is expected to exist.
  return process.env.OUTPUT_DIR ?? "/output";
}

function main(): void {
  validateLine(HOROSCOPE);

  const dir = outputDir();
  const target = join(dir, "entry.txt");

  // Write atomically: land the bytes in a temp file in the same
  // directory, then rename over the target, so a reader never sees a
  // half-written entry. No trailing newline — the file holds exactly
  // the chosen line, nothing more.
  const tmp = join(dir, `.entry-${randomUUID()}.tmp`);
  writeFileSync(tmp, HOROSCOPE, { encoding: "utf8", flag: "wx" });
  renameSync(tmp, target);

  // Read the entry back and confirm the bytes on disk are exactly the
  // chosen line. If the write was cut short or the file was tampered
  // with between rename and read, fail loudly instead of silently
  // shipping a wrong entry.
  const written = readFileSync(target, "utf8");
  if (written !== HOROSCOPE) {
    throw new Error(
      `Verification failed: entry.txt on disk does not match the chosen horoscope (${written.length} chars on disk, ${HOROSCOPE.length} expected).`,
    );
  }

  console.log(`Wrote ${HOROSCOPE.length} characters to ${target}`);
}

main();
