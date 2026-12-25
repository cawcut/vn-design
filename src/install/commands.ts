import { registerCommand } from "../cli/main.js";
import { runInstall } from "./install.js";

registerCommand(
  "install",
  async (args, io) => {
    const code = await runInstall(args, io);
    return {
      exit: code === 0 ? 0 : 1,
      result: { code },
      text: code === 0 ? "done" : `the skills tool exited with ${code}`,
    };
  },
  { defaultFormat: "text" },
);
