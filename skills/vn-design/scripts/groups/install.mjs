import {
  ENTRY_SKILL,
  STYLE_PREFIX
} from "../chunks/skill-root.mjs";
import {
  UsageError,
  registerCommand
} from "../chunks/cli-main.mjs";

// src/install/install.ts
import { spawn } from "node:child_process";
var SOURCE = "cawcut/vn-design";
var NAME = /^[a-z0-9][a-z0-9-]*$/;
var PASSED = /^[A-Za-z0-9_.=,:@*/-]+$/;
function installArgs(argv) {
  const first = argv.findIndex((a) => a.startsWith("-"));
  const names = argv.slice(0, first < 0 ? argv.length : first).map((n) => n.toLowerCase());
  const rest = argv.slice(names.length);
  for (const n of names) if (!NAME.test(n)) throw new UsageError(`not a skill name: ${n}`);
  for (const a of rest) if (!PASSED.test(a)) throw new UsageError(`cannot pass this on to the skills tool: ${a}`);
  const full = names.map((n) => n.startsWith(STYLE_PREFIX) ? n : `${STYLE_PREFIX}${n}`);
  return ["--yes", "skills", "add", SOURCE, "--skill", ...full.length ? full : [ENTRY_SKILL], "-g", ...rest];
}
var inTerminal = (io) => (cmd, args) => new Promise((resolve, reject) => {
  const options = { stdio: "inherit", cwd: io.cwd, env: io.env };
  const child = io.platform === "win32" ? spawn([cmd, ...args].join(" "), { ...options, shell: true }) : spawn(cmd, args, options);
  child.on("error", () => reject(new UsageError(`${cmd} could not be run: install Node 22 or later`)));
  child.on("close", (code) => resolve(code ?? 1));
});
async function runInstall(argv, io) {
  const run = io.run ?? inTerminal(io);
  return run("npx", installArgs(argv));
}

// src/install/commands.ts
registerCommand(
  "install",
  async (args, io) => {
    const code = await runInstall(args, io);
    return {
      exit: code === 0 ? 0 : 1,
      result: { code },
      text: code === 0 ? "done" : `the skills tool exited with ${code}`
    };
  },
  { defaultFormat: "text" }
);
