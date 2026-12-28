import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import "../src/commands.js";
import { main } from "../src/cli/main.js";
import { checkSkill, parseFrontmatter, toolsNamed } from "../src/guard/skills.js";
import { listFiles } from "../src/pack/files.js";
import { memoryIo } from "./helpers/io.js";
import { sampleSkillDirs } from "./helpers/pack.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const doc = (front: string) => `---\n${front}\n---\n\n# Body\n`;
const good = doc(
  [
    "name: vn-design-produce",
    "description: Make a video from a skill. Use vn-design-refine to change an existing project.",
    "vn:",
    "  kinds: [video-style]",
    "  tools: [create_project, add_overlay, preview_frames, get_job, search_resources]",
    "  may_spend_credits: false",
    "  may_upload_media: true",
    "  needs: [node]",
  ].join("\n"),
);

const guide = path.join(root, "skills", "vn-design", "guide");

describe("parseFrontmatter", () => {
  it("reads scalars, nested maps, inline lists and booleans", () => {
    expect(parseFrontmatter(good)).toEqual({
      name: "vn-design-produce",
      description: "Make a video from a skill. Use vn-design-refine to change an existing project.",
      vn: {
        kinds: ["video-style"],
        tools: ["create_project", "add_overlay", "preview_frames", "get_job", "search_resources"],
        may_spend_credits: false,
        may_upload_media: true,
        needs: ["node"],
      },
    });
  });

  it("returns null without a frontmatter block", () => {
    expect(parseFrontmatter("# No frontmatter\n")).toBeNull();
  });
});

describe("checkSkill", () => {
  it("accepts a valid skill", () => {
    expect(checkSkill("vn-design-produce", good)).toEqual([]);
  });

  it("reports each problem", () => {
    const bad = doc(
      [
        "name: other",
        "description: ",
        "vn:",
        "  kinds: [ads]",
        "  tools: [make_it_pop]",
        "  may_spend_credits: maybe",
        "  needs: [python]",
      ].join("\n"),
    );
    expect(checkSkill("vn-design-produce", bad)).toEqual([
      "name must equal the folder name vn-design-produce",
      "description must be 1-1024 characters",
      "vn.kinds: unknown kind ads",
      "vn.tools: make_it_pop is not a VN tool vn-design supports",
      "vn.may_spend_credits must be true or false",
      "vn.may_upload_media must be true or false",
      "vn.needs: unknown requirement python (known: node, ffmpeg)",
    ]);
  });

  it("lets a skill list the tools that only measure", () => {
    const text = [
      "---",
      "name: vn-design-pack-making",
      "description: Make a skill.",
      "vn:",
      "  kinds: [video-style]",
      "  tools: [extract_frame, detect_scenes, analyze_audio, transcribe_media]",
      "  may_spend_credits: true",
      "  may_upload_media: true",
      "  needs: [node, ffmpeg]",
      "---",
      "# x",
    ].join("\n");
    expect(checkSkill("vn-design-pack-making", text)).toEqual([]);
  });

  it("lets a skill list VN's 3D tools", () => {
    const text = good.replace("get_job, search_resources", "add_3d_build, update_3d_build, export_3d_build");
    expect(checkSkill("vn-design-produce", text)).toEqual([]);
  });

  it("tools the references use must be listed too, and every reference must be linked", () => {
    const refs = [
      { name: "produce.md", text: "Call `set_animation` for each cell." },
      { name: "extra.md", text: "Nothing to see." },
    ];
    const guide = "See references/produce.md.";
    expect(checkSkill("vn-design-produce", good, refs, guide)).toEqual([
      "vn.tools: set_animation is used in references/produce.md but not listed",
      "references/extra.md is not mentioned in GUIDE.md",
    ]);
    // Without the tool call in the first file, and without the unlinked one, nothing is left to report.
    expect(checkSkill("vn-design-produce", good, [{ name: "produce.md", text: "No tools here." }], guide)).toEqual([]);
  });

  it("checks the guide beside the skill: its tools, and that it names every reference", () => {
    const refs = [{ name: "produce.md", text: "Nothing." }];
    expect(checkSkill("vn-design-produce", good, refs, "Call `set_animation`.")).toEqual([
      "vn.tools: set_animation is used in GUIDE.md but not listed",
      "references/produce.md is not mentioned in GUIDE.md",
    ]);
  });

  it("the guide has a reference file for each mode", async () => {
    // what is vendored inside it is checked by `runGuard`: licence, SOURCE.md, the index, no SKILL.md
    const dir = guide;
    const text = await readFile(path.join(root, "skills", "vn-design", "SKILL.md"), "utf8");
    const routes = await readFile(path.join(dir, "GUIDE.md"), "utf8");
    // the frontmatter is the entry skill's alone: a second copy would drift from it
    expect(parseFrontmatter(routes)).toBeNull();
    const names = (await readdir(path.join(dir, "references"))).filter((n) => n.endsWith(".md")).sort();
    expect(names).toEqual([
      "cawcut.md",
      "craft.md",
      "create.md",
      "effects-skills.md",
      "explain.md",
      "make-skill.md",
      "produce.md",
      "recreate.md",
      "refine.md",
      "slice.md",
      "vendor.md",
      "vn-3d-builds.md",
      "vn-constraints.md",
      "vn-native.md",
      "vn-svg.md",
      "work.md",
    ]);
    const refs = await Promise.all(
      names.map(async (name) => ({ name, text: await readFile(path.join(dir, "references", name), "utf8") })),
    );
    expect(checkSkill("vn-design", text, refs, routes)).toEqual([]);
    // One description covers the three things a user asks for.
    const description = String(parseFrontmatter(text)?.description);
    for (const phrase of [
      "skill",
      "an idea",
      "a script or an outline",
      "existing VN project",
      "reference video",
      "one-to-one remake",
      "long video",
    ]) {
      expect(description).toContain(phrase);
    }
    // The repository's own frontmatter reader gives the description back as written, with no escapes in it.
    expect(description).not.toContain("\\");
  });

  it("offers a skill once the video is done, except when the video was made from a skill", async () => {
    const offered = async (name: string) =>
      (await readFile(path.join(guide, "references", name), "utf8")).includes("make-skill.md");
    for (const name of ["create.md", "slice.md", "explain.md"]) expect(await offered(name), name).toBe(true);
    expect(await offered("produce.md")).toBe(false);
  });
});

describe("the slicing reference", () => {
  const read = (rel: string) => readFile(path.join(guide, rel), "utf8");

  it("is routed from GUIDE.md and names the three slice commands and both modes", async () => {
    const skill = await read("GUIDE.md");
    expect(skill).toContain("references/slice.md");
    const slice = await read("references/slice.md");
    for (const word of [
      "slice candidates",
      "slice check",
      "slice captions",
      "--mode single-project",
      "project_limit_reached",
      "trim_media",
      "rules.json",
    ]) {
      expect(slice).toContain(word);
    }
  });

  it("the commands it names exist", async () => {
    for (const c of ["candidates", "check", "captions"]) {
      const io = memoryIo();
      expect(await main(["slice", c], io)).toBe(2);
      expect(io.err.join("")).not.toContain("unknown command");
    }
  });

  it("never tells the agent to delete a project to make room", async () => {
    const slice = await read("references/slice.md");
    expect(slice).toMatch(/never (delete|trash)/i);
    expect(slice).not.toContain("trash_project");
  });
});

describe("the explainer reference", () => {
  const read = (rel: string) => readFile(path.join(guide, rel), "utf8");

  it("is routed from GUIDE.md and names the commands and the quote", async () => {
    expect(await read("GUIDE.md")).toContain("references/explain.md");
    const explain = await read("references/explain.md");
    for (const word of [
      "explain sentences",
      "explain pages",
      "explain captions",
      "analyze timing",
      "generate_tts",
      "quote",
      "seq.tts_twice",
      "transition",
    ]) {
      expect(explain).toContain(word);
    }
  });

  it("never calls the product courseware in the description", async () => {
    const description = String(parseFrontmatter(await read("../SKILL.md"))?.description);
    expect(description.toLowerCase()).not.toContain("courseware");
  });

  it("the commands it names exist", async () => {
    for (const c of ["sentences", "pages", "captions"]) {
      const io = memoryIo();
      expect(await main(["explain", c], io)).toBe(2);
      expect(io.err.join("")).not.toContain("unknown command");
    }
  });

  it("does not promise what VN cannot do", async () => {
    const explain = (await read("references/explain.md")).toLowerCase();
    for (const limit of ["no chart", "one narration", "pdf"]) expect(explain).toContain(limit);
  });
});

describe("command line version", () => {
  it("reports the package version", async () => {
    const io = memoryIo();
    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    expect(await main(["--version"], io)).toBe(0);
    expect(JSON.parse(io.out.join(""))).toEqual({ version: pkg.version });
  });
});

describe("the way to get the command line", () => {
  // a name nobody has published must never be fetched: whoever registers it would run code on the user's computer
  it("is never npm: no skill, guide or document says to fetch vn-design from there", async () => {
    const docs = ["README.md", "CONTRIBUTING.md", "SECURITY.md", "SUPPORT.md", "docs/cli.md", "docs/sample-skills.md"];
    const skills = (await listFiles(path.join(root, "skills")))
      .filter((f) => f.rel.endsWith(".md"))
      .map((f) => path.join("skills", f.rel));
    expect(skills.length).toBeGreaterThan(100);
    for (const file of [...docs, ...skills]) {
      const text = await readFile(path.join(root, file), "utf8");
      expect(text, file).not.toMatch(/vn-design@|npm (install|i) -g vn-design/);
    }
  });
});

describe("the entry skill", () => {
  const TOPICS = ["create", "refine", "slice", "explain", "recreate", "make-skill", "effects-skills"];
  const skills = path.join(root, "skills");

  it("is the one skill at the top of skills/; the styles are one level further down, in their categories", async () => {
    const top = (await readdir(skills)).filter((name) => existsSync(path.join(skills, name, "SKILL.md")));
    expect(top).toEqual(["vn-design"]);
  });

  // `npx skills add cawcut/vn-design -g` installs every skill it shows without asking when an agent runs it
  it("is the only skill the skills tool shows: every other one is hidden until it is named", async () => {
    const files = (await listFiles(skills)).map((f) => f.rel).filter((f) => path.basename(f) === "SKILL.md");
    const shown: string[] = [];
    for (const f of files) {
      const fm = parseFrontmatter(await readFile(path.join(skills, f), "utf8"));
      const metadata = fm?.metadata as { internal?: unknown } | undefined;
      if (String(metadata?.internal) !== "true") shown.push(f);
    }
    // one for each sample skill, and the entry skill
    expect(files).toHaveLength((await sampleSkillDirs()).length + 1);
    expect(shown).toEqual(["vn-design/SKILL.md"]);
  });

  it("has valid frontmatter, reaches every task through the guide and lists the tools those tasks name", async () => {
    const text = await readFile(path.join(skills, "vn-design", "SKILL.md"), "utf8");
    expect(checkSkill("vn-design", text)).toEqual([]);
    expect(text).toContain("scripts/vn-design.mjs");
    expect(text).toContain("vn-design guide");
    const tools = (parseFrontmatter(text)?.vn as { tools: string[] } | undefined)?.tools;
    const routes = await readFile(path.join(guide, "GUIDE.md"), "utf8");
    for (const topic of TOPICS) {
      expect(routes, topic).toContain(`references/${topic}.md`);
      expect(await main(["guide", topic], memoryIo()), topic).toBe(0);
      const reference = await readFile(path.join(guide, "references", `${topic}.md`), "utf8");
      for (const tool of toolsNamed(reference)) expect(tools, `${topic}: ${tool}`).toContain(tool);
    }
  });
});
