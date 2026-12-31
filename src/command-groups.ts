/**
 * The modules that register each command, by its first two words (`analyze video`) or, when no entry has both, its first word
 * (`skill`). They are loaded when the command is run, so a run reads only the code its command needs
 * instead of everything. A command needs an entry here (test/command-groups.test.ts checks the table against the registry,
 * and the modules listed here against src/commands.ts).
 */
export const COMMAND_MODULES: Record<string, (() => Promise<unknown>)[]> = {
  analyze: [() => import("./analyze/commands.js")],
  "analyze video": [() => import("./video/commands.js")],
  "analyze range": [() => import("./video/commands.js")],
  build: [() => import("./flows/commands.js")],
  captions: [() => import("./captions/commands.js")],
  compare: [() => import("./compare/commands.js")],
  "compare video": [() => import("./video/commands.js")],
  "dev eval-report": [() => import("./evals/commands.js")],
  "dev sequences": [() => import("./flows/commands.js")],
  showreel: [() => import("./flows/commands.js")],
  "dev snapshot-tools": [() => import("./vn/commands.js")],
  doctor: [() => import("./verify/commands.js")],
  explain: [() => import("./explain/commands.js")],
  guard: [() => import("./guard/index.js")],
  guide: [() => import("./guide/commands.js")],
  install: [() => import("./install/commands.js")],
  store: [() => import("./store/commands.js")],
  metrics: [() => import("./metrics/commands.js")],
  palette: [() => import("./palette/commands.js")],
  plan: [() => import("./plan/commands.js")],
  project: [() => import("./project/commands.js")],
  recolor: [() => import("./project/commands.js")],
  session: [() => import("./session/commands.js")],
  skill: [() => import("./pack/commands.js")],
  slice: [() => import("./slice/commands.js")],
  svg: [() => import("./svg/commands.js")],
  "verify-export": [() => import("./verify/commands.js")],
};
