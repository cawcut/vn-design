#!/usr/bin/env node
import {
  main
} from "./chunks/cli-main.mjs";

// src/cli/io.ts
import os from "node:os";
function nodeIo() {
  return {
    stdout: (s) => process.stdout.write(s),
    stderr: (s) => process.stderr.write(s),
    env: process.env,
    platform: process.platform,
    home: os.homedir(),
    cwd: process.cwd()
  };
}

// src/cli.ts
var args = process.argv.slice(2);
if (args[0] === "mcp") {
  const { serve } = await import("./chunks/stdio-7PH2DG7M.mjs");
  await serve(args.slice(1), nodeIo());
} else process.exitCode = await main(args, nodeIo());
