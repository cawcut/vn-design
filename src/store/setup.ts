import { execFile } from "node:child_process";
import { resolve } from "node:path";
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

const localName = "vn-design-local";
export function localConnection(agent: string, output: string, launch: string[]) {
  if (agent === "codex") {
    const items = JSON.parse(output);
    for (const item of items) {
      const t = item.transport;
      if (t.command === launch[0] && JSON.stringify(t.args) === JSON.stringify(launch.slice(1)))
        return item.enabled ? "configured" : "disabled";
    }
    return items.some((i: { name: string }) => i.name === localName) ? "conflict" : "missing";
  }
  const rows = output.split("\n");
  if (rows.some((row) => row.includes(launch.join(" ")))) return "configured";
  return rows.some((row) => row.trim().startsWith(`${localName}:`)) ? "conflict" : "missing";
}

export async function setup(io: Io, agent: string, scope: string, apply: boolean) {
  const codex = agent === "codex";
  if (codex && scope !== "user")
    throw new UsageError("Codex MCP setup requires --scope user. Project skill installation is independent.");
  const command = codex ? "codex" : "claude";
  const entry = resolve(process.argv[1] ?? "");
  const launch = [process.execPath, entry, "mcp", "--agent", agent];
  // A Windows .cmd shim uses cmd.exe. Reject metacharacters before quoting
  // absolute paths, and never include arbitrary user input or MCP output.
  const windows = io.platform === "win32";
  if (windows && launch.some((part) => /[&|<>^%!\r\n"]/u.test(part)))
    throw new UsageError("Unsafe Windows launcher path");
  const nativeLaunch = windows ? launch.map((p) => (p.includes(" ") ? `"${p}"` : p)) : launch;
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
  const read = async () => {
    const output = await run(codex ? ["list", "--json"] : ["list"]);
    return { remote: connection(agent, output), local: localConnection(agent, output, launch) };
  };
  const before = await read();
  const details = { agent, scope, endpoint, launch };
  if (!apply || !Object.values(before).includes("missing")) return { ...details, ...before };
  if (before.remote === "missing") {
    const catalog = await tool();
    if (!catalog.tools.some((t: { name: string }) => t.name === "search_skills"))
      throw new UsageError("Store discovery unavailable");
    await run(
      codex ? ["add", name, "--url", endpoint] : ["add", "--transport", "http", "--scope", scope, name, endpoint],
    );
  }
  if (before.local === "missing") {
    await run(
      codex
        ? ["add", localName, "--", ...nativeLaunch]
        : ["add", "--transport", "stdio", "--scope", scope, localName, "--", ...nativeLaunch],
    );
  }
  const after = await read();
  for (const key of ["remote", "local"] as const)
    if (before[key] === "missing" && after[key] !== "configured")
      throw new UsageError(`Could not confirm ${key} MCP setup. Inspect settings before retrying.`);
  return { ...details, ...after, restart: true };
}
