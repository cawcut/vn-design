import path from "node:path";
import { inspectRecipe } from "../../recipe/check.js";
import { isPackJsonPath, readJson } from "../files.js";
import { inputsFor, loadPack } from "../load.js";
import { isObject, type Json, type Problem } from "../types.js";

const problem = (message: string): Problem => ({ rule: "build.invalid", message });
const ID = /^[a-z0-9][a-z0-9-]*$/;

/**
 * The variants of a pack (manifest.variants): a list of { id, use, build } where build is a recipe file in the pack.
 * A pack has variants or a build block, not both; every recipe is checked as a build block is.
 */
export async function checkVariants(
  packDir: string,
  manifest: Json,
): Promise<{ problems: Problem[]; warnings: Problem[] }> {
  const raw = manifest.variants;
  const warnings: Problem[] = [];
  if (raw === undefined) return { problems: [], warnings };
  if (!Array.isArray(raw) || raw.length === 0) {
    return { problems: [problem("variants: must be a list of { id, use, build }")], warnings };
  }
  const problems: Problem[] = [];
  if (manifest.build !== undefined) problems.push(problem("variants: a skill has variants or a build block, not both"));
  const seen = new Set<string>();
  // the tokens and presets a recipe refers to are shared by every variant; so are the inputs that name no styles
  const base = await loadPack(packDir);
  for (const [i, v] of raw.entries()) {
    const at = `variants[${i}]`;
    if (!isObject(v)) {
      problems.push(problem(`${at}: must be { id, use, build }`));
      continue;
    }
    const { id, use, build } = v;
    if (typeof id !== "string" || !ID.test(id)) {
      problems.push(problem(`${at}.id: must be lower case letters, digits and dashes`));
    } else if (seen.has(id)) {
      problems.push(problem(`${at}.id: ${id} is used twice`));
    } else {
      seen.add(id);
    }
    if (typeof use !== "string" || use.trim() === "") {
      problems.push(problem(`${at}.use: must say in a sentence when to use this style`));
    }
    if (typeof build !== "string" || !isPackJsonPath(build)) {
      problems.push(problem(`${at}.build: must be a .json file inside the skill, such as builds/${String(id)}.json`));
      continue;
    }
    // the recipe is read from the entry's own file, so that a repeated id does not hide a problem in its recipe
    const recipe = await readJson(path.join(packDir, ...build.split("/")));
    if (!isObject(recipe)) {
      problems.push(problem(`${at}.build: ${build} is missing or is not a JSON object`));
      continue;
    }
    // a dry run borrows the example facts of this style (example/<style>/facts.<stage>.json) before the shared ones
    const own = { ...base, variant: String(id), inputs: inputsFor(base.inputs, String(id)) };
    const found = inspectRecipe(own, recipe);
    const named = (message: string) => `variant ${String(id)}: ${message}`;
    problems.push(...found.problems.map((p) => problem(named(p.message))));
    warnings.push(...found.warnings.map((p) => ({ ...p, message: named(p.message) })));
  }
  return { problems, warnings };
}
