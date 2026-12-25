import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { CJK, OTHER_SCRIPT_EXCEPT_GREEK, USER_PATH } from "../../util/text-rules.js";
import { exists, listFiles, MAX_SCAN_BYTES, readJson } from "../files.js";
import { isObject, type Json, type Problem } from "../types.js";

const TEXT_SUFFIXES = new Set([".md", ".json", ".txt", ".yaml", ".yml"]);
const SIGNED_URL = /X-Amz-|[?&]Signature=|[?&]Expires=|[?&]token=/i;

/** Text a public pack ships besides the data files above: programs, drawings and captions are read for private paths and language. */
const CONTENT_SUFFIXES = new Set([
  ...TEXT_SUFFIXES,
  ".py",
  ".svg",
  ".srt",
  ".vtt",
  ".csv",
  ".js",
  ".mjs",
  ".ts",
  ".sh",
]);

/** The 1-based line of the first line of `text` that `test` accepts. */
const lineWhere = (text: string, test: (line: string) => boolean) => text.split(/\r?\n/).findIndex(test) + 1;

/** Whether a pack is in English: its source.json says "en" (or "en-..."), or says nothing about its language. */
function isEnglish(source: unknown): boolean {
  const language =
    isObject(source) && typeof source.language === "string" ? source.language.trim().toLowerCase() : "en";
  return language === "" || language === "en" || language.startsWith("en-");
}

const isOtherScript = (text: string) => CJK.test(text) || OTHER_SCRIPT_EXCEPT_GREEK.test(text);

/** The problems of one text file: a signed URL, an absolute user path, text that is not English (the first line of each). */
function textProblems(rel: string, text: string, english: boolean): Problem[] {
  const problems: Problem[] = [];
  if (TEXT_SUFFIXES.has(path.extname(rel).toLowerCase()) && SIGNED_URL.test(text)) {
    problems.push({ rule: "public.signed_url", message: `possible signed URL in ${rel}` });
  }
  if (USER_PATH.test(text)) {
    problems.push({
      rule: "public.user_path",
      message: `absolute user path in ${rel}:${lineWhere(text, (l) => USER_PATH.test(l))}: use a placeholder or a path inside the skill`,
    });
  }
  if (english && isOtherScript(text)) {
    problems.push({
      rule: "public.non_english",
      message: `non-English text in ${rel}:${lineWhere(text, isOtherScript)}: a skill in English has no other script (set "language" in source/source.json if it is not)`,
    });
  }
  return problems;
}

/** How many files are read at once, so that a pack with thousands of files does not open them all together. */
const READ_AT_ONCE = 32;

/** The text files of the pack, read a few at a time, and the problems in them (files over MAX_SCAN_BYTES are skipped). */
async function scanText(packDir: string, english: boolean): Promise<Problem[]> {
  const files = (await listFiles(packDir)).filter(
    (f) => CONTENT_SUFFIXES.has(path.extname(f.rel).toLowerCase()) && path.basename(f.rel) !== "local.json",
  );
  const problems: Problem[] = [];
  for (let i = 0; i < files.length; i += READ_AT_ONCE) {
    const batch = await Promise.all(
      files
        .slice(i, i + READ_AT_ONCE)
        .map(async (f) =>
          (await stat(f.abs)).size > MAX_SCAN_BYTES ? [] : textProblems(f.rel, await readFile(f.abs, "utf8"), english),
        ),
    );
    problems.push(...batch.flat());
  }
  return problems;
}

/** Extra checks for a pack that will be shared publicly. */
export async function checkPublic(packDir: string, m: Json, assets: Json[]): Promise<Problem[]> {
  const problems: Problem[] = [];
  const source = await readJson(path.join(packDir, "source", "source.json"));
  if (isObject(source) && typeof source.original_file === "string" && /[\\/]/.test(source.original_file)) {
    problems.push({
      rule: "public.source_path",
      message: "source/source.json: original_file must be a file name, not a path",
    });
  }
  for (const a of assets) {
    if (a.rights === "reference-only") {
      problems.push({
        rule: "public.reference_only",
        message: `reference-only asset in a public skill: ${String(a.path ?? "?")}`,
      });
    }
  }
  for (const key of ["cawcut_workflows", "cawcut_apps"]) {
    if (m[key]) {
      problems.push({
        rule: "public.manifest_private_ids",
        message: `private ids in manifest: ${key} (move to local.json, name published apps instead)`,
      });
    }
  }
  for (const a of assets) {
    if (a.cawcut_asset_id) {
      problems.push({
        rule: "public.asset_private_id",
        message: `private id on asset: cawcut_asset_id in ${String(a.path)}`,
      });
    }
  }
  const refs = isObject(m.cawcut) && Array.isArray(m.cawcut.references) ? m.cawcut.references : [];
  for (const ref of refs) {
    if (isObject(ref) && (ref.workflow_id || ref.asset_id)) {
      const label =
        typeof ref.published_name === "string" && ref.published_name ? ref.published_name : JSON.stringify(ref);
      problems.push({ rule: "public.cawcut_ref_private_id", message: `private id in cawcut.references: ${label}` });
    }
  }
  if (await exists(path.join(packDir, "local.json"))) {
    problems.push({
      rule: "public.local_json",
      message: "local.json present: it holds private ids, remove it before publishing",
    });
  }
  // A pack says what language it is in (source/source.json "language"); one that says nothing is taken to be English.
  problems.push(...(await scanText(packDir, isEnglish(source))));
  return problems;
}
