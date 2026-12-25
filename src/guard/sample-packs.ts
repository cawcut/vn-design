import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { ENTRY_SKILL } from "../skill-root.js";

const subdirs = async (dir: string) =>
  (await readdir(dir, { withFileTypes: true }).catch(() => []))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));

/** What a pack folder has and a folder of kind never has: files of its own, or one of the pack's own folders. */
const PACK_FOLDERS = new Set(["example", "reusable", "source", "tokens", "pages"]);
async function looksLikePack(dir: string): Promise<boolean> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  return entries.some((e) => !e.isDirectory() || PACK_FOLDERS.has(e.name));
}

/**
 * The sample packs: skills/<kind>/<skill>, or skills/<skill>; skills/vn-design is the entry skill, which is no pack.
 * A folder with a manifest is a pack; so is one that has files or a pack's own folders (a pack whose manifest is
 * missing is reported as that pack); any other is a kind of packs.
 */
export async function samplePacks(root: string): Promise<Array<{ dir: string; file: string }>> {
  const out: Array<{ dir: string; file: string }> = [];
  for (const name of await subdirs(path.join(root, "skills"))) {
    if (name === ENTRY_SKILL) continue;
    const dir = path.join(root, "skills", name);
    if ((await stat(path.join(dir, "manifest.json")).catch(() => undefined)) || (await looksLikePack(dir))) {
      out.push({ dir, file: `skills/${name}` });
      continue;
    }
    for (const pack of await subdirs(dir)) out.push({ dir: path.join(dir, pack), file: `skills/${name}/${pack}` });
  }
  return out;
}
