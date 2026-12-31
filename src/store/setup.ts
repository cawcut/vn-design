import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { UsageError } from "../cli/errors.js";
import type { Io } from "../cli/io.js";
import { endpoint, tool } from "./client.js";

const name = "vn-skill-store";
export function connection(agent: string, output: string) {
  if (agent === "codex") {
    const items = JSON.parse(output);
    const match = items.find(
      (item: { transport: { url?: string } }) => item.transport.url?.replace(/\/$/, "") === endpoint,
    );
    if (match) return match.enabled ? "configured" : "disabled";
    if (items.some((item: { name: string }) => item.name === name)) return "conflict";
  } else {
    for (const line of output.split("\n"))
      if (
        line
          .trim()
          .split(/\s+/)
          .some((word) => word.replace(/\/$/, "") === endpoint)
      )
        return "configured";
    if (output.includes(`${name}:`)) return "conflict";
  }
  return "missing";
}

export async function setup(io: Io, agent: string, scope: string, apply: boolean) {
  const codex = agent === "codex";
  if (codex && scope !== "user")
    throw new UsageError("Codex MCP setup requires --scope user. Project skill installation is independent.");
  const command = codex ? "codex" : "claude";
  // Only fixed arguments are passed to native clients. Never print their config or credentials.
  const run = async (args: string[]) => {
    try {
      return (
        await promisify(execFile)(command, ["mcp", ...args], {
          cwd: io.cwd,
          env: io.env,
          timeout: 30000,
          shell: io.platform === "win32",
        })
      ).stdout;
    } catch {
      throw new UsageError(`Cannot run ${command} mcp ${args[0]}. Check the client and its settings.`);
    }
  };
  const read = async () => connection(agent, await run(codex ? ["list", "--json"] : ["list"]));
  const status = await read();
  const details = { agent, scope, endpoint };
  if (status !== "missing" || !apply) return { ...details, status };
  const catalog = await tool();
  if (!catalog.tools.some((t: { name: string }) => t.name === "search_skills"))
    throw new UsageError("Store discovery unavailable");
  await run(
    codex ? ["add", name, "--url", endpoint] : ["add", "--transport", "http", "--scope", scope, name, endpoint],
  );
  if ((await read()) !== "configured")
    throw new UsageError("Could not confirm the saved Store URL. Check the client before retrying.");
  return { ...details, status: "added", restart: true };
}
