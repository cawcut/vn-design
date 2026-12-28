import {
  CJK,
  OTHER_SCRIPT,
  USER_PATH,
  checkPack,
  styleSkillText
} from "../chunks/pack-skill-md.mjs";
import "../chunks/recipe-check.mjs";
import "../chunks/verify-expect.mjs";
import "../chunks/pack-data.mjs";
import {
  snapshotProblems
} from "../chunks/sequence-facts.mjs";
import "../chunks/recipe-output.mjs";
import {
  SUPPORTED_TOOLS
} from "../chunks/sequence-invariants.mjs";
import "../chunks/svg-files.mjs";
import "../chunks/svg-audit.mjs";
import "../chunks/util-spans.mjs";
import {
  loadPack
} from "../chunks/pack-load.mjs";
import "../chunks/palette-map.mjs";
import {
  ENTRY_SKILL
} from "../chunks/skill-root.mjs";
import "../chunks/svg-root.mjs";
import "../chunks/text-faces.mjs";
import "../chunks/flows-geometry.mjs";
import "../chunks/text-chars.mjs";
import "../chunks/util-colour.mjs";
import "../chunks/util-round.mjs";
import "../chunks/pack-version.mjs";
import {
  KNOWN_KINDS,
  isObject,
  nonEmpty
} from "../chunks/pack-types.mjs";
import {
  MAX_SCAN_BYTES,
  readJson,
  readText,
  stripBom
} from "../chunks/pack-files.mjs";
import {
  UsageError,
  registerCommand
} from "../chunks/cli-main.mjs";

// src/guard/index.ts
import { execFile } from "node:child_process";
import { readFile, stat as stat2 } from "node:fs/promises";
import path3 from "node:path";
import { promisify } from "node:util";

// src/evals/evals.ts
var EVALS_FORMAT = "vn-design.evals/1";
var TEXT_FIELDS = ["title", "pack", "promptWithout", "promptWith"];
var isText = (v) => typeof v === "string" && v.trim() !== "";
var isAbsolute = (p) => /^([A-Za-z]:|[/\\])/.test(p);
function checkCase(c, i, seen) {
  const at = `evals[${i}]`;
  if (!isObject(c)) return [`${at}: must be an object`];
  const out = [];
  if (!isText(c.id) || !/^E\d+$/.test(c.id)) out.push(`${at}.id: must look like E1`);
  else if (seen.has(c.id)) out.push(`${at}.id: ${c.id} is used twice`);
  else seen.add(c.id);
  for (const k of TEXT_FIELDS) if (!isText(c[k])) out.push(`${at}.${k}: required`);
  if (!isObject(c.inputs)) out.push(`${at}.inputs: must be an object`);
  else {
    for (const [id, v] of Object.entries(c.inputs)) {
      if (!isText(v) || isAbsolute(v)) out.push(`${at}.inputs.${id}: must be a relative path`);
      else if (v.split(/[/\\]/).includes("..")) out.push(`${at}.inputs.${id}: must stay inside the repository`);
    }
  }
  const e = c.expected;
  if (!Array.isArray(e) || e.length === 0 || !e.every(isText)) {
    out.push(`${at}.expected: must be a non-empty list of texts`);
  }
  return out;
}
function checkEvalFile(json) {
  if (!isObject(json)) return ["the file must contain a JSON object"];
  const out = [];
  if (json.format !== EVALS_FORMAT) out.push(`format must be ${EVALS_FORMAT}`);
  if (!Array.isArray(json.evals) || json.evals.length === 0) {
    out.push("evals must be a non-empty list");
    return out;
  }
  const seen = /* @__PURE__ */ new Set();
  for (const [i, c] of json.evals.entries()) out.push(...checkCase(c, i, seen));
  return out;
}

// src/guard/hygiene.ts
import path from "node:path";
var INTERNAL_SEGMENTS = /* @__PURE__ */ new Set(["reference", "specs", "plans", "vn-mcp", "runs"]);
var PRIVATE_FILES = /* @__PURE__ */ new Set(["local.json", "metrics.jsonl"]);
function scanPaths(paths) {
  return paths.filter((p) => {
    const parts = p.split("/");
    const base = parts[parts.length - 1] ?? "";
    const envFile = (base === ".env" || base.startsWith(".env.")) && base !== ".env.example";
    return parts.slice(0, -1).some((s) => INTERNAL_SEGMENTS.has(s)) || PRIVATE_FILES.has(base) || /\.local\./.test(base) || envFile;
  }).map((file) => ({ rule: "path.internal", file, message: "internal material must not be committed" }));
}
var SECRETS = [
  /Bearer\s+[A-Za-z0-9._~+/-]{20,}/,
  /\bsk-[A-Za-z0-9_-]{20,}/,
  /\bghp_[A-Za-z0-9]{36}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  new RegExp(["-----BEGIN [A-Z ]*", "PRIVATE KEY-----"].join(""))
];
var EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
var EMAIL_ALWAYS_OK = /@example\.(com|org|net)$/i;
var NOT_AN_EMAIL = /^git@|\.(png|jpe?g|gif|webp|avif|svg|heic|mp4|mov|m4a|mp3|wav|json|md|txt|ttf|otf|woff2?)$/i;
var INVISIBLE = /[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/;
function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      re += ".*";
      i++;
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}
function scanContent(file, text2, cfg) {
  const findings = [];
  const englishOnly = cfg.englishOnly.some((g) => globToRegExp(g).test(file));
  const allowEmails = new Set(cfg.allowEmails.map((e) => e.toLowerCase()));
  text2.split(/\r?\n/).forEach((lineText, i) => {
    const at = (rule, message) => findings.push({ rule, file, line: i + 1, message });
    if (USER_PATH.test(lineText)) at("content.user_path", "absolute user path; use a placeholder like ~/ or <you>");
    if (SECRETS.some((re) => re.test(lineText))) at("content.secret", "looks like a token or private key");
    for (const m of lineText.match(EMAIL) ?? []) {
      if (!allowEmails.has(m.toLowerCase()) && !EMAIL_ALWAYS_OK.test(m) && !NOT_AN_EMAIL.test(m)) {
        at("content.email", `e-mail address: ${m}`);
      }
    }
    for (const name of cfg.internalNames) {
      if (name && lineText.includes(name)) at("content.internal_name", `mentions internal repository ${name}`);
    }
    if (englishOnly && CJK.test(lineText)) at("content.cjk", "non-English text; code is written in English");
    if (englishOnly && OTHER_SCRIPT.test(lineText)) {
      at("content.script", "text in a script other than Latin; code is written in English");
    }
    if (INVISIBLE.test(lineText))
      at("content.invisible", "hidden character (zero-width, direction mark or BOM): write it as an escape");
  });
  return findings;
}
var SENSITIVE_KEY = /^(projectId|path|.*Path|userName|workspaceName|email)$/;
function scanVnFixture(file, json) {
  const findings = [];
  const walk = (v, where) => {
    if (Array.isArray(v)) {
      for (const [i, x] of v.entries()) walk(x, `${where}[${i}]`);
    } else if (typeof v === "object" && v !== null) {
      for (const [k, x] of Object.entries(v)) {
        const at = where ? `${where}.${k}` : k;
        if (SENSITIVE_KEY.test(k) && typeof x === "string" && !/fixture/i.test(x)) {
          findings.push({
            rule: "fixture.unscrubbed",
            file,
            message: `unscrubbed value at ${at}: use a placeholder containing 'fixture'`
          });
        }
        walk(x, at);
      }
    }
  };
  walk(json, "");
  return findings;
}
var SKIP_CONTENT = /* @__PURE__ */ new Set(["package-lock.json", "guard.config.json"]);
var BINARY_SNIFF_BYTES = 8e3;
function isScannedText(file, head) {
  if (SKIP_CONTENT.has(path.posix.basename(file))) return false;
  return !head.subarray(0, BINARY_SNIFF_BYTES).includes(0);
}
function isVnFixture(file) {
  return file.startsWith("test/fixtures/vn/") && file.endsWith(".json");
}

// src/guard/sample-packs.ts
import { readdir, stat } from "node:fs/promises";
import path2 from "node:path";
var subdirs = async (dir) => (await readdir(dir, { withFileTypes: true }).catch(() => [])).filter((e) => e.isDirectory()).map((e) => e.name).sort((a, b) => a.localeCompare(b));
var PACK_FOLDERS = /* @__PURE__ */ new Set(["example", "reusable", "source", "tokens", "pages"]);
async function looksLikePack(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  return entries.some((e) => !e.isDirectory() || PACK_FOLDERS.has(e.name));
}
async function samplePacks(root) {
  const out = [];
  for (const name of await subdirs(path2.join(root, "skills"))) {
    if (name === ENTRY_SKILL) continue;
    const dir = path2.join(root, "skills", name);
    if (await stat(path2.join(dir, "manifest.json")).catch(() => void 0) || await looksLikePack(dir)) {
      out.push({ dir, file: `skills/${name}` });
      continue;
    }
    for (const pack of await subdirs(dir)) out.push({ dir: path2.join(dir, pack), file: `skills/${name}/${pack}` });
  }
  return out;
}

// src/guard/skills.ts
var NEEDS = ["node", "ffmpeg"];
var AGENT_TOOLS = /* @__PURE__ */ new Set([
  "get_job",
  "search_resources",
  "get_resource",
  "get_workspace",
  "get_guide",
  // read-only: explains what get_items lists as unsupported, never used to plan an edit
  "get_item_raw",
  // an SVG the agent writes as one editable overlay, only where VN items cannot make the element (references/vn-native.md)
  "add_svg",
  "update_svg",
  // a 3D scene the agent writes, only for what is truly three-dimensional (references/vn-3d-builds.md)
  "update_3d_build",
  "export_3d_build",
  // project housekeeping the user may ask for while refining; never steps of a built sequence
  "undo",
  "list_projects",
  "cancel_job",
  "import_fonts",
  "duplicate_project",
  "rename_project",
  "trash_project",
  "restore_project",
  // measuring tools a skill may use; they are never steps of a built sequence
  "extract_frame",
  "detect_scenes",
  "analyze_audio",
  "transcribe_media"
]);
var MAX_DESCRIPTION = 1024;
function scalar(raw) {
  const v = raw.trim();
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.startsWith("[") && v.endsWith("]")) {
    return v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
  }
  return v.replace(/^["']|["']$/g, "");
}
function parseFrontmatter(text2) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text2);
  if (!m) return null;
  const out = {};
  let parent = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const nested = line.startsWith("  ");
    const sep = line.indexOf(":");
    if (sep < 0) continue;
    const key = line.slice(0, sep).trim();
    const rest = line.slice(sep + 1);
    if (nested && parent) parent[key] = scalar(rest);
    else if (rest.trim() === "") {
      parent = {};
      out[key] = parent;
    } else {
      parent = null;
      out[key] = scalar(rest);
    }
  }
  return out;
}
var list = (v) => Array.isArray(v) ? v : [];
function toolsNamed(text2) {
  const names = [...text2.matchAll(/`([a-z][a-z0-9_]*)`/g)].map((m) => m[1]);
  return [...new Set(names)].filter((t) => SUPPORTED_TOOLS.has(t) || AGENT_TOOLS.has(t));
}
function checkSkill(folder, text2, references = [], guide = "") {
  const fm = parseFrontmatter(text2);
  if (!fm) return ["SKILL.md has no frontmatter block"];
  const problems = [];
  const raw = /^description:[ \t]*(.*)$/m.exec(/^---\r?\n([\s\S]*?)\r?\n---/.exec(text2)?.[1] ?? "")?.[1] ?? "";
  if (raw !== "" && !/^["'|>]/.test(raw) && raw.includes(": ")) {
    problems.push("description: put it in quotes when it contains ': ' (YAML would read it as a mapping)");
  }
  if (fm.name !== folder) problems.push(`name must equal the folder name ${folder}`);
  const d = fm.description;
  if (typeof d !== "string" || d.length < 1 || d.length > MAX_DESCRIPTION) {
    problems.push(`description must be 1-${MAX_DESCRIPTION} characters`);
  }
  const vn = fm.vn;
  if (typeof vn !== "object" || Array.isArray(vn)) return [...problems, "vn block missing"];
  for (const k of list(vn.kinds)) {
    if (!KNOWN_KINDS.includes(k)) problems.push(`vn.kinds: unknown kind ${k}`);
  }
  const listed = /* @__PURE__ */ new Set();
  for (const t of list(vn.tools)) {
    if (listed.has(t)) problems.push(`vn.tools: ${t} is listed twice`);
    listed.add(t);
    if (!SUPPORTED_TOOLS.has(t) && !AGENT_TOOLS.has(t))
      problems.push(`vn.tools: ${t} is not a VN tool vn-design supports`);
  }
  const body = text2.replace(/^---\r?\n[\s\S]*?\r?\n---/, "");
  const texts = [
    { where: "the text", text: body },
    { where: "GUIDE.md", text: guide },
    ...references.map((r) => ({ where: `references/${r.name}`, text: r.text }))
  ];
  for (const { where, text: t } of texts) {
    for (const tool of toolsNamed(t)) {
      if (!listed.has(tool)) problems.push(`vn.tools: ${tool} is used in ${where} but not listed`);
    }
  }
  for (const r of references) {
    if (!guide.includes(`references/${r.name}`)) problems.push(`references/${r.name} is not mentioned in GUIDE.md`);
  }
  for (const k of ["may_spend_credits", "may_upload_media"]) {
    if (typeof vn[k] !== "boolean") problems.push(`vn.${k} must be true or false`);
  }
  for (const n of list(vn.needs)) {
    if (!NEEDS.includes(n)) problems.push(`vn.needs: unknown requirement ${n} (known: ${NEEDS.join(", ")})`);
  }
  return problems;
}

// src/guard/vendor.ts
var NAME = /^[a-z0-9][a-z0-9-]*$/;
function sourceField(text2, key) {
  return new RegExp(`^${key}:[ \\t]*([^\\s,;]+)`, "m").exec(text2)?.[1];
}
var text = (v) => typeof v === "string" ? v.trim() : "";
function checkVendorIndex(json) {
  const rows = [];
  const names = /* @__PURE__ */ new Set();
  const problems = [];
  const list2 = isObject(json) && Array.isArray(json.sources) ? json.sources : void 0;
  if (!list2) return { listed: false, rows, names, problems: ['needs a "sources" list'] };
  for (const [i, row] of list2.entries()) {
    const at = `sources[${i}]`;
    if (!isObject(row)) {
      problems.push(`${at}: not an object`);
      continue;
    }
    const name = text(row.name);
    if (!NAME.test(name)) {
      problems.push(`${at}.name: lower-case letters, digits and hyphens`);
      continue;
    }
    if (names.has(name)) {
      problems.push(`${name}: listed twice`);
      continue;
    }
    names.add(name);
    for (const k of ["license", "take", "skip"]) if (!nonEmpty(row[k])) problems.push(`${name}.${k}: missing`);
    const tier = text(row.tier);
    if (tier === "link") {
      if (!/^https:\/\/\S+$/.test(text(row.source))) problems.push(`${name}.source: a link source needs an https URL`);
    } else if (tier !== "vendored") {
      problems.push(`${name}.tier: vendored or link`);
      continue;
    } else {
      if (!nonEmpty(row.commit)) problems.push(`${name}.commit: missing`);
      if (!Array.isArray(row.usedBy) || !row.usedBy.some(nonEmpty)) {
        problems.push(`${name}.usedBy: name the reference files that use it`);
      }
    }
    rows.push({
      name,
      tier,
      license: text(row.license),
      commit: text(row.commit),
      entry: text(row.entry),
      usedBy: Array.isArray(row.usedBy) ? row.usedBy.filter(nonEmpty) : []
    });
  }
  return { listed: true, rows, names, problems };
}

// src/guard/index.ts
var run = promisify(execFile);
async function repoRoot(dir) {
  try {
    const { stdout } = await run("git", ["rev-parse", "--show-toplevel"], { cwd: dir });
    return path3.resolve(stdout.trim());
  } catch {
    throw new UsageError(`not inside a git repository: ${dir}`);
  }
}
async function gitFiles(root) {
  const { stdout } = await run("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
    cwd: root,
    maxBuffer: 64 * 1024 * 1024
  });
  return [...new Set(stdout.split("\0").filter(Boolean))].sort();
}
async function loadConfig(root) {
  const raw = await readJson(path3.join(root, "guard.config.json"));
  const list2 = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  const c = isObject(raw) ? raw : {};
  return {
    allowEmails: list2(c.allowEmails),
    englishOnly: Array.isArray(c.englishOnly) ? list2(c.englishOnly) : ["**"],
    internalNames: list2(c.internalNames)
  };
}
async function scanFile(root, file, cfg) {
  const abs = path3.join(root, ...file.split("/"));
  let text2;
  try {
    if ((await stat2(abs)).size > MAX_SCAN_BYTES) return [];
    const bytes = await readFile(abs);
    if (!isScannedText(file, bytes)) return [];
    text2 = bytes.toString("utf8");
  } catch {
    return [];
  }
  const findings = scanContent(file, text2, cfg);
  if (isVnFixture(file)) {
    try {
      findings.push(...scanVnFixture(file, JSON.parse(stripBom(text2))));
    } catch {
      findings.push({ rule: "fixture.unscrubbed", file, message: "fixture is not valid JSON" });
    }
  }
  return findings;
}
var GUIDE = `skills/${ENTRY_SKILL}/guide`;
async function scanStyleSkills(root) {
  const findings = [];
  for (const { dir, file } of await samplePacks(root)) {
    const text2 = await readText(path3.join(dir, "SKILL.md"));
    const wanted = await styleSkillText(dir);
    if (wanted === void 0 || text2?.replaceAll("\r\n", "\n") === wanted) continue;
    const message = "SKILL.md is not what its manifest gives: run `vn-design skill md <folder>`";
    findings.push({ rule: "skill.frontmatter", file: `${file}/SKILL.md`, message });
  }
  return findings;
}
async function scanEntrySkill(root, files) {
  const file = `skills/${ENTRY_SKILL}/SKILL.md`;
  const text2 = await readText(path3.join(root, ...file.split("/")));
  if (text2 === void 0) return [];
  const guide = await readText(path3.join(root, ...GUIDE.split("/"), "GUIDE.md"));
  const prefix = `${GUIDE}/references/`;
  const references = await Promise.all(
    files.filter((f) => f.startsWith(prefix) && f.endsWith(".md") && !f.slice(prefix.length).includes("/")).map(async (f) => ({
      name: f.slice(prefix.length),
      text: await readText(path3.join(root, ...f.split("/"))) ?? ""
    }))
  );
  return checkSkill(ENTRY_SKILL, text2, references, guide).map((message) => ({
    rule: "skill.frontmatter",
    file,
    message
  }));
}
var LICENSE_FILE = /^(LICENSE|LICENCE|COPYING)(\.[A-Za-z]+)?$/i;
function keptAsIsFolders(files) {
  const dirs = /* @__PURE__ */ new Set();
  const vendored = new RegExp(`^${GUIDE}/vendor/[^/]+(?=/)`);
  for (const f of files) {
    const m = vendored.exec(f);
    if (m) dirs.add(m[0]);
  }
  return [...dirs].sort();
}
function scanKeptAsIs(files, dirs, sources) {
  const findings = [];
  const problem = (file, message) => findings.push({ rule: "thirdparty.provenance", file, message });
  const fileSet = new Set(files);
  const licensed = /* @__PURE__ */ new Set();
  for (const f of files) {
    const cut = f.lastIndexOf("/");
    if (LICENSE_FILE.test(f.slice(cut + 1))) licensed.add(f.slice(0, cut));
  }
  for (const dir of dirs) {
    if (!licensed.has(dir)) {
      problem(dir, "no licence file (LICENSE, LICENCE or COPYING): a vendored source keeps its own");
    }
    if (fileSet.has(`${dir}/SKILL.md`)) {
      problem(`${dir}/SKILL.md`, "a vendored source is reference material, not a skill: it has no SKILL.md");
    }
    const text2 = sources.get(dir);
    if (text2 === void 0) {
      problem(dir, "no SOURCE.md: say where this comes from (Source:, License:, Commit:, Changes:)");
      continue;
    }
    for (const key of ["Source", "License", "Commit", "Changes"]) {
      if (!sourceField(text2, key)) problem(dir, `SOURCE.md has no ${key}: line`);
    }
  }
  return findings;
}
async function scanVendor(root, files, dirs, sources) {
  const findings = [];
  const fileSet = new Set(files);
  if (!files.some((f) => f.startsWith(`${GUIDE}/vendor/`))) return findings;
  const base = `${GUIDE}/vendor`;
  const file = `${base}/index.json`;
  const problem = (message, at = file) => findings.push({ rule: "vendor.index", file: at, message });
  const folders = dirs.map((d) => d.slice(base.length + 1));
  if (!fileSet.has(file)) {
    problem("no index.json: list each source kept in vendor/ (see references/vendor.md)", base);
    return findings;
  }
  const json = await readJson(path3.join(root, ...file.split("/")));
  if (json === void 0) {
    problem("not valid JSON");
    return findings;
  }
  const { listed, rows, names, problems } = checkVendorIndex(json);
  for (const p of problems) problem(p);
  if (!listed) return findings;
  for (const row of rows) {
    const { name } = row;
    if (row.tier === "link") {
      if (folders.includes(name)) problem(`${name}: tier is link, but vendor/${name}/ has files`);
      continue;
    }
    const dir = `${base}/${name}`;
    if (!folders.includes(name)) {
      problem(`${name}: tier is vendored, but vendor/${name}/ is missing`);
      continue;
    }
    for (const [k, key] of [
      ["license", "License"],
      ["commit", "Commit"]
    ]) {
      if (row[k] && sourceField(sources.get(dir) ?? "", key) !== row[k]) {
        problem(`${name}.${k}: ${row[k]} is not in the ${k} line of its SOURCE.md`);
      }
    }
    if (!row.entry || !fileSet.has(`${dir}/${row.entry}`)) {
      problem(`${name}.entry: ${row.entry || "missing"} is not a file in ${dir}`);
    }
    const bodies = await Promise.all(
      row.usedBy.map(
        (u) => fileSet.has(`${GUIDE}/${u}`) ? readText(path3.join(root, GUIDE, ...u.split("/"))) : void 0
      )
    );
    for (const [i, u] of row.usedBy.entries()) {
      const body = bodies[i];
      if (body === void 0) problem(`${name}.usedBy: ${u} is not a file of the skill`);
      else if (!body.includes(`vendor/${name}/`)) problem(`${name}.usedBy: ${u} does not mention vendor/${name}/`);
    }
  }
  for (const f of folders) if (!names.has(f)) problem(`vendor/${f}/ has no row in index.json`, `${base}/${f}`);
  return findings;
}
async function scanEvals(root) {
  const file = "evals/evals.json";
  const text2 = await readFile(path3.join(root, "evals", "evals.json"), "utf8").catch(() => void 0);
  if (text2 === void 0) return [];
  let json;
  try {
    json = JSON.parse(stripBom(text2));
  } catch {
    return [{ rule: "evals.invalid", file, message: "not valid JSON" }];
  }
  const problems = checkEvalFile(json);
  const cases = isObject(json) && Array.isArray(json.evals) ? json.evals : [];
  for (const [i, c] of cases.entries()) {
    const inputs = isObject(c) && isObject(c.inputs) ? c.inputs : {};
    for (const [id, v] of Object.entries(inputs)) {
      if (typeof v !== "string" || problems.some((p) => p.startsWith(`evals[${i}].inputs.${id}:`))) continue;
      if (!await stat2(path3.join(root, ...v.split("/"))).catch(() => void 0)) {
        problems.push(`evals[${i}].inputs.${id}: file not found: ${v}`);
      }
    }
  }
  return problems.map((message) => ({ rule: "evals.invalid", file, message }));
}
async function scanPacks(root) {
  const findings = [];
  for (const { dir, file } of await samplePacks(root)) {
    const r = await checkPack(dir, { public: true });
    for (const p of r.problems) findings.push({ rule: `pack.${p.rule}`, file, message: p.message });
    if (r.problems.length) continue;
    const first = await loadPack(dir);
    const packs = first.variants.length ? await Promise.all(first.variants.map((v) => loadPack(dir, v.id))) : [first];
    for (const pack of packs) {
      if (!pack.build) continue;
      for (const message of await snapshotProblems(pack))
        findings.push({ rule: "pack.sequence_snapshot", file, message });
    }
  }
  return findings;
}
async function runGuard(root, _io, listFiles = gitFiles) {
  const files = await listFiles(root);
  const cfg = await loadConfig(root);
  const findings = scanPaths(files);
  const keptAsIs = keptAsIsFolders(files);
  const sources = /* @__PURE__ */ new Map();
  await Promise.all(
    keptAsIs.map(async (dir) => {
      const text2 = files.includes(`${dir}/SOURCE.md`) ? await readText(path3.join(root, ...dir.split("/"), "SOURCE.md")) : void 0;
      if (text2 !== void 0) sources.set(dir, text2);
    })
  );
  for (const f of files) findings.push(...await scanFile(root, f, cfg));
  const scans = await Promise.all([
    scanStyleSkills(root),
    scanEntrySkill(root, files),
    scanKeptAsIs(files, keptAsIs, sources),
    scanVendor(root, files, keptAsIs, sources),
    scanEvals(root),
    scanPacks(root)
  ]);
  findings.push(...scans.flat());
  return { ok: findings.length === 0, findings };
}
var guard = async (args, io) => {
  if (args.length) throw new UsageError(`guard takes no arguments, got: ${args.join(" ")}`);
  const r = await runGuard(await repoRoot(io.cwd), io);
  const text2 = r.ok ? "OK" : r.findings.map((f) => `${f.file}${f.line ? `:${f.line}` : ""}: [${f.rule}] ${f.message}`).join("\n");
  return { exit: r.ok ? 0 : 1, result: r, text: text2 };
};
registerCommand("guard", guard);
export {
  LICENSE_FILE,
  keptAsIsFolders,
  runGuard
};
