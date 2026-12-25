import { open, readdir, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import type { Io } from "../cli/io.js";
import { findTool } from "../media/ffprobe.js";
import { exists, readText } from "../pack/files.js";
import { platformInfo } from "../platform/index.js";
import { ENTRY_SKILL, NEEDS_ENTRY, STYLE_PREFIX } from "../skill-root.js";

export interface DoctorCheck {
  id: string;
  status: "ok" | "warn" | "fail" | "info";
  detail: string;
}

const MIN_NODE_MAJOR = 22;

/** The folders in the home folder where agents keep their skills. */
const SKILL_HOMES = [".claude", ".agents"];

/** How far up from a linked program to look for its package.json. */
const PACKAGE_SEARCH_DEPTH = 6;

/**
 * Whether a vnd found on PATH is this program: its first kilobytes name vn-design (the Windows npm shim does), or, for a
 * link into an installed package (macOS and Linux), the nearest package.json above the real file names vn-design.
 * null when the file cannot be read.
 */
async function isVnDesign(file: string): Promise<boolean | null> {
  try {
    const handle = await open(file, "r");
    try {
      const buf = Buffer.alloc(4096);
      const { bytesRead } = await handle.read(buf, 0, buf.length, 0);
      if (buf.subarray(0, bytesRead).toString("utf8").includes("vn-design")) return true;
    } finally {
      await handle.close();
    }
    let dir = path.dirname(await realpath(file));
    for (let i = 0; i < PACKAGE_SEARCH_DEPTH; i++) {
      const pkg = await readFile(path.join(dir, "package.json"), "utf8").catch(() => null);
      if (pkg !== null) return (JSON.parse(pkg) as { name?: unknown }).name === "vn-design";
      const up = path.dirname(dir);
      if (up === dir) break;
      dir = up;
    }
    return false;
  } catch {
    return null;
  }
}

/** The skills of ours that are installed, and where an older vn-design skill is still in the entry skill's place. */
async function installedSkills(home: string): Promise<{ names: Set<string>; old: string[] }> {
  const names = new Set<string>();
  const old: string[] = [];
  for (const agent of SKILL_HOMES) {
    const dir = path.join(home, agent, "skills");
    for (const name of await readdir(dir).catch(() => [])) {
      if (!name.startsWith(STYLE_PREFIX)) continue;
      // a link to a folder counts too, so the file inside is read rather than the entry's type asked
      const text = await readText(path.join(dir, name, "SKILL.md"));
      // counted: the entry skill, and a style skill that says it needs it
      if (text !== undefined && (name === ENTRY_SKILL || text.includes(NEEDS_ENTRY))) names.add(name);
    }
    // the older skill carried its instructions in itself; the entry skill is one file
    if (await exists(path.join(dir, ENTRY_SKILL, "references"))) old.push(path.join(dir, ENTRY_SKILL));
  }
  return { names, old };
}

async function skillChecks(home: string): Promise<DoctorCheck[]> {
  const { names, old } = await installedSkills(home);
  const checks: DoctorCheck[] = [
    names.size
      ? { id: "skills", status: "ok", detail: `${names.size} installed: ${[...names].sort().join(", ")}` }
      : { id: "skills", status: "warn", detail: "no VN skill is installed: run `vn-design install`" },
  ];
  if (old.length) {
    checks.push({
      id: "old_skill",
      status: "warn",
      detail: `an older vn-design skill is installed (${old.join(", ")}): \`vn-design install\` replaces it`,
    });
  }
  return checks;
}

/** The skills run the command line in the vn-design skill, so vnd is a convenience; one that is not ours would confuse the commands. */
async function checkVnd(io: Pick<Io, "env" | "platform">): Promise<DoctorCheck> {
  const vnd = await findTool("vnd", io);
  if (!vnd) {
    return {
      id: "vnd",
      status: "info",
      detail: "vnd is not on PATH; the skills run the command line in the vn-design skill, so this is optional",
    };
  }
  const ours = await isVnDesign(vnd);
  if (ours === null) return { id: "vnd", status: "info", detail: `${vnd} is on PATH but could not be read` };
  return ours
    ? { id: "vnd", status: "ok", detail: vnd }
    : { id: "vnd", status: "warn", detail: `${vnd} is on PATH but does not look like vn-design` };
}

/**
 * Local readiness for one of the two paths: "produce" (make videos from packs: Node and VN only) or "make"
 * (build packs: ffmpeg recommended). VN itself is checked by the agent with get_workspace.
 */
export async function runDoctor(
  opts: { path: "produce" | "make"; nodeVersion?: string },
  io: Io,
): Promise<{ ok: boolean; checks: DoctorCheck[] }> {
  const checks: DoctorCheck[] = [];
  const version = opts.nodeVersion ?? process.versions.node;
  const major = Number(version.split(".")[0]);
  checks.push(
    major >= MIN_NODE_MAJOR
      ? { id: "node", status: "ok", detail: `Node ${version}` }
      : { id: "node", status: "fail", detail: `Node ${version}; vn-design needs ${MIN_NODE_MAJOR} or later` },
  );

  const platform = platformInfo(io);
  checks.push(...(await skillChecks(io.home)));

  checks.push(await checkVnd(io));

  if (opts.path === "make") {
    const ffmpeg = await findTool("ffmpeg", io);
    checks.push(
      ffmpeg
        ? { id: "ffmpeg", status: "ok", detail: ffmpeg }
        : { id: "ffmpeg", status: "warn", detail: `not found; install it yourself: ${platform.ffmpegInstallHint}` },
    );
  }

  checks.push({
    id: "vn",
    status: "info",
    detail: "ask the agent to call get_workspace: it shows whether VN's MCP server answers, sign-in and VN Pro",
  });
  return { ok: !checks.some((c) => c.status === "fail"), checks };
}
