import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import "../src/commands.js";
import { commandModules, registeredCommands } from "../src/cli/main.js";
import { memoryIo } from "./helpers/io.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The modules a file imports, as `./x/commands.js`-style paths. */
const modulesOf = async (file: string): Promise<string[]> =>
  [...(await readFile(path.join(root, "src", file), "utf8")).matchAll(/["'](\.\/[\w-]+\/\w+\.js)["']/g)]
    .map((m) => m[1] as string)
    .sort();

describe("the command modules loaded on demand", () => {
  // commands run for real here: their home and working folder must never be the developer's own
  let sandbox = "";
  beforeAll(async () => {
    sandbox = await mkdtemp(path.join(os.tmpdir(), "vn-design-commands-"));
  });
  afterAll(async () => {
    await rm(sandbox, { recursive: true, force: true });
  });
  const sandboxIo = () => memoryIo({ home: sandbox, cwd: sandbox });

  it("have an entry for every registered command", () => {
    for (const command of registeredCommands())
      expect(commandModules(command.split(" ")).length, command).toBeGreaterThan(0);
  });

  it("list the modules that src/commands.ts lists, and no others", async () => {
    const lazy = [...new Set(await modulesOf("command-groups.ts"))];
    expect(lazy).toEqual([...new Set(await modulesOf("commands.ts"))]);
  });

  it("are enough to find every command without loading the others", async () => {
    for (const command of registeredCommands()) {
      // a fresh registry: only what the table names for this command gets loaded
      vi.resetModules();
      const { main } = await import("../src/cli/main.js");
      const io = sandboxIo();
      // a command with no arguments may fail, but never as an unknown command
      await main(command.split(" "), io);
      expect(io.err.join(""), command).not.toContain("unknown command");
    }
  }, 120_000);

  it("have no setup command: skills are installed one by one", async () => {
    const io = sandboxIo();
    const { main } = await import("../src/cli/main.js");
    expect(await main(["setup"], io)).toBe(2);
    expect(io.err.join("")).toContain("unknown command");
  });
});
