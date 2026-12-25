import { writeFile } from "node:fs/promises";
import path from "node:path";
import { EFFECT_PREFIX, ENTRY_SKILL, NEEDS_ENTRY, STYLE_PREFIX } from "../skill-root.js";
import { exists } from "./files.js";
import { docsOf, hasRecipe } from "./load.js";
import { kindsOf, readManifest } from "./manifest.js";
import type { Json } from "./types.js";

/** The first sentence of a summary takes at most this much of the description, which every agent keeps in view. */
const MAX_SUMMARY = 200;

export interface StyleSkill {
  /** The folder name of the pack. */
  name: string;
  kinds: string[];
  summary: string;
  /** The skill's own version, from its manifest. */
  version?: string;
  /** The file of the pack that says how it is built in its own way. */
  steps?: string;
  /** The category folder, for a pack under skills/<category>/ of this repository. */
  category?: string;
  /** Hidden from the skills tool until it is named, so that installing the repository gives the entry skill only. */
  internal?: boolean;
}

/**
 * The skill name of a pack: `vn-<name>`, `vn-effects-<name>` for effects. A pack in a category folder of this repository
 * is an effect when that folder is `effects`; any other pack when its kind says so. undefined when the folder name holds no
 * letter or digit a skill name allows.
 */
export function styleSkillName(name: string, kinds: string[], category?: string): string | undefined {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) return undefined;
  const effect = category === undefined ? kinds.includes("effects") : category === "effects";
  // a folder that is already named so keeps its name (as install.ts does)
  const full = slug.startsWith(STYLE_PREFIX) ? slug : `${effect ? EFFECT_PREFIX : STYLE_PREFIX}${slug}`;
  // installing a style of that name would replace the entry skill
  return full === ENTRY_SKILL ? `${full}-style` : full;
}

/** What a pack of this kind is used for (the sentence that makes an agent pick the skill) and the guide topic it follows. */
function useOf(name: string, kinds: string[]): { trigger: string; topic: string } {
  if (kinds.includes("clip-slicing")) {
    return { trigger: `Use to cut short clips from a long video in the ${name} way.`, topic: "slice" };
  }
  if (kinds.includes("cover")) return { trigger: `Use to make a video cover in the ${name} style.`, topic: "produce" };
  if (kinds.includes("effects")) return { trigger: `Use to add ${name} effects to a video in VN.`, topic: "produce" };
  return { trigger: `Use for a video in the ${name} style.`, topic: "produce" };
}

/**
 * The end of a long sentence: after its last whole phrase (at a comma, colon or semicolon outside brackets, or before a
 * bracket the limit would leave open), or between two words when such a place would leave less than half the room used.
 */
function cutAtPhrase(sentence: string): string {
  let depth = 0;
  let bracket = 0;
  let phrase = 0;
  let word = 0;
  for (let i = 0; i < MAX_SUMMARY; i++) {
    const c = sentence[i] as string;
    if (c === "(") {
      if (depth++ === 0) bracket = i;
    } else if (c === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0 && c === " ") word = i;
    else if (depth === 0 && ",;:".includes(c) && sentence[i + 1] === " ") phrase = i;
  }
  const whole = Math.max(phrase, depth > 0 ? bracket : 0);
  const end = whole > MAX_SUMMARY / 2 ? whole : word || MAX_SUMMARY;
  return `${sentence.slice(0, end).replace(/[\s,;:.]+$/, "")}.`;
}

/** The first sentence of a summary, on one line. */
function firstSentence(summary: string): string {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: they are what is removed
  const line = summary.replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim();
  const sentence = line.split(/(?<=[.!?]) /)[0] ?? "";
  return sentence.length <= MAX_SUMMARY ? sentence : cutAtPhrase(sentence);
}

/** The SKILL.md that makes a pack folder an installable skill; undefined when the folder name gives no skill name. */
export function renderStyleSkill(skill: StyleSkill): string | undefined {
  const name = styleSkillName(skill.name, skill.kinds, skill.category);
  if (!name) return undefined;
  const { trigger, topic } = useOf(skill.name, skill.kinds);
  const summary = firstSentence(skill.summary) || `VN Design skill ${skill.name}.`;
  const metadata = [
    skill.internal ? "  internal: true\n" : "",
    skill.version ? `  version: ${JSON.stringify(skill.version)}\n` : "",
  ].join("");
  // a JSON string is a quoted YAML scalar: quotes and colons in the summary cannot break the frontmatter
  return `---
name: ${name}
description: ${JSON.stringify(`${summary} ${trigger}`)}
${metadata ? `metadata:\n${metadata}` : ""}---

${NEEDS_ENTRY}. Do these steps in order.

1. Read the \`vn-design\` skill (the folder \`vn-design\` beside this one): it says how to run the \`vn-design\` command line. If it
   is not installed, ask the user, then run \`npx skills add cawcut/vn-design -g\`.
2. Run \`vn-design guide ${topic}\` and follow it. For its summary and the list of its documents run
   \`vn-design skill brief <this folder> --format text\`.
${skill.steps ? `3. Its own steps are in \`${skill.steps}\` in this folder: read it before you build.\n` : ""}`;
}

/** Its flow file (manifest.docs.flow, else flow.md); else its prompts, for a pack with no build recipe. */
async function ownSteps(dir: string, manifest: Json): Promise<string | undefined> {
  const flow = (await docsOf(dir, manifest.docs)).find((d) => d.key === "flow")?.path;
  if (flow) return flow;
  if (await exists(path.join(dir, "flow.md"))) return "flow.md";
  return !hasRecipe(manifest) && (await exists(path.join(dir, "prompts.md"))) ? "prompts.md" : undefined;
}

/** The SKILL.md a pack folder should have, from its manifest; undefined without a usable manifest or name. */
export async function styleSkillText(dir: string): Promise<string | undefined> {
  const { manifest } = await readManifest(dir);
  if (!manifest) return undefined;
  const full = path.resolve(dir);
  const parent = path.dirname(full);
  const root = path.dirname(parent);
  const category = path.basename(root) === "skills" ? path.basename(parent) : undefined;
  return renderStyleSkill({
    name: path.basename(full),
    category,
    // only beside this repository's entry skill: a style someone else shares must show without being named
    internal: category !== undefined && (await exists(path.join(root, ENTRY_SKILL, "SKILL.md"))),
    kinds: kindsOf(manifest),
    summary: typeof manifest.summary === "string" ? manifest.summary : "",
    version: typeof manifest.version === "string" ? manifest.version : undefined,
    steps: await ownSteps(full, manifest),
  });
}

/** Write that SKILL.md. false when there is none to write. */
export async function writeStyleSkill(dir: string): Promise<boolean> {
  const text = await styleSkillText(dir);
  if (!text) return false;
  await writeFile(path.join(dir, "SKILL.md"), text);
  return true;
}
