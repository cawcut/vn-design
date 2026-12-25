import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { listFiles } from "../src/pack/files.js";
import { ENTRY_SKILL } from "../src/skill-root.js";
import { sampleSkillDirs } from "./helpers/pack.js";

// A skill is installed on its own, as a folder beside the other installed skills
const skills = path.resolve(import.meta.dirname, "..", "skills");
const TEXT = /\.(md|json|py|js|mjs)$/;

// tests run from the repository only
const textFiles = async (dir: string): Promise<string[]> =>
  (await listFiles(dir)).filter((f) => TEXT.test(f.rel) && !f.rel.split("/").includes("tests")).map((f) => f.abs);

const skillFolders = await sampleSkillDirs();

describe("a skill installed on its own", () => {
  it("refers to no file outside its folder, but the vn-design skill beside it", async () => {
    const broken: string[] = [];
    for (const skill of skillFolders) {
      for (const file of await textFiles(skill)) {
        const text = await readFile(file, "utf8");
        for (const [reference] of text.matchAll(/(?:\.\.\/)+[\w./-]*/g)) {
          if (reference.startsWith(`../${ENTRY_SKILL}/`)) continue;
          const target = path.resolve(path.dirname(file), reference);
          if (target !== skill && !target.startsWith(skill + path.sep))
            broken.push(`${path.relative(skills, file)}: ${reference}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("gives no command to copy that needs vn-design on the PATH", async () => {
    const commands: string[] = [];
    for (const skill of skillFolders) {
      const readme = await readFile(path.join(skill, "README.md"), "utf8").catch(() => "");
      for (const line of readme.split("\n")) {
        if (/^\s*vn-design /.test(line)) commands.push(`${path.basename(skill)}: ${line.trim()}`);
      }
    }
    expect(commands).toEqual([]);
  });
});
