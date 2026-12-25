import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import "../src/commands.js";
import { main } from "../src/cli/main.js";
import { parseFrontmatter } from "../src/guard/skills.js";
import { readJson } from "../src/pack/files.js";
import { renderStyleSkill, styleSkillName, styleSkillText } from "../src/pack/skill-md.js";
import { memoryIo } from "./helpers/io.js";
import { makePack, sampleSkillDirs } from "./helpers/pack.js";

describe("styleSkillName", () => {
  it("names effects apart and keeps to the characters a skill name allows", () => {
    expect(styleSkillName("cover-Higgsfield", ["cover"])).toBe("vn-cover-higgsfield");
    expect(styleSkillName("ai", ["effects"])).toBe("vn-effects-ai");
    expect(styleSkillName("My Style_2", ["video-style"])).toBe("vn-my-style-2");
  });

  it("does not add the prefix to a folder that already has it, as install does not", () => {
    expect(styleSkillName("vn-foo", ["video-style"])).toBe("vn-foo");
    expect(styleSkillName("vn-effects-ai", ["effects"])).toBe("vn-effects-ai");
  });

  it("never takes the entry skill's name", () => {
    expect(styleSkillName("design", ["video-style"])).toBe("vn-design-style");
    expect(styleSkillName("vn-design", ["video-style"])).toBe("vn-design-style");
  });

  it("goes by the category folder of this repository when the skill is in one", () => {
    // talk-lime is kind effects but sits with the talking-head styles: it keeps the plain prefix
    expect(styleSkillName("talk-lime", ["effects"], "talking-head")).toBe("vn-talk-lime");
    expect(styleSkillName("captions", ["effects"], "effects")).toBe("vn-effects-captions");
  });

  it("gives nothing for a name with no letter or digit a skill name allows", () => {
    expect(styleSkillName(String.fromCodePoint(0x98ce, 0x683c), ["video-style"])).toBeUndefined();
  });
});

describe("renderStyleSkill", () => {
  it("keeps the frontmatter valid for a hostile summary", () => {
    const summary = `A "b": c\nd\t${"long ".repeat(400)}`;
    const text = renderStyleSkill({ name: "x", kinds: ["video-style"], summary }) ?? "";
    const fm = parseFrontmatter(text);
    expect(fm?.name).toBe("vn-x");
    expect(String(fm?.description).length).toBeLessThanOrEqual(1024);
    const line = text.split("\n")[2] ?? "";
    expect(JSON.parse(line.slice("description: ".length))).toMatch(
      /^A "b": c d long .* long\. Use for a video in the x style\.$/,
    );
  });

  it("takes the first sentence, and says what the kind is for", () => {
    const of = (kinds: string[]) => {
      const text = renderStyleSkill({ name: "n", kinds, summary: "One thing. Another thing." }) ?? "";
      return [String(parseFrontmatter(text)?.description), /vn-design guide (\w+)` and follow/.exec(text)?.[1]];
    };
    expect(of(["video-style"])).toEqual(["One thing. Use for a video in the n style.", "produce"]);
    expect(of(["clip-slicing"])).toEqual([
      "One thing. Use to cut short clips from a long video in the n way.",
      "slice",
    ]);
    expect(of(["cover"])).toEqual(["One thing. Use to make a video cover in the n style.", "produce"]);
    expect(of(["effects"])).toEqual(["One thing. Use to add n effects to a video in VN.", "produce"]);
  });

  it("cuts a long first sentence after a whole phrase", () => {
    const described = (summary: string) => {
      const text = renderStyleSkill({ name: "n", kinds: ["video-style"], summary }) ?? "";
      return String(parseFrontmatter(text)?.description).replace(" Use for a video in the n style.", "");
    };
    const card = "a card with a number";
    expect(described(`A look: ${`${card}, `.repeat(12)}done.`)).toBe(`A look: ${Array(8).fill(card).join(", ")}.`);
    // a bracket the limit would leave open is left out whole
    const start = `${"word ".repeat(30)}stat cards with a gold edge`;
    expect(described(`${start} (${"a number and a label, ".repeat(5)}more).`)).toBe(`${start}.`);
    // with no phrase to end at, between two words
    expect(described(`${"long ".repeat(100)}end.`)).toBe(`${"long ".repeat(39)}long.`);
  });

  it("carries the manifest's version in its metadata", async () => {
    expect(await styleSkillText(await makePack())).toContain('metadata:\n  version: "0.1"\n---');
  });

  it("gives every sample skill a three-part version", async () => {
    for (const dir of await sampleSkillDirs()) {
      const manifest = (await readJson(path.join(dir, "manifest.json"))) as { version: string };
      expect(manifest.version, dir).toMatch(/^\d+\.\d+\.\d+$/);
    }
  });

  it("still describes a skill whose summary is not written yet", () => {
    const text = renderStyleSkill({ name: "n", kinds: ["video-style"], summary: "" }) ?? "";
    expect(parseFrontmatter(text)?.description).toBe("VN Design skill n. Use for a video in the n style.");
    expect(text).toContain("This skill needs `vn-design`. Do these steps in order.");
    expect(text).toContain("For its summary and the list of its documents run");
  });
});

describe("a skill with steps of its own", () => {
  const recipe = { build: { name: "x", params: {}, stages: {} } };
  const steps = async (options: Parameters<typeof makePack>[0]) => {
    const text = (await styleSkillText(await makePack(options))) ?? "";
    return /\n3\. Its own steps are in `([^`]+)` in this folder/.exec(text)?.[1];
  };

  it("names its flow file, or its prompts when it has no build recipe", async () => {
    const workflow = { "workflow/production-workflow.md": "# w\n", "workflow/notes.md": "x\n" };
    expect(await steps({ manifest: recipe })).toBeUndefined();
    expect(await steps({ manifest: recipe, files: { "flow.md": "# f\n" } })).toBe("flow.md");
    expect(await steps({})).toBe("prompts.md");
    const docs = { prompts: "prompts.md", flow: "workflow/production-workflow.md" };
    expect(await steps({ manifest: { docs }, files: workflow })).toBe("workflow/production-workflow.md");
    expect(await steps({ files: { "prompts.md": null } })).toBeUndefined();
  });
});

describe("a skill of this repository", () => {
  it("is hidden from the skills tool until it is named", () => {
    const skill = { name: "n", kinds: ["video-style"], summary: "One thing." };
    const hidden = renderStyleSkill({ ...skill, internal: true }) ?? "";
    expect(parseFrontmatter(hidden)?.metadata).toBeDefined();
    expect(hidden).toContain("\nmetadata:\n  internal: true\n---\n");
    expect(renderStyleSkill(skill)).not.toContain("internal");
  });

  it("is told apart by the entry skill beside its category; anyone else's style stays visible", async () => {
    const repo = await mkdtemp(path.join(os.tmpdir(), "vn-design-repo-"));
    const written = async (entry: boolean) => {
      const root = path.join(repo, entry ? "ours" : "theirs", "skills");
      const pack = path.join(root, "grid", "demo");
      await cp(await makePack(), pack, { recursive: true });
      if (entry) {
        await mkdir(path.join(root, "vn-design"), { recursive: true });
        await writeFile(path.join(root, "vn-design", "SKILL.md"), "x");
      }
      expect(await main(["skill", "md", pack], memoryIo())).toBe(0);
      return readFile(path.join(pack, "SKILL.md"), "utf8");
    };
    expect(await written(true)).toContain("internal: true");
    expect(await written(false)).not.toContain("internal");
    await rm(repo, { recursive: true, force: true });
  });
});

describe("a skill's way to the command line", () => {
  it("is the vn-design skill beside it, never npm", () => {
    const text = renderStyleSkill({ name: "n", kinds: ["video-style"], summary: "One thing." }) ?? "";
    expect(text).toContain("the folder `vn-design` beside this one");
    expect(text).toContain("npx skills add cawcut/vn-design -g");
    expect(text).not.toContain("vn-design@");
  });
});

describe("skill md", () => {
  it("writes SKILL.md from the manifest and reports folders that have none", async () => {
    const pack = await makePack();
    const none = path.dirname(await makePack({ files: { "manifest.json": null } }));
    const io = memoryIo();
    expect(await main(["skill", "md", pack, none], io)).toBe(0);
    const result = JSON.parse(io.out.join(""));
    expect(result.written).toEqual([path.join(pack, "SKILL.md")]);
    expect(result.skipped).toEqual([none]);
    expect(await readFile(path.join(pack, "SKILL.md"), "utf8")).toContain(`name: vn-`);
  });

  it("needs at least one folder", async () => {
    expect(await main(["skill", "md"], memoryIo())).toBe(2);
  });
});
