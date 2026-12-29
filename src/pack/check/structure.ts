import path from "node:path";
import { isDir } from "../files.js";
import { variantsOf } from "../load.js";
import { kindsOf } from "../manifest.js";
import {
  INPUT_TYPES,
  includes,
  isObject,
  type Json,
  KIND_DIRS,
  KNOWN_KINDS,
  nonEmpty,
  type PackKind,
  type Problem,
  VN_LISTS,
  VN_PLATFORMS,
} from "../types.js";

function checkKind(m: Json): Problem[] {
  const kind = m.kind;
  if (!Array.isArray(kind) || kind.length === 0)
    return [{ rule: "kind.invalid", message: "kind must be a non-empty list" }];
  return kind
    .filter((k) => !includes(KNOWN_KINDS, k))
    .map((k) => ({ rule: "kind.unknown", message: `unknown kind: ${String(k)} (known: ${KNOWN_KINDS.join(", ")})` }));
}

/** vn.min_version is one version text, or an object with a version for each platform: { "windows": "...", "macos": "..." }. */
function minVersionProblems(v: unknown): string[] {
  if (typeof v === "string") return nonEmpty(v) ? [] : ["vn.min_version must be filled in"];
  if (!isObject(v) || Object.keys(v).length === 0) return ["vn.min_version must be filled in"];
  return Object.entries(v).flatMap(([platform, version]) => {
    if (!includes(VN_PLATFORMS, platform)) {
      return [`vn.min_version has an unknown platform: ${platform} (known: ${VN_PLATFORMS.join(", ")})`];
    }
    return nonEmpty(version) ? [] : [`vn.min_version.${platform} must be filled in`];
  });
}

function checkVn(m: Json): Problem[] {
  const vn = m.vn;
  if (!isObject(vn)) return [{ rule: "vn.missing", message: "vn block missing" }];
  const problems: Problem[] = [];
  for (const message of minVersionProblems(vn.min_version)) problems.push({ rule: "vn.min_version", message });
  if (!("verified_on" in vn))
    problems.push({ rule: "vn.verified_on", message: "vn.verified_on missing (use null while untested)" });
  for (const key of VN_LISTS) {
    if (!Array.isArray(vn[key]))
      problems.push({ rule: "vn.list", message: `vn.${key} must be a list (empty if none)` });
  }
  return problems;
}

function checkInputs(m: Json): Problem[] {
  const inputs = m.inputs;
  if (!Array.isArray(inputs)) {
    return [
      {
        rule: "inputs.not_list",
        message: "inputs must be a list (empty if the skill has no replaceable inputs)",
      },
    ];
  }
  const styles = variantsOf(m.variants).map((v) => v.id);
  return inputs.flatMap((item, i): Problem[] => {
    if (!isObject(item) || !["id", "role", "type"].every((k) => item[k])) {
      return [{ rule: "inputs.item", message: `inputs[${i}] needs id, role and type` }];
    }
    const only = item.variants;
    if (only === undefined) return [];
    const known = Array.isArray(only) && only.length > 0 && only.every((id) => styles.includes(id));
    return known
      ? []
      : [{ rule: "inputs.variants", message: `inputs[${i}].variants: must list ids of manifest.variants` }];
  });
}

/** Warnings on input types the spec does not know (a misspelt type would be read as text). */
export function checkInputTypes(m: Json): Problem[] {
  const inputs = Array.isArray(m.inputs) ? m.inputs : [];
  return inputs.flatMap((item, i): Problem[] =>
    isObject(item) && item.type && !includes(INPUT_TYPES, item.type)
      ? [
          {
            rule: "inputs.type",
            message: `inputs[${i}].type: unknown type ${String(item.type)} (known: ${INPUT_TYPES.join(", ")}); it is read as text`,
          },
        ]
      : [],
  );
}

function checkCawcut(m: Json): Problem[] {
  const c = m.cawcut;
  if (!isObject(c) || typeof c.enabled !== "boolean") {
    return [{ rule: "cawcut.enabled", message: "cawcut.enabled must be true or false" }];
  }
  const refs = c.references ?? [];
  return Array.isArray(refs) ? [] : [{ rule: "cawcut.references", message: "cawcut.references must be a list" }];
}

/** Rules on the pack's declared structure: kind, vn block, inputs, CawCut layer, required folders. */
export async function checkStructure(packDir: string, m: Json, assets: Json[]): Promise<Problem[]> {
  const problems = [...checkKind(m), ...checkVn(m), ...checkInputs(m), ...checkCawcut(m)];
  if (!(await isDir(path.join(packDir, "tokens")))) {
    problems.push({ rule: "tokens.folder_missing", message: "missing folder: tokens/ (design tokens)" });
  }
  for (const k of kindsOf(m)) {
    const dir = KIND_DIRS[k as PackKind];
    if (dir && !(await isDir(path.join(packDir, dir)))) {
      problems.push({ rule: "kind.folder_missing", message: `missing folder: ${dir}/ (needed by kind ${k})` });
    }
  }
  const allowed: readonly unknown[] = [...KNOWN_KINDS, "core"];
  for (const a of assets) {
    if ("module" in a && !allowed.includes(a.module)) {
      problems.push({
        rule: "asset.module_unknown",
        message: `unknown module on asset ${String(a.path)}: ${String(a.module)}`,
      });
    }
  }
  return problems;
}
