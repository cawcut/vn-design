import { createInterface } from "node:readline";
import type { Io } from "../cli/io.js";
import { store } from "./commands.js";
import { validSlug } from "./local.js";

const actions = {
  download_skill: ["download", "Save a verified Store ZIP in the current project without extraction or installation."],
  install_skill: ["install", "Install a verified Store package into the agent directory. Never runs package scripts."],
  list_installed_skills: ["list", "Read installed skills, versions and Store management status locally."],
  check_updates: [
    "check",
    "Compare managed receipts with published versions. Sends managed slugs only. A difference can be a rollback.",
  ],
  update_skill: ["update", "Replace a managed skill after approval. Keep a backup including local edits."],
} as const;
type Tool = keyof typeof actions;
const target = {
  scope: {
    type: "string",
    enum: ["project", "user"],
    description: "Default project. Only choose user scope on explicit request.",
  },
  resource: {
    type: "boolean",
    description: "Use the separate .vn-store/resources location for manifest-only packages.",
  },
};
const write = {
  slug: { type: "string", pattern: validSlug.source },
  confirmVersion: {
    type: "string",
    minLength: 1,
    description: "Omit for preview. Supply the exact version only after explicit approval of version and destination.",
  },
};
export const tools = Object.entries(actions).map(([name, [action, description]]) => {
  const readOnly = action === "list" || action === "check";
  return {
    name,
    description: description + (readOnly ? "" : " Preview first without confirmVersion. Ask before writing."),
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { ...(action === "download" ? {} : target), ...(readOnly ? {} : write) },
      required: readOnly ? [] : ["slug"],
    },
    annotations: { readOnlyHint: readOnly, destructiveHint: action === "update", openWorldHint: action !== "list" },
  };
});

function argsFor(name: Tool, params: Record<string, unknown>, agent: string) {
  const [action] = actions[name];
  const args: string[] = [action];
  const tool = tools.find((t) => t.name === name);
  if (!tool || Object.keys(params).some((k) => !Object.hasOwn(tool.inputSchema.properties, k))) return;
  const { slug, confirmVersion, scope, resource } = params;
  if (tool.inputSchema.required.length) {
    if (typeof slug !== "string" || !validSlug.test(slug)) return;
    args.push(slug);
    if (confirmVersion !== undefined) {
      if (typeof confirmVersion !== "string" || !confirmVersion) return;
      args.push(`--confirm=${confirmVersion}`);
    }
  }
  if (scope !== undefined && scope !== "project" && scope !== "user") return;
  if (resource !== undefined && typeof resource !== "boolean") return;
  if (resource) args.push("--resource");
  if (scope) args.push("--scope", scope);
  return [...args, "--agent", agent];
}

// Line-delimited JSON-RPC. Serialize requests to avoid overlapping local writes.
// Only the five fixed operations below can reach the CLI. Never dispatch raw argv.
export function session(io: Io, agent: string) {
  let initialized = false;
  return async (line: string) => {
    let req: {
      jsonrpc: string;
      id?: string | number;
      method: string;
      params?: { protocolVersion?: string; name?: string; arguments?: Record<string, unknown> };
    };
    try {
      req = JSON.parse(line);
    } catch {
      return { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON" } };
    }
    const { id, method, params } = req ?? {};
    const base = { jsonrpc: "2.0", id: id ?? null };
    const error = (code: number, message: string) => ({ ...base, error: { code, message } });
    if (req?.jsonrpc !== "2.0" || typeof method !== "string") return error(-32600, "Invalid request");
    if (id === undefined) return;
    if (method === "ping") return { ...base, result: {} };
    if (method === "initialize") {
      initialized = true;
      const version = params?.protocolVersion ?? "";
      return {
        ...base,
        result: {
          protocolVersion: ["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"].includes(version)
            ? version
            : "2025-11-25",
          capabilities: { tools: {} },
          serverInfo: { name: "vn-design-local", version: "1.0.0" },
        },
      };
    }
    if (!initialized) return error(-32600, "Initialize first");
    if (method === "tools/list") return { ...base, result: { tools } };
    if (method !== "tools/call") return error(-32601, "Unknown method");
    const input = params?.arguments ?? {};
    if (
      typeof params?.name !== "string" ||
      !Object.hasOwn(actions, params.name) ||
      typeof input !== "object" ||
      Array.isArray(input)
    )
      return error(-32602, "Unknown tool or invalid arguments");
    const args = argsFor(params.name as Tool, input, agent);
    if (!args) return error(-32602, "Invalid arguments");
    try {
      const result = await store(args, io);
      return { ...base, result: { content: [{ type: "text", text: JSON.stringify(result) }] } };
    } catch (e) {
      return {
        ...base,
        result: {
          isError: true,
          content: [{ type: "text", text: e instanceof Error ? e.message : "Store operation failed" }],
        },
      };
    }
  };
}

export async function serve(args: string[], io: Io) {
  const agent = args[1] ?? "codex";
  if (args.length && (args.length !== 2 || args[0] !== "--agent" || !["codex", "claude-code"].includes(agent)))
    throw new Error("mcp [--agent codex|claude-code]");
  const handle = session(io, agent);
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    const response = await handle(line);
    if (response) io.stdout(`${JSON.stringify(response)}\n`);
  }
}
