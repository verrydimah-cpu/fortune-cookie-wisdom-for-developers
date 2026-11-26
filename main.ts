// Fortune Cookie Wisdom for Developers — one original fortune line.
//
// The program writes exactly one line to entry.txt inside the output
// directory named by the MAKEFUN_OUTPUT_DIR environment variable
// (the grader sets it to /output). The fortune is a single line of
// at most 120 characters, written for a software developer: it opens
// like a real fortune cookie, tells a truth every tired senior
// engineer knows about debugging other people's code, and then
// turns that truth with a small, quiet twist at the end.

import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The fortune itself, kept as named parts so its shape stays clear:
// the classic fortune-cookie opening first, then the accusation
// every developer makes while debugging, then the twist that the
// blame tool is about to deliver.
const FORTUNE_OPENING = "You will curse the careless stranger";
const FORTUNE_ACCUSATION = "who wrote this code, then check git blame";
const FORTUNE_TWIST = "and meet him: you, last March.";

// The gate allows 1 to 120 characters, never only whitespace.
const MAX_FORTUNE_LENGTH = 120;
const ENTRY_FILE_NAME = "entry.txt";
const FALLBACK_OUTPUT_DIR = "/output";

/** Join the fortune's parts into the single finished line. */
function buildFortune(): string {
  const parts = [FORTUNE_OPENING, FORTUNE_ACCUSATION, FORTUNE_TWIST];
  const line = parts
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(" ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}

/** Check the fortune against the gate before anything is written. */
function validateFortune(fortune: string): void {
  if (fortune.length === 0 || fortune.trim().length === 0) {
    throw new Error("Fortune must not be empty or only whitespace.");
  }
  if (fortune.length > MAX_FORTUNE_LENGTH) {
    throw new Error(
      `Fortune is ${fortune.length} characters; the limit is ${MAX_FORTUNE_LENGTH}.`,
    );
  }
  if (fortune.includes("\n") || fortune.includes("\r")) {
    throw new Error("Fortune must be a single line.");
  }
}

/** Resolve the output directory from the environment, never relative. */
function resolveOutputDir(): string {
  const fromEnvironment = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvironment !== undefined && fromEnvironment.trim() !== "") {
    return fromEnvironment;
  }
  return FALLBACK_OUTPUT_DIR;
}

/**
 * Empty the output directory's contents without removing the
 * directory itself, so a previous run can never leave stale files
 * behind for the grader to read.
 */
async function clearOutputDirContents(outputDir: string): Promise<void> {
  await mkdir(outputDir, { recursive: true });
  const existingEntries = await readdir(outputDir);
  for (const entryName of existingEntries) {
    await rm(join(outputDir, entryName), { recursive: true, force: true });
  }
}

/** Write the validated fortune to entry.txt in the output directory. */
async function writeFortune(outputDir: string, fortune: string): Promise<string> {
  const entryPath = join(outputDir, ENTRY_FILE_NAME);
  await writeFile(entryPath, fortune, { encoding: "utf8" });
  return entryPath;
}

/** Build, validate, clear, and write — in that order, every run. */
async function main(): Promise<void> {
  const fortune = buildFortune();
  validateFortune(fortune);
  const outputDir = resolveOutputDir();
  await clearOutputDirContents(outputDir);
  await writeFortune(outputDir, fortune);
}

await main();
