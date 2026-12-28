import {
  inspectRecipe
} from "./recipe-check.mjs";
import {
  checkDataFiles
} from "./pack-data.mjs";
import {
  auditSvgPath
} from "./svg-files.mjs";
import {
  docsOf,
  hasRecipe,
  inputsFor,
  kindsOf,
  loadPack,
  normalizeAssetPath,
  readManifest,
  specVersion,
  usesCawcut,
  variantsOf
} from "./pack-load.mjs";
import {
  EFFECT_PREFIX,
  ENTRY_SKILL,
  NEEDS_ENTRY,
  STYLE_PREFIX
} from "./skill-root.mjs";
import {
  INPUT_TYPES,
  KIND_DIRS,
  KNOWN_KINDS,
  REQUIRED_DOCS,
  RIGHTS,
  SUPPORTED_SPEC_VERSIONS,
  VN_LISTS,
  VN_PLATFORMS,
  includes,
  isObject,
  nonEmpty
} from "./pack-types.mjs";
import {
  MAX_SCAN_BYTES,
  emptyTopFolders,
  exists,
  isDir,
  isPackJsonPath,
  listFiles,
  readJson
} from "./pack-files.mjs";

// src/pack/check/index.ts
import path6 from "node:path";

// src/pack/check/base.ts
import path from "node:path";
async function checkDocs(packDir) {
  const problems = [];
  for (const doc of REQUIRED_DOCS) {
    if (doc === "manifest.json") continue;
    if (!await exists(path.join(packDir, doc)))
      problems.push({ rule: "docs.missing", message: `missing doc: ${doc}` });
  }
  return problems;
}
async function checkAssets(packDir, assets) {
  const problems = [];
  for (const asset of assets) {
    const raw = asset.path;
    if (typeof raw !== "string" || raw === "") {
      problems.push({ rule: "asset.no_path", message: "asset without a path" });
      continue;
    }
    const rel = normalizeAssetPath(raw);
    if (rel === null) {
      problems.push({ rule: "asset.outside_pack", message: `asset path outside the skill: ${raw}` });
      continue;
    }
    if (!await exists(path.join(packDir, rel)))
      problems.push({ rule: "asset.missing_file", message: `missing file: ${raw}` });
    if (!RIGHTS.includes(asset.rights)) {
      problems.push({ rule: "asset.rights_unset", message: `rights not set: ${raw}` });
    }
    if (rel.startsWith("reusable/") && asset.rights === "reference-only") {
      problems.push({
        rule: "asset.reference_only_in_reusable",
        message: `reference-only asset inside reusable/: ${raw}`
      });
    }
  }
  return problems;
}
function generationPaths(assets) {
  return assets.filter((a) => a.for_generation && typeof a.path === "string" && a.path).map((a) => a.path);
}
function checkGeneration(manifest, gen) {
  if (usesCawcut(manifest) || gen.length === 0) return [];
  return [
    {
      rule: "generation.disabled",
      message: `the CawCut layer is disabled but ${gen.length} assets are marked for_generation (expected 0)`
    }
  ];
}

// src/pack/check/native.ts
import path2 from "node:path";
async function checkReusableSvgs(packDir) {
  const dir = path2.join(packDir, "reusable");
  if (!await isDir(dir)) return { problems: [], warnings: [] };
  const report = await auditSvgPath(dir);
  const of = (file, x) => ({
    rule: "svg.audit",
    message: `reusable/${file}: ${x.message} [${x.rule}]`
  });
  return {
    problems: report.files.flatMap((f) => f.problems.map((x) => of(f.file, x))),
    warnings: report.files.flatMap((f) => f.warnings.map((x) => of(f.file, x)))
  };
}

// src/pack/check/public.ts
import { readFile, stat } from "node:fs/promises";
import path3 from "node:path";

// src/util/text-rules.ts
var USER_PATH = /(?:[A-Za-z]:(?:\\{1,2}|\/)[Uu][Ss][Ee][Rr][Ss](?:\\{1,2}|\/)|\/Users\/|\/home\/)(?!<|\.\.\.|\$|example\b|user\b)[A-Za-z0-9._-]+/;
var CJK = /[\u2e80-\u2fdf\u3000-\u30ff\u3200-\u33ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef\u{20000}-\u{2fa1f}]/u;
var OTHER_SCRIPT = /[\u0370-\u03ff\u0400-\u052f\u0530-\u058f\u0590-\u05ff\u0600-\u077f\u0780-\u07bf\u0900-\u0dff\u0e00-\u109f\u10a0-\u10ff\u1100-\u11ff\u1200-\u139f\u1780-\u18af\u3100-\u312f\ua000-\ua4cf]/;
var OTHER_SCRIPT_EXCEPT_GREEK = new RegExp(OTHER_SCRIPT.source.replace("\\u0370-\\u03ff", ""));

// src/pack/check/public.ts
var TEXT_SUFFIXES = /* @__PURE__ */ new Set([".md", ".json", ".txt", ".yaml", ".yml"]);
var SIGNED_URL = /X-Amz-|[?&]Signature=|[?&]Expires=|[?&]token=/i;
var CONTENT_SUFFIXES = /* @__PURE__ */ new Set([
  ...TEXT_SUFFIXES,
  ".py",
  ".svg",
  ".srt",
  ".vtt",
  ".csv",
  ".js",
  ".mjs",
  ".ts",
  ".sh"
]);
var lineWhere = (text, test) => text.split(/\r?\n/).findIndex(test) + 1;
function isEnglish(source) {
  const language = isObject(source) && typeof source.language === "string" ? source.language.trim().toLowerCase() : "en";
  return language === "" || language === "en" || language.startsWith("en-");
}
var isOtherScript = (text) => CJK.test(text) || OTHER_SCRIPT_EXCEPT_GREEK.test(text);
function textProblems(rel, text, english) {
  const problems = [];
  if (TEXT_SUFFIXES.has(path3.extname(rel).toLowerCase()) && SIGNED_URL.test(text)) {
    problems.push({ rule: "public.signed_url", message: `possible signed URL in ${rel}` });
  }
  if (USER_PATH.test(text)) {
    problems.push({
      rule: "public.user_path",
      message: `absolute user path in ${rel}:${lineWhere(text, (l) => USER_PATH.test(l))}: use a placeholder or a path inside the skill`
    });
  }
  if (english && isOtherScript(text)) {
    problems.push({
      rule: "public.non_english",
      message: `non-English text in ${rel}:${lineWhere(text, isOtherScript)}: a skill in English has no other script (set "language" in source/source.json if it is not)`
    });
  }
  return problems;
}
var READ_AT_ONCE = 32;
async function scanText(packDir, english) {
  const files = (await listFiles(packDir)).filter(
    (f) => CONTENT_SUFFIXES.has(path3.extname(f.rel).toLowerCase()) && path3.basename(f.rel) !== "local.json"
  );
  const problems = [];
  for (let i = 0; i < files.length; i += READ_AT_ONCE) {
    const batch = await Promise.all(
      files.slice(i, i + READ_AT_ONCE).map(
        async (f) => (await stat(f.abs)).size > MAX_SCAN_BYTES ? [] : textProblems(f.rel, await readFile(f.abs, "utf8"), english)
      )
    );
    problems.push(...batch.flat());
  }
  return problems;
}
async function checkPublic(packDir, m, assets) {
  const problems = [];
  const source = await readJson(path3.join(packDir, "source", "source.json"));
  if (isObject(source) && typeof source.original_file === "string" && /[\\/]/.test(source.original_file)) {
    problems.push({
      rule: "public.source_path",
      message: "source/source.json: original_file must be a file name, not a path"
    });
  }
  for (const a of assets) {
    if (a.rights === "reference-only") {
      problems.push({
        rule: "public.reference_only",
        message: `reference-only asset in a public skill: ${String(a.path ?? "?")}`
      });
    }
  }
  for (const key of ["cawcut_workflows", "cawcut_apps"]) {
    if (m[key]) {
      problems.push({
        rule: "public.manifest_private_ids",
        message: `private ids in manifest: ${key} (move to local.json, name published apps instead)`
      });
    }
  }
  for (const a of assets) {
    if (a.cawcut_asset_id) {
      problems.push({
        rule: "public.asset_private_id",
        message: `private id on asset: cawcut_asset_id in ${String(a.path)}`
      });
    }
  }
  const refs = isObject(m.cawcut) && Array.isArray(m.cawcut.references) ? m.cawcut.references : [];
  for (const ref of refs) {
    if (isObject(ref) && (ref.workflow_id || ref.asset_id)) {
      const label = typeof ref.published_name === "string" && ref.published_name ? ref.published_name : JSON.stringify(ref);
      problems.push({ rule: "public.cawcut_ref_private_id", message: `private id in cawcut.references: ${label}` });
    }
  }
  if (await exists(path3.join(packDir, "local.json"))) {
    problems.push({
      rule: "public.local_json",
      message: "local.json present: it holds private ids, remove it before publishing"
    });
  }
  problems.push(...await scanText(packDir, isEnglish(source)));
  return problems;
}

// src/pack/check/structure.ts
import path4 from "node:path";
function checkKind(m) {
  const kind = m.kind;
  if (!Array.isArray(kind) || kind.length === 0)
    return [{ rule: "kind.invalid", message: "kind must be a non-empty list" }];
  return kind.filter((k) => !includes(KNOWN_KINDS, k)).map((k) => ({ rule: "kind.unknown", message: `unknown kind: ${String(k)} (known: ${KNOWN_KINDS.join(", ")})` }));
}
function minVersionProblems(v) {
  if (typeof v === "string") return nonEmpty(v) ? [] : ["vn.min_version must be filled in"];
  if (!isObject(v) || Object.keys(v).length === 0) return ["vn.min_version must be filled in"];
  return Object.entries(v).flatMap(([platform, version]) => {
    if (!includes(VN_PLATFORMS, platform)) {
      return [`vn.min_version has an unknown platform: ${platform} (known: ${VN_PLATFORMS.join(", ")})`];
    }
    return nonEmpty(version) ? [] : [`vn.min_version.${platform} must be filled in`];
  });
}
function checkVn(m) {
  const vn = m.vn;
  if (!isObject(vn)) return [{ rule: "vn.missing", message: "vn block missing" }];
  const problems = [];
  for (const message of minVersionProblems(vn.min_version)) problems.push({ rule: "vn.min_version", message });
  if (!("verified_on" in vn))
    problems.push({ rule: "vn.verified_on", message: "vn.verified_on missing (use null while untested)" });
  for (const key of VN_LISTS) {
    if (!Array.isArray(vn[key]))
      problems.push({ rule: "vn.list", message: `vn.${key} must be a list (empty if none)` });
  }
  return problems;
}
function checkInputs(m) {
  const inputs = m.inputs;
  if (!Array.isArray(inputs)) {
    return [
      {
        rule: "inputs.not_list",
        message: "inputs must be a list (empty if the skill has no replaceable inputs)"
      }
    ];
  }
  const styles = variantsOf(m.variants).map((v) => v.id);
  return inputs.flatMap((item, i) => {
    if (!isObject(item) || !["id", "role", "type"].every((k) => item[k])) {
      return [{ rule: "inputs.item", message: `inputs[${i}] needs id, role and type` }];
    }
    const only = item.variants;
    if (only === void 0) return [];
    const known = Array.isArray(only) && only.length > 0 && only.every((id) => styles.includes(id));
    return known ? [] : [{ rule: "inputs.variants", message: `inputs[${i}].variants: must list ids of manifest.variants` }];
  });
}
function checkInputTypes(m) {
  const inputs = Array.isArray(m.inputs) ? m.inputs : [];
  return inputs.flatMap(
    (item, i) => isObject(item) && item.type && !includes(INPUT_TYPES, item.type) ? [
      {
        rule: "inputs.type",
        message: `inputs[${i}].type: unknown type ${String(item.type)} (known: ${INPUT_TYPES.join(", ")}); it is read as text`
      }
    ] : []
  );
}
function checkCawcut(m) {
  const c = m.cawcut;
  if (!isObject(c) || typeof c.enabled !== "boolean") {
    return [{ rule: "cawcut.enabled", message: "cawcut.enabled must be true or false" }];
  }
  const refs = c.references ?? [];
  return Array.isArray(refs) ? [] : [{ rule: "cawcut.references", message: "cawcut.references must be a list" }];
}
async function checkStructure(packDir, m, assets) {
  const problems = [...checkKind(m), ...checkVn(m), ...checkInputs(m), ...checkCawcut(m)];
  if (!await isDir(path4.join(packDir, "tokens"))) {
    problems.push({ rule: "tokens.folder_missing", message: "missing folder: tokens/ (design tokens)" });
  }
  for (const k of kindsOf(m)) {
    const dir = KIND_DIRS[k];
    if (dir && !await isDir(path4.join(packDir, dir))) {
      problems.push({ rule: "kind.folder_missing", message: `missing folder: ${dir}/ (needed by kind ${k})` });
    }
  }
  const allowed = [...KNOWN_KINDS, "core"];
  for (const a of assets) {
    if ("module" in a && !allowed.includes(a.module)) {
      problems.push({
        rule: "asset.module_unknown",
        message: `unknown module on asset ${String(a.path)}: ${String(a.module)}`
      });
    }
  }
  return problems;
}

// src/pack/check/variants.ts
import path5 from "node:path";
var problem = (message) => ({ rule: "build.invalid", message });
var ID = /^[a-z0-9][a-z0-9-]*$/;
async function checkVariants(packDir, manifest) {
  const raw = manifest.variants;
  const warnings = [];
  if (raw === void 0) return { problems: [], warnings };
  if (!Array.isArray(raw) || raw.length === 0) {
    return { problems: [problem("variants: must be a list of { id, use, build }")], warnings };
  }
  const problems = [];
  if (manifest.build !== void 0) problems.push(problem("variants: a skill has variants or a build block, not both"));
  const seen = /* @__PURE__ */ new Set();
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
    const recipe = await readJson(path5.join(packDir, ...build.split("/")));
    if (!isObject(recipe)) {
      problems.push(problem(`${at}.build: ${build} is missing or is not a JSON object`));
      continue;
    }
    const own = { ...base, variant: String(id), inputs: inputsFor(base.inputs, String(id)) };
    const found = inspectRecipe(own, recipe);
    const named = (message) => `variant ${String(id)}: ${message}`;
    problems.push(...found.problems.map((p) => problem(named(p.message))));
    warnings.push(...found.warnings.map((p) => ({ ...p, message: named(p.message) })));
  }
  return { problems, warnings };
}

// src/pack/check/index.ts
async function checkPack(packDir, opts) {
  const { manifest, problems } = await readManifest(packDir);
  problems.push(...await checkDocs(packDir));
  const emptyFolders = await emptyTopFolders(packDir);
  if (manifest === null) {
    return { ok: false, specVersion: "(unknown)", problems, warnings: [], summary: null, emptyFolders };
  }
  const raw = manifest.assets ?? [];
  const list = Array.isArray(raw) ? raw : [];
  const assets = list.filter(isObject);
  if (!Array.isArray(raw) || assets.length !== list.length) {
    problems.push({ rule: "assets.not_list", message: "assets must be a list of objects" });
  }
  const version = specVersion(manifest);
  if (!SUPPORTED_SPEC_VERSIONS.includes(version)) {
    problems.push({
      rule: "spec.unsupported_version",
      message: `unsupported spec_version: ${version} (supported: ${SUPPORTED_SPEC_VERSIONS.join(", ")})`
    });
  }
  const warnings = [];
  const gen = generationPaths(assets);
  problems.push(...await checkAssets(packDir, assets), ...checkGeneration(manifest, gen));
  problems.push(...await checkStructure(packDir, manifest, assets));
  const data = await checkDataFiles(packDir, manifest);
  problems.push(...data.problems);
  if (manifest.build !== void 0) {
    const found = inspectRecipe(await loadPack(packDir), manifest.build);
    problems.push(...found.problems);
    warnings.push(...found.warnings);
  }
  const variants = await checkVariants(packDir, manifest);
  problems.push(...variants.problems);
  warnings.push(...variants.warnings);
  warnings.push(...data.warnings, ...checkInputTypes(manifest));
  const svgs = await checkReusableSvgs(packDir);
  warnings.push(...svgs.warnings);
  (opts.public ? problems : warnings).push(...svgs.problems);
  if (opts.public) {
    problems.push(...await checkPublic(packDir, manifest, assets));
  }
  const reusableFiles = (await listFiles(path6.join(packDir, "reusable"))).length;
  return {
    ok: problems.length === 0,
    specVersion: version,
    problems,
    warnings,
    summary: { kind: manifest.kind ?? null, assets: assets.length, forGeneration: gen, reusableFiles },
    emptyFolders
  };
}

// src/pack/skill-md.ts
import { writeFile } from "node:fs/promises";
import path7 from "node:path";
var MAX_SUMMARY = 200;
function styleSkillName(name, kinds, category) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!slug) return void 0;
  const effect = category === void 0 ? kinds.includes("effects") : category === "effects";
  const full = slug.startsWith(STYLE_PREFIX) ? slug : `${effect ? EFFECT_PREFIX : STYLE_PREFIX}${slug}`;
  return full === ENTRY_SKILL ? `${full}-style` : full;
}
function useOf(name, kinds) {
  if (kinds.includes("clip-slicing")) {
    return { trigger: `Use to cut short clips from a long video in the ${name} way.`, topic: "slice" };
  }
  if (kinds.includes("cover")) return { trigger: `Use to make a video cover in the ${name} style.`, topic: "produce" };
  if (kinds.includes("effects")) return { trigger: `Use to add ${name} effects to a video in VN.`, topic: "produce" };
  return { trigger: `Use for a video in the ${name} style.`, topic: "produce" };
}
function cutAtPhrase(sentence) {
  let depth = 0;
  let bracket = 0;
  let phrase = 0;
  let word = 0;
  for (let i = 0; i < MAX_SUMMARY; i++) {
    const c = sentence[i];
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
function firstSentence(summary) {
  const line = summary.replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim();
  const sentence = line.split(/(?<=[.!?]) /)[0] ?? "";
  return sentence.length <= MAX_SUMMARY ? sentence : cutAtPhrase(sentence);
}
function renderStyleSkill(skill) {
  const name = styleSkillName(skill.name, skill.kinds, skill.category);
  if (!name) return void 0;
  const { trigger, topic } = useOf(skill.name, skill.kinds);
  const summary = firstSentence(skill.summary) || `VN Design skill ${skill.name}.`;
  const metadata = skill.version ? `metadata:
  version: ${JSON.stringify(skill.version)}
` : "";
  return `---
name: ${name}
description: ${JSON.stringify(`${summary} ${trigger}`)}
${metadata}---

${NEEDS_ENTRY}. Do these steps in order.

1. Read the \`vn-design\` skill (the folder \`vn-design\` beside this one): it says how to run the \`vn-design\` command line. If it
   is not installed, ask the user, then run \`npx skills add cawcut/vn-design -g\`.
2. Run \`vn-design guide ${topic}\` and follow it. For its summary and the list of its documents run
   \`vn-design skill brief <this folder> --format text\`.
${skill.steps ? `3. Its own steps are in \`${skill.steps}\` in this folder: read it before you build.
` : ""}`;
}
async function ownSteps(dir, manifest) {
  const flow = (await docsOf(dir, manifest.docs)).find((d) => d.key === "flow")?.path;
  if (flow) return flow;
  if (await exists(path7.join(dir, "flow.md"))) return "flow.md";
  return !hasRecipe(manifest) && await exists(path7.join(dir, "prompts.md")) ? "prompts.md" : void 0;
}
async function styleSkillText(dir) {
  const { manifest } = await readManifest(dir);
  if (!manifest) return void 0;
  const full = path7.resolve(dir);
  const parent = path7.dirname(full);
  const root = path7.dirname(parent);
  const category = path7.basename(root) === "skills" ? path7.basename(parent) : void 0;
  return renderStyleSkill({
    name: path7.basename(full),
    category,
    kinds: kindsOf(manifest),
    summary: typeof manifest.summary === "string" ? manifest.summary : "",
    version: typeof manifest.version === "string" ? manifest.version : void 0,
    steps: await ownSteps(full, manifest)
  });
}
async function writeStyleSkill(dir) {
  const text = await styleSkillText(dir);
  if (!text) return false;
  await writeFile(path7.join(dir, "SKILL.md"), text);
  return true;
}

export {
  USER_PATH,
  CJK,
  OTHER_SCRIPT,
  checkPack,
  styleSkillText,
  writeStyleSkill
};
