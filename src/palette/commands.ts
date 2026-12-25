import { parseCommandArgs as parse } from "../cli/args.js";
import { UsageError } from "../cli/errors.js";
import { folderArg } from "../cli/files.js";
import { type Command, registerCommand } from "../cli/main.js";
import { readJson } from "../pack/files.js";
import { isObject } from "../pack/types.js";
import { paletteFor } from "./pack.js";
import { presets, registryPath, resolvePalette } from "./registry.js";

/** List the preset palettes. */
const paletteList: Command = async (args) => {
  parse(args, {}, 0);
  const all = presets().map((p) => ({
    no: p.no,
    id: p.id,
    name: p.name,
    bg: p.bg,
    accent: p.accent,
    mode: resolvePalette(p.id).mode,
  }));
  const text = [
    `${all.length} palettes (${registryPath()})`,
    ...all.map((p) => `${p.no}  ${p.id}  ${p.mode}  bg ${p.bg}  accent ${p.accent}  ${p.name}`),
  ].join("\n");
  return { exit: 0, result: { palettes: all }, text };
};

/**
 * One palette: its derived slots and contrast warnings; with --skill, the colours it gives that skill's roles (or the argument for the
 * skill's own script) and the contrast the skill's own pairs fall short of.
 */
const paletteShow: Command = async (args, io) => {
  const { values, positionals } = parse(args, { skill: { type: "string" } }, 1);
  const spec = positionals[0];
  if (spec === undefined) throw new UsageError("give a palette: a preset id, its number, or custom:<bg>:<accent>");
  const palette = resolvePalette(spec);
  const lines = [
    `${palette.id} (${palette.name}, ${palette.mode} background)`,
    ...Object.entries(palette.slots).map(([k, v]) => `  ${k.padEnd(16)}${v}`),
    ...palette.warnings.map((w) => `warning: ${w}`),
  ];
  if (typeof values.skill !== "string") return { exit: 0, result: palette, text: lines.join("\n") };
  const dir = await folderArg(io, values.skill);
  const tokens = await readJson(`${dir}/tokens/tokens.json`);
  const r = await paletteFor(dir, spec, isObject(tokens) ? tokens : {});
  lines.push("", `for skill ${dir}:`);
  if (r.use.engineArg !== undefined) lines.push(`  give the skill's own script: ${r.use.engineArg}`);
  for (const [role, leaf] of Object.entries(isObject(r.theme.colors) ? r.theme.colors : {})) {
    lines.push(`  ${role.padEnd(24)}${isObject(leaf) ? String(leaf.value) : ""}`);
  }
  lines.push(...r.use.warnings.filter((w) => !palette.warnings.includes(w)).map((w) => `warning: ${w}`));
  return { exit: 0, result: { palette, theme: r.theme, use: r.use }, text: lines.join("\n") };
};

/**
 * The fixed picker the agent shows the user before a build: every preset as a table row (number, name, dark or light, the two colours),
 * and the ways to answer. The user picks once: a number, an id, `custom:<bg>:<accent>`, or the skill's own colours.
 */
const paletteTable: Command = async (args) => {
  parse(args, {}, 0);
  const rows = presets().map((p) => ({ ...p, mode: resolvePalette(p.id).mode }));
  const text = [
    "| No | Palette | Background | Accent | Mode |",
    "|---|---|---|---|---|",
    ...rows.map((p) => `| ${p.no} | ${p.name} | ${p.bg} | ${p.accent} | ${p.mode === "dark" ? "dark" : "light"} |`),
    "",
    'Answer with a number (e.g. 12), an id (plum-lavender), custom:<bg>:<accent> (custom:101211:D1FA65), or "keep" for the skill\'s own colours.',
  ].join("\n");
  return { exit: 0, result: { palettes: rows }, text };
};

registerCommand("palette list", paletteList);
registerCommand("palette table", paletteTable);
registerCommand("palette show", paletteShow);
