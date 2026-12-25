import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { guideRoot } from "../src/guide/guide.js";
import { runCli as run } from "./helpers/cli.js";

describe("guide", () => {
  it("prints the guide with its folder first and without frontmatter", async () => {
    const r = await run(["guide"]);
    expect(r.code).toBe(0);
    expect(r.out.split("\n")[0]).toBe(`Files named in this guide are relative to ${guideRoot()}`);
    expect(r.out).not.toContain("may_spend_credits");
    expect(r.out).toContain("# vn-design");
  });

  it("prints a topic and a nested topic", async () => {
    for (const topic of ["work", "spec/skill-spec"]) {
      const r = await run(["guide", topic]);
      expect(r.code, topic).toBe(0);
      expect(r.out.split("\n")[0], topic).toContain(guideRoot());
    }
  });

  it.each([
    ["produce", "references", "vn-constraints.md"],
    ["formats/skill-files", "references/formats", "../spec/skill-spec.md"],
  ])("tells an agent reading %s the folder its file names start from", async (topic, folder, named) => {
    const dir = path.join(guideRoot(), ...folder.split("/"));
    const first = (await run(["guide", topic])).out.split("\n")[0];
    expect(first).toBe(`Files named here are relative to ${dir} (vendor/ paths: relative to ${guideRoot()})`);
    expect(existsSync(path.join(dir, named))).toBe(true);
  });

  it.each(["nope", "../GUIDE", "..\\GUIDE", "/etc/hosts", "spec/../../GUIDE"])("refuses %s", async (topic) => {
    const r = await run(["guide", topic]);
    expect(r.code).toBe(2);
    expect(r.err).toContain("unknown guide topic");
  });
});
