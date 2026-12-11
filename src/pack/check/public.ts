import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { CJK, OTHER_SCRIPT, USER_PATH } from "../../util/text-rules.js";
import { exists, listFiles, MAX_SCAN_BYTES, readJson } from "../files.js";
import { isObject, type Json, type Problem } from "../types.js";

const TEXT_SUFFIXES = new Set([".md", ".json", ".txt", ".yaml", ".yml"]);
/** Greek letters are symbols in English text (a micro sign, pi, a formula), so the language rule leaves them out. */
const GREEK = /[\u0370-\u03ff]+/g;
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

interface TextHits {
  signedUrls: string[];
  userPaths: string[];
  nonEnglish: string[];
}

/** The 1-based line of the first line of `text` that `test` accepts. */
const lineWhere = (text: string, test: (line: string) => boolean) => text.split(/\r?\n/).findIndex(test) + 1;

/** Whether a pack is in English: its source.json says "en" (or "en-..."), or says nothing about its language. */
function isEnglish(source: unknown): boolean {
  const language =
    isObject(source) && typeof source.language === "string" ? source.language.trim().toLowerCase() : "en";
  return language === "" || language === "en" || language.startsWith("en-");
}

/** One pass over the pack's text files: signed URLs, absolute user paths and text that is not English (first line of each). */
async function scanText(packDir: string, english: boolean): Promise<TextHits> {
  const files = (await listFiles(packDir)).filter(
    (f) => CONTENT_SUFFIXES.has(path.extname(f.rel).toLowerCase()) && path.basename(f.rel) !== "local.json",
  );
  const texts = await Promise.all(
    files.map(async (f) => ((await stat(f.abs)).size > MAX_SCAN_BYTES ? null : readFile(f.abs, "utf8"))),
  );
  const hits: TextHits = { signedUrls: [], userPaths: [], nonEnglish: [] };
  files.forEach((f, i) => {
    const text = texts[i];
    if (text == null) return;
    if (TEXT_SUFFIXES.has(path.extname(f.rel).toLowerCase()) && SIGNED_URL.test(text)) hits.signedUrls.push(f.rel);
    if (USER_PATH.test(text)) hits.userPaths.push(`${f.rel}:${lineWhere(text, (l) => USER_PATH.test(l))}`);
    const other = (t: string) => CJK.test(t) || OTHER_SCRIPT.test(t.replace(GREEK, ""));
    if (english && other(text)) hits.nonEnglish.push(`${f.rel}:${lineWhere(text, other)}`);
  });
  return hits;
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
        message: `reference-only asset in a public pack: ${String(a.path ?? "?")}`,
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
  const hits = await scanText(packDir, isEnglish(source));
  for (const rel of hits.signedUrls) {
    problems.push({ rule: "public.signed_url", message: `possible signed URL in ${rel}` });
  }
  for (const at of hits.userPaths) {
    problems.push({
      rule: "public.user_path",
      message: `absolute user path in ${at}: use a placeholder or a path inside the pack`,
    });
  }
  for (const at of hits.nonEnglish) {
    problems.push({
      rule: "public.non_english",
      message: `non-English text in ${at}: a pack in English has no other script (set "language" in source/source.json if it is not)`,
    });
  }
  return problems;
}
