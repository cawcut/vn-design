import os from "node:os";
import path from "node:path";
import type { Io } from "../../src/cli/io.js";

export interface MemoryIo extends Io {
  out: string[];
  err: string[];
  /** The programs a command asked to start; none is started. */
  ran: [string, string[]][];
}

export function memoryIo(overrides: Partial<Io> = {}): MemoryIo {
  const out: string[] = [];
  const err: string[] = [];
  const ran: [string, string[]][] = [];
  return {
    out,
    err,
    ran,
    run: async (cmd, args) => {
      ran.push([cmd, args]);
      return 0;
    },
    stdout: (s) => out.push(s),
    stderr: (s) => err.push(s),
    env: {},
    platform: process.platform,
    // never the developer's home: a command under test must not be able to write into it
    home: path.join(os.tmpdir(), "vn-design-no-home"),
    cwd: process.cwd(),
    ...overrides,
  };
}
