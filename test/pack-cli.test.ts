import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import "../src/commands.js";
import { main } from "../src/cli/main.js";
import { memoryIo } from "./helpers/io.js";
import { makePack } from "./helpers/pack.js";

describe("skill commands", () => {
  it("skill check exits 1 with problems and 0 when ok", async () => {
    const ok = memoryIo();
    expect(await main(["skill", "check", await makePack()], ok)).toBe(0);
    expect(JSON.parse(ok.out.join("")).ok).toBe(true);

    const bad = memoryIo();
    expect(await main(["skill", "check", await makePack({ files: { "prompts.md": null } })], bad)).toBe(1);
    expect(JSON.parse(bad.out.join("")).problems).toEqual([
      { rule: "docs.missing", message: "missing doc: prompts.md" },
    ]);
  });

  it("skill check --public runs the public rules", async () => {
    const io = memoryIo();
    expect(await main(["skill", "check", await makePack({ files: { "local.json": "{}" } }), "--public"], io)).toBe(1);
  });

  it("--format text prints summary, PROBLEMS list or OK", async () => {
    const ok = memoryIo();
    await main(["skill", "check", await makePack(), "--format", "text"], ok);
    expect(ok.out.join("")).toBe(
      "spec: 2.1 | kind: video-style | assets: 1 | for_generation: - | reusable files: 1\nOK\n",
    );

    const bad = memoryIo();
    await main(
      ["skill", "check", await makePack({ files: { "prompts.md": null, "07-audio/.keep": null } }), "--format", "text"],
      bad,
    );
    expect(bad.out.join("")).toBe(
      "spec: 2.1 | kind: video-style | assets: 1 | for_generation: - | reusable files: 1\n" +
        "PROBLEMS:\n- missing doc: prompts.md [docs.missing]\n",
    );
  });

  it("skill brief prints the brief as text and its size as JSON", async () => {
    const dir = await makePack();
    const text = memoryIo();
    expect(await main(["skill", "brief", dir, "--format", "text"], text)).toBe(0);
    expect(text.out.join("")).toMatch(/^# Skill demo 0\.1 \(video-style\)\n/);
    const json = memoryIo();
    await main(["skill", "brief", dir], json);
    const r = JSON.parse(json.out.join(""));
    expect(r.chars).toBe(r.brief.length);
  });

  it("not a folder exits 2", async () => {
    const io = memoryIo();
    expect(await main(["skill", "check", path.join(os.tmpdir(), "vnd-no-such-pack")], io)).toBe(2);
    expect(JSON.parse(io.err.join("")).error.code).toBe("usage");
  });

  it("relative skill paths resolve against cwd", async () => {
    const dir = await makePack();
    const io = memoryIo({ cwd: path.dirname(dir) });
    expect(await main(["skill", "check", path.basename(dir)], io)).toBe(0);
  });

  it("skill init creates a skill and refuses a second time", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "vnd-cli-"));
    const io = memoryIo({ cwd: root });
    expect(await main(["skill", "init", "demo", "--kind", "courseware", "--kind", "video-style"], io)).toBe(0);
    expect(JSON.parse(io.out.join(""))).toMatchObject({
      pack: path.join(root, "demo"),
      kind: ["courseware", "video-style"],
    });
    const again = memoryIo({ cwd: root });
    expect(await main(["skill", "init", "demo"], again)).toBe(2);
  });

  it("unknown option or kind is a usage error", async () => {
    const io = memoryIo({ cwd: os.tmpdir() });
    expect(await main(["skill", "init", "demo", "--bogus"], io)).toBe(2);
    expect(await main(["skill", "init", "demo", "--kind", "ads"], io)).toBe(2);
  });

  it("skill merge reads entries from a file", async () => {
    const dir = await makePack();
    const entries = path.join(path.dirname(dir), "entries.json");
    await writeFile(entries, JSON.stringify([{ path: "01-keyframes/a.jpg" }]));
    const io = memoryIo();
    expect(await main(["skill", "merge", dir, entries], io)).toBe(0);
    expect(JSON.parse(io.out.join(""))).toEqual({ pack: dir, assets: 2 });
    const m = JSON.parse(await readFile(path.join(dir, "manifest.json"), "utf8"));
    expect(m.assets).toHaveLength(2);
  });

  it("skill merge rejects an entries file that is not a list", async () => {
    const dir = await makePack();
    const entries = path.join(path.dirname(dir), "entries.json");
    await writeFile(entries, "{}");
    expect(await main(["skill", "merge", dir, entries], memoryIo())).toBe(2);
  });
});
