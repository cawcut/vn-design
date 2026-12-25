import { readFile } from "node:fs/promises";
import path from "node:path";
import { UsageError } from "../cli/errors.js";
import { listFiles } from "../pack/files.js";
import { findSkillFile } from "../skill-root.js";

/** The guide/ folder of the vn-design skill. */
export function guideRoot(): string {
  const file = findSkillFile("guide", "GUIDE.md");
  if (!file) throw new UsageError("the guide was not found: reinstall the vn-design skill");
  return path.dirname(file);
}

/** Topic name (`work`, `spec/skill-spec`) of every markdown file under references/. */
async function topics(references: string): Promise<string[]> {
  return (await listFiles(references)).filter((f) => f.rel.endsWith(".md")).map((f) => f.rel.slice(0, -".md".length));
}

/**
 * The guide or one of its topics, as an agent reads it: the folder its relative file names start from, then the text.
 * A topic is looked up in the list of files, so it can never name a file outside references/.
 */
export async function readGuide(topic?: string): Promise<string> {
  const root = guideRoot();
  let file = path.join(root, "GUIDE.md");
  if (topic !== undefined) {
    const known = await topics(path.join(root, "references"));
    if (!known.includes(topic)) throw new UsageError(`unknown guide topic: ${topic} (known: ${known.join(", ")})`);
    file = path.join(root, "references", ...`${topic}.md`.split("/"));
  }
  const text = await readFile(file, "utf8");
  // a topic names its neighbours bare (`vn-constraints.md`), so its names start from its own folder
  const header =
    topic === undefined
      ? `Files named in this guide are relative to ${root}`
      : `Files named here are relative to ${path.dirname(file)} (vendor/ paths: relative to ${root})`;
  return `${header}\n${text}`;
}
