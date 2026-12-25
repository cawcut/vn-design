import { execFile, execFileSync } from "node:child_process";
import { cp, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { listFiles, readText } from "../src/pack/files.js";
import { bundleToTemp } from "./helpers/bundle.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skill = path.join(root, "skills", "vn-design");

/** Every file under a folder: its path from the folder and its text with LF line ends. */
async function snapshot(dir: string): Promise<Map<string, string>> {
  const files = await listFiles(dir);
  const texts = await Promise.all(files.map(async (f) => ((await readText(f.abs)) ?? "").replace(/\r\n/g, "\n")));
  return new Map(files.map((f, i) => [f.rel, texts[i] as string]));
}

describe("the bundled command line", () => {
  it("is the committed scripts of the vn-design skill that a fresh bundle of src/ gives (run npm run bundle)", async () => {
    const fresh = await bundleToTemp();
    try {
      const committed = await snapshot(path.join(skill, "scripts"));
      const built = await snapshot(fresh.dir);
      expect([...committed.keys()]).toEqual([...built.keys()]);
      for (const [file, text] of built) expect(committed.get(file) === text, file).toBe(true);
    } finally {
      await fresh.remove();
    }
  }, 60_000);
});

// the skills tool copies the skill folder alone: nothing of this repository is beside it
describe("the vn-design skill on its own", () => {
  let dir = "";
  const script = () => path.join(dir, "scripts", "vn-design.mjs");
  const options = () => ({
    cwd: dir,
    encoding: "utf8" as const,
    // no command run here may read or write the developer's own folders
    env: { ...process.env, HOME: dir, USERPROFILE: dir },
  });
  const run = (...args: string[]) => execFileSync(process.execPath, [script(), ...args], options());
  const runAsync = promisify(execFile);
  beforeAll(async () => {
    dir = path.join(await mkdtemp(path.join(os.tmpdir(), "vnd-skill-")), "vn-design");
    await cp(skill, dir, { recursive: true });
  });
  afterAll(async () => {
    await rm(path.dirname(dir), { recursive: true, force: true });
  });

  it("reads its own guide and palettes and reports the package version", async () => {
    expect(run("guide")).toContain(`relative to ${path.join(dir, "guide")}`);
    expect(run("guide", "create")).toContain("Make a video from an idea");
    expect(run("palette", "table").length).toBeGreaterThan(100);
    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    expect(JSON.parse(run("--version"))).toEqual({ version: pkg.version });
  });

  it("finds every command from its own files", async () => {
    expect((await readdir(path.join(dir, "scripts", "chunks"))).length).toBeGreaterThan(5);
    await import("../src/commands.js");
    const { registeredCommands } = await import("../src/cli/main.js");
    await Promise.all(
      registeredCommands().map(async (command) => {
        // a command with no arguments may fail, but never as an unknown command
        // "install" alone would install: an argument it refuses is added, so nothing runs
        const args = [...command.split(" "), ...(command === "install" ? ["a b"] : [])];
        const out = await runAsync(process.execPath, [script(), ...args], options()).then(
          (r) => r.stdout,
          (e: { stdout?: string; stderr?: string }) => `${e.stdout ?? ""}${e.stderr ?? ""}`,
        );
        expect(out, command).not.toContain("unknown command");
      }),
    );
  }, 120_000);
});
