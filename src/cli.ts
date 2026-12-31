#!/usr/bin/env node
import { nodeIo } from "./cli/io.js";
import { main } from "./cli/main.js";

const args = process.argv.slice(2);
if (args[0] === "mcp") {
  const { serve } = await import("./store/stdio.js");
  await serve(args.slice(1), nodeIo());
} else process.exitCode = await main(args, nodeIo());
