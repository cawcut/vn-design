import { link, lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { UsageError } from "../cli/errors.js";
import { extract, verifyChecksum } from "./archive.js";
import { download, origin, type Receipt, type Release } from "./client.js";

export const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const stat = (path: string) =>
  lstat(path).catch((e) => {
    if (e.code !== "ENOENT") throw e;
    return undefined;
  });
const entryPoint = (root: string) => (basename(root) === "resources" ? "manifest.json" : "SKILL.md");
const receipt = ".vn-store.json";

export async function inspect(root: string, slug: string) {
  const path = join(root, slug);
  const entry = await stat(path);
  if (!entry) return;
  const skill = entry.isDirectory() && (await stat(join(path, entryPoint(root))))?.isFile();
  const file = join(path, receipt);
  const info = skill ? await stat(file) : undefined;
  if (info?.isFile() && info.size < 8192) {
    try {
      const r: Receipt = JSON.parse(await readFile(file, "utf8"));
      if (
        r.origin === origin &&
        r.slug === slug &&
        typeof r.version === "string" &&
        r.version &&
        typeof r.sha256 === "string" &&
        /^[a-f0-9]{64}$/.test(r.sha256)
      )
        return { slug, path, managed: true, version: r.version, sha256: r.sha256 };
    } catch {
      /* Malformed receipts never authorize replacement. */
    }
  }
  return { slug, path, managed: false, version: null };
}

export async function location(base: string, folder: string, create = false) {
  for (const part of [base, join(base, folder), join(base, folder, folder === ".vn-store" ? "resources" : "skills")]) {
    const info = await stat(part);
    if (info && !info.isDirectory()) throw new UsageError(`Refusing non-directory or symlink: ${part}`);
    if (!info && create) await mkdir(part);
  }
  return join(base, folder, folder === ".vn-store" ? "resources" : "skills");
}
export async function inventory(root: string) {
  const out = [];
  if (await stat(root))
    for (const slug of await readdir(root)) {
      if (
        !validSlug.test(slug) ||
        !(await stat(join(root, slug)))?.isDirectory() ||
        !(await stat(join(root, slug, entryPoint(root))))?.isFile()
      )
        continue;
      out.push(await inspect(root, slug));
    }
  return out;
}

export async function install(root: string, item: Release, update: boolean, confirmed?: string) {
  const { slug, version, sha256 } = item;
  if (!validSlug.test(slug) || item.origin !== origin) throw new UsageError("Invalid Store identity");
  const dest = join(root, slug);
  const existing = await inspect(root, slug);
  if (existing && !existing.managed) throw new UsageError("Unmanaged destination. No files changed.");
  if (existing?.version === version && existing.sha256 === sha256) return { status: "current", path: dest, version };
  if (Boolean(existing) !== update)
    throw new UsageError(existing ? "Use store update for an existing skill" : "No managed installation to update");
  if (!confirmed)
    return {
      status: "confirmation-required",
      version,
      sha256,
      path: dest,
      agents: item.agents,
      previous: existing?.version,
    };
  if (confirmed !== version) throw new UsageError("Published version changed. Review again.");
  const bytes = await download(item);
  const parent = join(root, "..");
  const temp = await mkdtemp(join(parent, ".vn-stage-"));
  const stage = join(temp, "package");
  let backup: string | undefined;
  try {
    await mkdir(stage);
    await extract(bytes, sha256, stage, entryPoint(root) === "manifest.json");
    await writeFile(join(stage, receipt), JSON.stringify({ origin, slug, version, sha256 }), { flag: "wx" });
    if (JSON.stringify(await inspect(root, slug)) !== JSON.stringify(existing))
      throw new UsageError("Destination changed during installation");
    if (existing) {
      backup = join(await mkdtemp(join(parent, ".vn-backup-")), slug);
      await rename(dest, backup);
    }
    let swapped = false;
    try {
      await rename(stage, dest);
      swapped = true;
      if (!(await inspect(root, slug))?.managed) throw new UsageError("Invalid installation");
    } catch (error) {
      if (swapped) await rename(dest, stage);
      if (backup) await rename(backup, dest);
      throw error;
    }
    return { status: update ? "updated" : "installed", path: dest, version, backup };
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

// Publish the verified file atomically. A concurrent download or an existing
// symlink must never be overwritten.
export async function saveZip(cwd: string, item: Release, confirmed?: string) {
  const { version, slug, sha256 } = item;
  if (!validSlug.test(slug) || item.origin !== origin) throw new UsageError("Invalid Store identity");
  const path = join(cwd, `${slug}.zip`);
  if (await stat(path)) throw new UsageError(`Destination already exists: ${path}`);
  if (!confirmed) return { status: "confirmation-required", path, version, sha256 };
  if (confirmed !== version) throw new UsageError("Published version changed. Review again.");
  const bytes = await download(item);
  verifyChecksum(bytes, sha256);
  const temp = await mkdtemp(join(cwd, ".vn-download-"));
  try {
    const staged = join(temp, "package.zip");
    await writeFile(staged, bytes, { flag: "wx" });
    await link(staged, path);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  return { status: "downloaded", path, version, sha256 };
}
