// src/skill-root.ts
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
var ENTRY_SKILL = "vn-design";
var STYLE_PREFIX = "vn-";
var EFFECT_PREFIX = "vn-effects-";
var NEEDS_ENTRY = `This skill needs \`${ENTRY_SKILL}\``;
function findSkillFile(...file) {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i++) {
    for (const root of [dir, path.join(dir, "skills", ENTRY_SKILL)]) {
      const found = path.join(root, ...file);
      if (existsSync(found)) return found;
    }
    dir = path.dirname(dir);
  }
  return void 0;
}

export {
  ENTRY_SKILL,
  STYLE_PREFIX,
  EFFECT_PREFIX,
  NEEDS_ENTRY,
  findSkillFile
};
