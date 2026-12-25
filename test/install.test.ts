import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { UsageError } from "../src/cli/errors.js";
import { installArgs, runInstall } from "../src/install/install.js";
import { ENTRY_SKILL } from "../src/skill-root.js";
import { memoryIo } from "./helpers/io.js";
import "../src/install/commands.js";
import { main } from "../src/cli/main.js";

// no test here may start a real program: the real one installs skills into the developer's home
const spawned = vi.hoisted(() => [] as string[]);
vi.mock("node:child_process", async (real) => ({
  ...(await real<typeof import("node:child_process")>()),
  spawn: (command: string) => {
    spawned.push(command);
    throw new Error("a test tried to start a program");
  },
}));

describe("installArgs", () => {
  it("adds the vn- prefix and keeps full names", () => {
    expect(installArgs(["glitch-title-cards", "effects-ai", "vn-design", "vn-talk-lime"])).toEqual([
      "--yes",
      "skills",
      "add",
      "cawcut/vn-design",
      "--skill",
      "vn-glitch-title-cards",
      "vn-effects-ai",
      "vn-design",
      "vn-talk-lime",
      "-g",
    ]);
  });

  it("takes a name as a skill folder writes it", () => {
    expect(installArgs(["cover-Higgsfield"])).toContain("vn-cover-higgsfield");
  });

  it("installs the entry skill without names, and passes the rest on", () => {
    expect(installArgs(["--agent", "codex", "-y"]).slice(5)).toEqual([ENTRY_SKILL, "-g", "--agent", "codex", "-y"]);
  });

  it.each([[["a b"]], [["x;rm"]], [["x&calc"]], [["a|b"]], [["x", "--agent", "a|b"]], [["x", "--agent", "%PATH%"]]])(
    "refuses %j",
    (argv) => {
      expect(() => installArgs(argv)).toThrow(UsageError);
    },
  );
});

describe("runInstall", () => {
  it("runs npx once with those arguments and returns its exit code", async () => {
    const calls: [string, string[]][] = [];
    const io = memoryIo({
      run: async (cmd, args) => {
        calls.push([cmd, args]);
        return 1;
      },
    });
    const result = await runInstall(["x"], io);
    expect(result).toBe(1);
    expect(calls).toEqual([["npx", installArgs(["x"])]]);
  });
});

describe("the entry skill name", () => {
  it("is the folder of the skill at the top of skills/", () => {
    expect(existsSync(path.resolve(import.meta.dirname, "..", "skills", ENTRY_SKILL, "SKILL.md"))).toBe(true);
  });
});

describe("the install command in a test", () => {
  // an empty PATH and folder as well, so that nothing real is found even if the stand-ins were bypassed
  const run = async (argv: string[]) => {
    const empty = await mkdtemp(path.join(os.tmpdir(), "vn-design-install-"));
    const io = memoryIo({ home: empty, cwd: empty, env: { PATH: empty } });
    const code = await main(["install", ...argv], io);
    await rm(empty, { recursive: true, force: true });
    return { code, ran: io.ran };
  };

  it("runs through the Io's runner and starts no program of its own", async () => {
    expect(await run(["x"])).toEqual({ code: 0, ran: [["npx", installArgs(["x"])]] });
    expect(spawned).toEqual([]);
  });

  it("refuses a bad name before anything runs", async () => {
    expect(await run(["a b"])).toEqual({ code: 2, ran: [] });
    expect(spawned).toEqual([]);
  });
});
