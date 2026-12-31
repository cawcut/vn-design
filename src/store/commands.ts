import { parseArgs } from "node:util";
import { UsageError } from "../cli/errors.js";
import type { Io } from "../cli/io.js";
import { registerCommand } from "../cli/main.js";
import { release, tool } from "./client.js";
import { install, inventory, location, saveZip, validSlug } from "./local.js";
import { setup } from "./setup.js";

export async function store(argv: string[], io: Io) {
  const [action, ...args] = argv;
  const { values: v, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      agent: { type: "string" },
      scope: { type: "string" },
      resource: { type: "boolean" },
      confirm: { type: "string" },
      apply: { type: "boolean" },
      category: { type: "string" },
      output: { type: "string" },
      tag: { type: "string" },
    },
  });
  if (action === "search") {
    const filters: Record<string, string> = {};
    for (const key of ["category", "agent", "tag", "output"] as const) if (v[key]) filters[key] = v[key];
    if (positionals.length) filters.query = positionals.join(" ");
    if (!Object.keys(filters).length) throw new UsageError("Supply keywords or a filter");
    return JSON.parse((await tool("search_skills", filters)).content[0].text);
  }
  const slug = positionals[0];
  if (["download", "install", "info", "update"].includes(action ?? "")) {
    if (!slug || !validSlug.test(slug) || positionals.length !== 1) throw new UsageError("Supply one Store slug");
    if (action === "download") return saveZip(io.cwd, await release(slug), v.confirm);
    if (action === "info") return release(slug);
  } else if (positionals.length) throw new UsageError("Unexpected arguments");
  const agent = v.agent ?? "codex";
  const scope = v.scope ?? (action === "setup" ? "user" : "project");
  if (!["codex", "claude-code"].includes(agent) || !["user", "project"].includes(scope))
    throw new UsageError("Choose --agent codex|claude-code and --scope user|project");
  if (action === "setup") return setup(io, agent, scope, !!v.apply);
  const base = scope === "project" ? io.cwd : io.home;
  const folder = v.resource
    ? ".vn-store"
    : agent === "claude-code"
      ? ".claude"
      : scope === "user"
        ? ".codex"
        : ".agents";
  const root = await location(base, folder);
  if (action === "list") return inventory(root);
  if (action === "check") {
    const results = [];
    for (const entry of await inventory(root)) {
      if (!entry?.managed) continue;
      try {
        const remote = await release(entry.slug);
        results.push({
          ...entry,
          published: remote.version,
          status: remote.version === entry.version && remote.sha256 === entry.sha256 ? "current" : "different",
        });
      } catch {
        results.push({ ...entry, status: "unavailable" });
      }
    }
    return results;
  }
  if (slug && (action === "install" || action === "update")) {
    const item = await release(slug);
    if (v.confirm === item.version) await location(base, folder, true);
    return install(root, item, action === "update", v.confirm);
  }
  throw new UsageError("store setup|search|info|list|download|install|check|update");
}
registerCommand("store", async (args, io) => ({ exit: 0, result: await store(args, io) }));
