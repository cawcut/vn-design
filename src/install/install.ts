import { spawn } from "node:child_process";
import { UsageError } from "../cli/errors.js";
import type { Io, Run } from "../cli/io.js";
import { ENTRY_SKILL, STYLE_PREFIX } from "../skill-root.js";

/** Where the skills are installed from: the `skills` tool reads the repository itself. */
const SOURCE = "cawcut/vn-design";

// On Windows npx is a script that needs a shell, so nothing a shell could read as more than a word gets through.
const NAME = /^[a-z0-9][a-z0-9-]*$/;
const PASSED = /^[A-Za-z0-9_.=,:@*/-]+$/;

/**
 * The npx arguments for `install [name...] [options of the skills tool]`. A name without `vn-` is a style:
 * `glitch-title-cards` is `vn-glitch-title-cards`, `effects-ai` is `vn-effects-ai`.
 */
export function installArgs(argv: string[]): string[] {
  const first = argv.findIndex((a) => a.startsWith("-"));
  const names = argv.slice(0, first < 0 ? argv.length : first).map((n) => n.toLowerCase());
  const rest = argv.slice(names.length);
  for (const n of names) if (!NAME.test(n)) throw new UsageError(`not a skill name: ${n}`);
  for (const a of rest) if (!PASSED.test(a)) throw new UsageError(`cannot pass this on to the skills tool: ${a}`);
  const full = names.map((n) => (n.startsWith(STYLE_PREFIX) ? n : `${STYLE_PREFIX}${n}`));
  return ["--yes", "skills", "add", SOURCE, "--skill", ...(full.length ? full : [ENTRY_SKILL]), "-g", ...rest];
}

/** Run a program in this terminal, so that the skills tool can ask its own questions. */
const inTerminal =
  (io: Io): Run =>
  (cmd, args) =>
    new Promise((resolve, reject) => {
      const options = { stdio: "inherit" as const, cwd: io.cwd, env: io.env };
      const child =
        io.platform === "win32"
          ? spawn([cmd, ...args].join(" "), { ...options, shell: true })
          : spawn(cmd, args, options);
      child.on("error", () => reject(new UsageError(`${cmd} could not be run: install Node 22 or later`)));
      child.on("close", (code) => resolve(code ?? 1));
    });

export async function runInstall(argv: string[], io: Io): Promise<number> {
  const run = io.run ?? inTerminal(io);
  return run("npx", installArgs(argv));
}
