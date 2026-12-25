import { parseCommandArgs as parse } from "../cli/args.js";
import { registerCommand } from "../cli/main.js";
import { readGuide } from "./guide.js";

registerCommand(
  "guide",
  async (args) => {
    const { positionals } = parse(args, {}, args.length ? 1 : 0);
    const text = await readGuide(positionals[0]);
    return { exit: 0, result: { text }, text };
  },
  { defaultFormat: "text" },
);
