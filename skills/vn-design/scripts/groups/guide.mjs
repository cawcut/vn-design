import {
  findSkillFile
} from "../chunks/skill-root.mjs";
import {
  listFiles
} from "../chunks/pack-files.mjs";
import {
  parseCommandArgs
} from "../chunks/cli-args.mjs";
import {
  UsageError,
  registerCommand
} from "../chunks/cli-main.mjs";

// src/guide/guide.ts
import { readFile } from "node:fs/promises";
import path from "node:path";
function guideRoot() {
  const file = findSkillFile("guide", "GUIDE.md");
  if (!file) throw new UsageError("the guide was not found: reinstall the vn-design skill");
  return path.dirname(file);
}
async function topics(references) {
  return (await listFiles(references)).filter((f) => f.rel.endsWith(".md")).map((f) => f.rel.slice(0, -".md".length));
}
async function readGuide(topic) {
  const root = guideRoot();
  let file = path.join(root, "GUIDE.md");
  if (topic !== void 0) {
    const known = await topics(path.join(root, "references"));
    if (!known.includes(topic)) throw new UsageError(`unknown guide topic: ${topic} (known: ${known.join(", ")})`);
    file = path.join(root, "references", ...`${topic}.md`.split("/"));
  }
  const text = await readFile(file, "utf8");
  const header = topic === void 0 ? `Files named in this guide are relative to ${root}` : `Files named here are relative to ${path.dirname(file)} (vendor/ paths: relative to ${root})`;
  return `${header}
${text}`;
}

// src/guide/commands.ts
registerCommand(
  "guide",
  async (args) => {
    const { positionals } = parseCommandArgs(args, {}, args.length ? 1 : 0);
    const text = await readGuide(positionals[0]);
    return { exit: 0, result: { text }, text };
  },
  { defaultFormat: "text" }
);
