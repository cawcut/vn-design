import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import "../src/commands.js";
import { main } from "../src/cli/main.js";
import { checkPack } from "../src/pack/check/index.js";
import { loadPack } from "../src/pack/load.js";
import { evaluateStage, sequenceProblems } from "../src/recipe/engine.js";
import type { BuildRecipe } from "../src/recipe/types.js";
import type { Step } from "../src/sequence/types.js";
import { memoryIo } from "./helpers/io.js";
import { baseManifest, makePack } from "./helpers/pack.js";

const SCRIPT = "export default function () { return PARAMS; }\n";
const MIN_3D = { windows: "0.7.2.319", macos: "1.9.0" };

const scene = {
  block: "3d_builds",
  as: "box",
  script: { $asset: "reusable/box.js" },
  params: { color: { $input: "title" }, turns: 1 },
  at: 0,
  duration: 4,
};

const build = (block: Record<string, unknown>): BuildRecipe =>
  ({
    name: "demo",
    params: {},
    stages: {
      rough: { requires: [], record: [], blocks: [block, { block: "preview", times: [1], checkpoint: "rough_cut" }] },
    },
  }) as unknown as BuildRecipe;

async function scenePack(block: Record<string, unknown> = scene, minVersion: unknown = MIN_3D) {
  const base = baseManifest();
  return makePack({
    manifest: {
      vn: { ...(base.vn as object), min_version: minVersion },
      assets: [
        ...(base.assets as object[]),
        {
          path: "reusable/box.js",
          rights: "reusable",
          for_generation: false,
          origin: "made by the team",
          license: "CC0-1.0",
        },
      ],
      build: build(block),
    },
    files: { "reusable/box.js": SCRIPT },
  });
}

async function run(block: Record<string, unknown>): Promise<Step[]> {
  const pack = await loadPack(await scenePack(block));
  return evaluateStage(
    { pack, recipe: pack.build as BuildRecipe, inputs: { title: "#2563EB" }, facts: { projectId: "p" } },
    "rough",
  ).steps;
}

describe("3d_builds", () => {
  it("renders the skill's script with the params before it", async () => {
    const [step] = await run(scene);
    expect(step?.tool).toBe("add_3d_build");
    expect(step?.args).toMatchObject({
      script: `const PARAMS = {"color":"#2563EB","turns":1};\n${SCRIPT}`,
      track: "overlay",
      atSec: 0,
      durationSec: 4,
    });
    expect(step).toMatchObject({ saveAs: "box", revision: true, scriptAsset: "reusable/box.js" });
  });

  it("tells the script the names of its files, in order: a user's file has a name of its own", async () => {
    const [step] = await run({ ...scene, params: {}, assets: [{ $asset: "reusable/logo.png" }] });
    expect(String(step?.args.script)).toContain('const PARAMS = {"files":["logo.png"]};');
    expect(step?.args.assets).toEqual([expect.stringMatching(/logo\.png$/)]);
  });

  it("puts a main-track scene without a time", async () => {
    const [step] = await run({ ...scene, at: undefined, track: "main", insert_at: 0, background: "#000000" });
    expect(step?.args).toMatchObject({ track: "main", insertAt: 0, background: "#000000" });
    expect(step?.args.atSec).toBeUndefined();
  });

  it.each([
    ["a script that is not the skill's", { script: { $input: "title" } }, /must be an \$asset of the skill/],
    ["an asset that is not a .js file", { script: { $asset: "reusable/logo.png" } }, /must be a \.js file/],
    ["an overlay without a time", { at: undefined }, /at: needed for an overlay/],
    ["a time on the main track", { track: "main" }, /at: only for an overlay/],
    ["a width without a height", { width: 1080 }, /width and height go together/],
    ["an odd size", { width: 1081, height: 1080 }, /even/],
  ])("refuses %s", async (_name, change, message) => {
    await expect(run({ ...scene, ...change })).rejects.toThrow(message);
  });

  it("takes one main-track scene after another: both are clips, neither is placed at a time", async () => {
    const [step] = await run({ ...scene, at: undefined, track: "main", insert_at: 0 });
    const second = { ...(step as Step), id: "s02", saveAs: "box2" };
    expect(sequenceProblems("style", [step as Step, second], { projectId: "p" }).join("\n")).not.toContain(
      "seq.insert_shift",
    );
  });

  it("follows the rules of the track it is on", async () => {
    const [step] = await run(scene);
    const freeze: Step = {
      ...(step as Step),
      id: "s02",
      tool: "freeze_frame",
      args: { projectId: { $ref: "project" }, itemId: { $ref: "box", index: 0 }, atSec: 1 },
      targets: [{ $ref: "box", index: 0 }],
      saveAs: null,
      scriptAsset: undefined,
    };
    const problems = sequenceProblems("style", [step as Step, freeze], { projectId: "p" });
    expect(problems.join("\n")).toContain("seq.main_track_only");
  });
});

describe("3d_builds in a skill", () => {
  it("passes the skill check with a VN that has 3D", async () => {
    const report = await checkPack(await scenePack(), { public: false });
    expect(report.problems).toEqual([]);
  });

  it.each([
    ["an older version", { windows: "0.7.0.300", macos: "1.9.0" }],
    ["one text for both platforms", "0.7.2.319"],
    ["no macOS version", { windows: "0.7.2.319" }],
  ])("needs a VN with 3D, not %s", async (_name, min) => {
    const report = await checkPack(await scenePack(scene, min), { public: false });
    expect(report.problems.map((p) => p.message).join("\n")).toMatch(/0\.7\.2\.319/);
  });

  it("is named by the plan, and build --out writes the script beside the sequence", async () => {
    const dir = await scenePack();
    await writeFile(path.join(dir, "example", "inputs.json"), JSON.stringify({ title: "#2563EB" }));
    const facts = path.join(dir, "facts.json");
    await writeFile(facts, JSON.stringify({ projectId: "p" }));

    const planned = memoryIo({ cwd: dir });
    await main(["plan", dir, "--inputs", "example/inputs.json", "--format", "text"], planned);
    expect(planned.out.join("")).toContain("rough: reusable/box.js");

    const io = memoryIo({ cwd: dir });
    const exit = await main(
      ["build", dir, "--stage", "rough", "--inputs", "example/inputs.json", "--facts", facts, "--out", "rough.json"],
      io,
    );
    expect(exit).toBe(0);
    const seq = JSON.parse(await readFile(path.join(dir, "rough.json"), "utf8")) as { steps: Step[] };
    const args = seq.steps[0]?.args as { path: string; script?: string };
    expect(args.script).toBeUndefined();
    expect(args.path).toBe(path.join(dir, "rough.s01.js"));
    expect(await readFile(args.path, "utf8")).toContain('const PARAMS = {"color":"#2563EB","turns":1};');
  });

  it("makes the folder of --out for the sequence and its scripts", async () => {
    const dir = await scenePack();
    await writeFile(path.join(dir, "inputs.json"), JSON.stringify({ title: "#2563EB" }));
    await writeFile(path.join(dir, "facts.json"), JSON.stringify({ projectId: "p" }));
    const argv = ["build", dir, "--stage", "rough", "--inputs", "inputs.json", "--facts", "facts.json"];
    expect(await main([...argv, "--out", "work/rough.json"], memoryIo({ cwd: dir }))).toBe(0);
    expect(await readFile(path.join(dir, "work", "rough.s01.js"), "utf8")).toContain("const PARAMS = ");
  });
});

/** A skill with one style in builds/ instead of a recipe in the manifest. */
async function variantPack(minVersion: unknown = MIN_3D, block: Record<string, unknown> = scene) {
  const dir = await scenePack(block, minVersion);
  const file = path.join(dir, "manifest.json");
  const { build: recipe, ...manifest } = JSON.parse(await readFile(file, "utf8")) as { build: BuildRecipe };
  const card = { block: "color_clip", as: "page", color: "#000000", duration: 4 };
  recipe.stages.rough?.blocks.unshift(card);
  // a showreel builds every snapshot stage of the style
  const bare = (blocks: unknown[]) => ({ requires: [], record: [], blocks });
  Object.assign(recipe.stages, {
    setup: bare([{ block: "create_project", title: "Spin", aspect: "16:9" }]),
    style: bare([{ block: "preview", times: [1], checkpoint: "styled" }]),
    export: bare([
      { block: "preview", times: [1], checkpoint: "pre_export" },
      { block: "export_video", resolution: 1080 },
    ]),
  });
  await writeFile(
    file,
    JSON.stringify({ ...manifest, variants: [{ id: "spin", use: "a box that turns", build: "builds/spin.json" }] }),
  );
  await mkdir(path.join(dir, "builds"), { recursive: true });
  await writeFile(path.join(dir, "builds", "spin.json"), JSON.stringify(recipe));
  await writeFile(path.join(dir, "example", "inputs.json"), JSON.stringify({ title: "#2563EB" }));
  for (const stage of ["rough", "style", "export"]) {
    await writeFile(path.join(dir, "example", `facts.${stage}.json`), JSON.stringify({ projectId: "p" }));
  }
  return dir;
}

describe("3d_builds in a variant", () => {
  it("needs a VN with 3D too", async () => {
    const report = await checkPack(await variantPack({ windows: "0.7.0.300", macos: "1.9.0" }), { public: false });
    expect(report.problems.map((p) => p.message).join("\n")).toMatch(/0\.7\.2\.319/);
  });

  it("has its script written beside a showreel as well", async () => {
    const dir = await variantPack();
    const io = memoryIo({ cwd: dir });
    expect(await main(["showreel", dir, "--stages", "rough", "--out", "reel.json"], io)).toBe(0);
    const reel = JSON.parse(await readFile(path.join(dir, "reel.json"), "utf8")) as { steps: Step[] };
    const args = reel.steps.find((s) => s.tool === "add_3d_build")?.args as { path: string; script?: string };
    expect(args.script).toBeUndefined();
    expect(await readFile(args.path, "utf8")).toContain("const PARAMS = ");
  });

  it("is refused in a showreel on the main track, where it would land out of order", async () => {
    const dir = await variantPack(MIN_3D, { ...scene, at: undefined, track: "main" });
    const io = memoryIo({ cwd: dir });
    expect(await main(["showreel", dir, "--stages", "rough"], io)).not.toBe(0);
    expect(io.err.join("")).toContain("3D scene on the main track");
  });
});
