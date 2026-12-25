import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The entry skill (skills/vn-design): the one installed when no name is given. */
export const ENTRY_SKILL = "vn-design";

/** What the skill of every style starts with, and what the skill of an effects style starts with. */
export const STYLE_PREFIX = "vn-";
export const EFFECT_PREFIX = "vn-effects-";
/** Said by the SKILL.md of every skill that runs on vn-design: not every `vn-` skill does. */
export const NEEDS_ENTRY = `This skill needs \`${ENTRY_SKILL}\``;

/**
 * A file of the vn-design skill's folder, looked for upwards from this code: the bundle in the skill's scripts/ has it
 * two or three folders up, a clone (src/ or dist/) under skills/vn-design. undefined when neither is there.
 */
export function findSkillFile(...file: string[]): string | undefined {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i++) {
    for (const root of [dir, path.join(dir, "skills", ENTRY_SKILL)]) {
      const found = path.join(root, ...file);
      if (existsSync(found)) return found;
    }
    dir = path.dirname(dir);
  }
  return undefined;
}
