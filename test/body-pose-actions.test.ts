import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { readInputs } from "../src/flows/commands.js";
import { checkPack } from "../src/pack/check/index.js";
import { type LoadedPack, loadPack } from "../src/pack/load.js";
import { planProduction } from "../src/plan/plan.js";

/**
 * The sample pack body-pose-actions is script-driven: its own Python engine draws a figure from angle tables and writes
 * plans for VN. These tests check what vn-design can see without running that engine: the pack passes the public
 * check, it loads without a recipe, and every action only names poses the pack has.
 */
const dir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "packs",
  "video-style",
  "body-pose-actions",
);
const json = async (rel: string) => JSON.parse(await readFile(path.join(dir, rel), "utf8"));
let pack: LoadedPack;

type Poses = { side: Record<string, unknown>; front: Record<string, unknown> };
type Action = { view: string; keys: Array<string | [string, number]> };
/** The folders that hold actions and poses: the general library and one for each scenario. */
const LIBRARIES = [
  { path: "reusable", actions: 15 },
  { path: "scenarios/autoshow", actions: 10 },
  { path: "scenarios/parkour", actions: 7 },
];

beforeAll(async () => {
  pack = await loadPack(dir);
});

describe("the sample pack body-pose-actions", () => {
  it("passes pack check --public: spec 2.1, English, no private paths", async () => {
    expect((await checkPack(dir, { public: true })).problems).toEqual([]);
  });

  it("is a script-driven pack with three optional inputs; nothing is spent or uploaded", async () => {
    expect(pack.name).toBe("body-pose-actions");
    expect(pack.build).toBeFalsy();
    expect(pack.inputs.map((i) => `${i.id}:${i.type}`)).toEqual([
      "timeline:json",
      "character:image",
      "background:colour",
    ]);
    expect(pack.inputs.every((i) => i.optional === true)).toBe(true);
    const plan = await planProduction({ pack, inputs: {} });
    expect(plan.inputProblems).toEqual([]);
    expect(plan.quoteSteps).toEqual([]);
    expect(plan.uploadSteps).toEqual([]);
  });

  it("follows the vn-design layout: the data files, the reusable library and the example", async () => {
    for (const f of ["checklist.json", "feasibility.json", "unrecovered.json", "rules.json", "verification.json"]) {
      expect(await readFile(path.join(dir, f), "utf8"), f).toContain("{");
    }
    const inputs = await readInputs(path.join(dir, "example", "inputs.json"), pack);
    expect(Object.keys(inputs).sort()).toEqual(["background", "timeline"]);
    const plan = await planProduction({ pack, inputs });
    expect(plan.inputProblems).toEqual([]);
    expect(await readdir(path.join(dir, "reusable"))).toEqual(["actions.json", "poses.json", "rig.json"]);
  });

  it("has 32 actions: 15 in the library, 10 for the car show and 7 for parkour", async () => {
    for (const lib of LIBRARIES) {
      const { actions } = await json(`${lib.path}/actions.json`);
      expect(Object.keys(actions), lib.path).toHaveLength(lib.actions);
    }
  });

  it("names, in every action, only poses that the pose tables of its library or the general library hold, whatever the view", async () => {
    const general = (await json("reusable/poses.json")) as Poses;
    for (const lib of LIBRARIES) {
      const own = (await json(`${lib.path}/poses.json`)) as Poses;
      const { actions } = (await json(`${lib.path}/actions.json`)) as { actions: Record<string, Action> };
      for (const [name, a] of Object.entries(actions)) {
        for (const key of a.keys ?? []) {
          const pose = Array.isArray(key) ? key[0] : key;
          const known = [own, general].some((table) => pose in table.side || pose in table.front);
          expect(known, `${lib.path}: ${name} uses pose ${pose}`).toBe(true);
        }
      }
    }
  });

  it("keeps the palette of the bust-face-expressions pack in the tokens", async () => {
    const tokens = await json("tokens/tokens.json");
    expect(tokens.colors.background.value).toBe("#1B2644");
    expect(tokens.colors.skin.value).toBe("#F2C4A3");
  });

  it("ships the sheets for the general actions as pictures", async () => {
    const sheets = await readdir(path.join(dir, "example", "sheets"));
    expect(sheets.filter((f) => f.endsWith(".png")).length).toBeGreaterThanOrEqual(13);
  });
});
