// Fortune Cookie Wisdom for Developers — a single line, baked fresh.
//
// The joke this entry serves: every developer has written a
// "temporary" workaround under deadline pressure, fully intending to
// come back and do it properly next sprint. Nobody ever comes back.
// The workaround quietly survives rewrite after rewrite, outlasts
// the roadmap, and ends up with more tenure than anyone on the team.
// So the fortune promotes it: by the time you retire, that scruffy
// little hack is the senior engineer — and of course it shows up to
// your retirement party, because it will still be on call that night
// too, covering the rota like it has every night since you wrote it.
//
// Shape of the program:
//   1. assemble the fortune from its two halves,
//   2. check it against the gate's rules before touching the disk,
//   3. empty the output directory so no stale file can be graded,
//   4. write the one line to entry.txt as UTF-8.
//
// The output directory comes from MAKEFUN_OUTPUT_DIR (the grader
// points it at /output); /output is the fallback when it is unset.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- The cookie -----------------------------------------------------

// First half: the setup every developer recognises from their own
// history — a workaround written "just for now", earlier today.
const COOKIE_SETUP = "The temporary workaround you write today";

// Second half: the punchline the setup has been hiding. The hack is
// not deleted in some future cleanup; it gets promoted instead, and
// it is still around, senior and indispensable, when you leave.
const COOKIE_PUNCHLINE = "will attend your retirement party as a senior engineer.";

// The gate's ceiling for the whole line, punctuation included.
const CHARACTER_LIMIT = 120;

// The one file the grader reads out of the output directory.
const ENTRY_FILE = "entry.txt";

// Where fortunes go when the environment does not say otherwise.
const DEFAULT_OUTPUT_DIR = "/output";

/**
 * Join the setup and the punchline into the finished fortune.
 * Both halves are trimmed first so the join can never produce a
 * doubled space or a stray leading blank.
 */
function assembleCookie(): string {
  const halves = [COOKIE_SETUP, COOKIE_PUNCHLINE]
    .map((half) => half.trim())
    .filter((half) => half.length > 0);
  return halves.join(" ");
}

// --- The gate check -------------------------------------------------

/**
 * Refuse to write anything the gate would reject: the line must be
 * real text (not blank), a single line with no newline hiding in
 * it, and no longer than the 120-character limit.
 */
function checkCookie(fortune: string): void {
  if (fortune.trim().length === 0) {
    throw new Error("The cookie came out empty — nothing to serve.");
  }
  if (fortune.length > CHARACTER_LIMIT) {
    throw new Error(
      `Fortune runs ${fortune.length} characters; the limit is ${CHARACTER_LIMIT}.`,
    );
  }
  if (/[\r\n]/.test(fortune)) {
    throw new Error("A fortune cookie holds one line, not several.");
  }
  if (!fortune.endsWith(".")) {
    throw new Error("A fortune lands like a sentence: it ends with a full stop.");
  }
  if (fortune.includes("  ")) {
    throw new Error("Doubled spaces would show up in print; join cleanly.");
  }
}

// --- Serving ---------------------------------------------------------

/** Ask the environment where the fortune goes, falling back safely. */
function whereToServe(): string {
  const asked = process.env.MAKEFUN_OUTPUT_DIR;
  return asked !== undefined && asked.trim() !== "" ? asked : DEFAULT_OUTPUT_DIR;
}

/**
 * Clear whatever a previous run left in the output directory,
 * without removing the directory itself. The grader should only
 * ever see the entry.txt this run writes.
 */
function sweepCrumbs(outputDir: string): void {
  mkdirSync(outputDir, { recursive: true });
  for (const name of readdirSync(outputDir)) {
    rmSync(join(outputDir, name), { recursive: true, force: true });
  }
}

/** Write the checked fortune as the directory's only entry file. */
function serveCookie(outputDir: string, fortune: string): void {
  // No trailing newline: the gate counts characters, and the line
  // should be exactly the fortune and nothing beyond it.
  writeFileSync(join(outputDir, ENTRY_FILE), fortune, "utf8");
}

// --- Run --------------------------------------------------------------

const fortune = assembleCookie();
checkCookie(fortune);
const outputDir = whereToServe();
sweepCrumbs(outputDir);
serveCookie(outputDir, fortune);
