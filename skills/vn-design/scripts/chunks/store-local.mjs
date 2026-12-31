import {
  UsageError,
  registerCommand
} from "./cli-main.mjs";

// src/store/commands.ts
import { parseArgs } from "node:util";

// src/store/archive.ts
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { crc32, inflateRawSync } from "node:zlib";
function verifyChecksum(zip, sha) {
  if (createHash("sha256").update(zip).digest("hex") !== sha) throw new UsageError("Store ZIP checksum mismatch");
}
var limit = 128 * 1024 * 1024;
function check(ok) {
  if (!ok) throw new UsageError("Unsafe, unsupported or corrupt Store ZIP");
}
async function extract(zip, sha, dir, resource = false) {
  verifyChecksum(zip, sha);
  const end = zip.lastIndexOf(Buffer.from("504b0506", "hex"));
  check(
    end >= 0 && end + 22 <= zip.length && end + 22 + zip.readUInt16LE(end + 20) === zip.length && zip.readUInt32LE(end + 4) === 0
  );
  let pos = zip.readUInt32LE(end + 16);
  const start = pos, count = zip.readUInt16LE(end + 10);
  check(
    count > 0 && count <= 5e3 && count === zip.readUInt16LE(end + 8) && start + zip.readUInt32LE(end + 12) === end
  );
  let total = 0;
  const paths = /* @__PURE__ */ new Set();
  const entries = [];
  for (let i = 0; i < count; i++) {
    check(pos + 46 <= end && zip.readUInt32LE(pos) === 33639248);
    const u16 = (n) => zip.readUInt16LE(pos + n), u32 = (n) => zip.readUInt32LE(pos + n);
    const offset = u32(42), method = u16(10), size = u32(24), packed = u32(20), nameLength = u16(28), type = u32(38) >>> 28;
    const raw = zip.subarray(pos + 46, pos + 46 + nameLength);
    const name2 = new TextDecoder("utf-8", { fatal: true }).decode(raw);
    const folder = name2.endsWith("/");
    const parts = (folder ? name2.slice(0, -1) : name2).split("/");
    const key = name2.normalize("NFC").toLowerCase();
    check(!paths.has(key) && !(u16(8) & 1) && [0, 8].includes(method) && (!type || type === (folder ? 4 : 8)));
    paths.add(key);
    for (const part of parts)
      check(
        part && !/[\\:*?"<>|\p{Cc}]|[. ]$/u.test(part) && !/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part) && !/^\.vn-store\.json$/i.test(part)
      );
    check(
      offset + 30 <= start && zip.readUInt32LE(offset) === 67324752 && zip.readUInt16LE(offset + 8) === method && zip.readUInt16LE(offset + 26) === nameLength && zip.subarray(offset + 30, offset + 30 + nameLength).equals(raw)
    );
    const data = offset + 30 + nameLength + zip.readUInt16LE(offset + 28);
    total += size;
    check(data + packed <= start && total <= limit * 2);
    if (!folder) entries.push({ parts, method, size, crc: u32(16), bytes: zip.subarray(data, data + packed) });
    pos += 46 + nameLength + u16(30) + u16(32);
  }
  check(pos === end && entries.length);
  const first = entries[0]?.parts[0];
  const base = entries.every((e) => e.parts.length > 1 && e.parts[0] === first) ? 1 : 0;
  const roots = entries.filter((e) => e.parts.length === base + 1).map((e) => e.parts[base]);
  if (resource && roots.includes("SKILL.md")) throw new UsageError("Agent skill: omit --resource");
  if (!roots.includes("SKILL.md") && !(resource && roots.includes("manifest.json"))) {
    if (roots.includes("manifest.json"))
      throw new UsageError(
        "Resource package: follow its publisher guide and confirm a separate resource destination with --resource"
      );
    throw new UsageError("No unique package root with SKILL.md");
  }
  for (const e of entries) {
    const data = e.method === 0 ? e.bytes : inflateRawSync(e.bytes, { maxOutputLength: e.size + 1 });
    check(data.length === e.size && crc32(data) === e.crc);
    const parts = e.parts.slice(base);
    await mkdir(join(dir, ...parts.slice(0, -1)), { recursive: true });
    await writeFile(join(dir, ...parts), data, { flag: "wx" });
  }
}

// src/store/client.ts
var origin = "https://skill.vlognow.me";
var endpoint = `${origin}/mcp`;
async function request(url, options = {}, max = 4 * 1024 * 1024) {
  const res = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(6e4) });
  if (!res.ok || !res.body) throw new UsageError(`Store HTTP ${res.status}`);
  let size = 0;
  const chunks = [];
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > max) throw new UsageError("Store response is too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function tool(name2, args = {}) {
  const data = await request(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: name2 ? "tools/call" : "tools/list",
      params: name2 ? { name: name2, arguments: args } : {}
    })
  });
  const { result } = JSON.parse(data.toString());
  if (!result || result.isError) throw new UsageError(`Store request failed or skill unavailable: ${name2}`);
  return result;
}
async function release(slug) {
  const item = (await tool("get_skill", { slug })).structuredContent;
  if (item.origin !== origin || item.slug !== slug || !item.version) throw new UsageError("Unexpected Store response");
  return item;
}
async function download(item) {
  if (item.installation !== "zip" || !item.downloadUrl?.startsWith(`${origin}/media/`) || new URL(item.downloadUrl).origin !== origin || !/^[a-f0-9]{64}$/.test(item.sha256))
    throw new UsageError("No verified Store ZIP. Consult the installation guide.");
  return request(item.downloadUrl, {}, limit);
}

// src/store/local.ts
import { link, lstat, mkdir as mkdir2, mkdtemp, readdir, readFile, rename, rm, writeFile as writeFile2 } from "node:fs/promises";
import { basename, join as join2 } from "node:path";
var validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var stat = (path) => lstat(path).catch((e) => {
  if (e.code !== "ENOENT") throw e;
  return void 0;
});
var entryPoint = (root) => basename(root) === "resources" ? "manifest.json" : "SKILL.md";
var receipt = ".vn-store.json";
async function inspect(root, slug) {
  const path = join2(root, slug);
  const entry = await stat(path);
  if (!entry) return;
  const skill = entry.isDirectory() && (await stat(join2(path, entryPoint(root))))?.isFile();
  const file = join2(path, receipt);
  const info = skill ? await stat(file) : void 0;
  if (info?.isFile() && info.size < 8192) {
    try {
      const r = JSON.parse(await readFile(file, "utf8"));
      if (r.origin === origin && r.slug === slug && typeof r.version === "string" && r.version && typeof r.sha256 === "string" && /^[a-f0-9]{64}$/.test(r.sha256))
        return { slug, path, managed: true, version: r.version, sha256: r.sha256 };
    } catch {
    }
  }
  return { slug, path, managed: false, version: null };
}
async function location(base, folder, create = false) {
  for (const part of [base, join2(base, folder), join2(base, folder, folder === ".vn-store" ? "resources" : "skills")]) {
    const info = await stat(part);
    if (info && !info.isDirectory()) throw new UsageError(`Refusing non-directory or symlink: ${part}`);
    if (!info && create) await mkdir2(part);
  }
  return join2(base, folder, folder === ".vn-store" ? "resources" : "skills");
}
async function inventory(root) {
  const out = [];
  if (await stat(root))
    for (const slug of await readdir(root)) {
      if (!validSlug.test(slug) || !(await stat(join2(root, slug)))?.isDirectory() || !(await stat(join2(root, slug, entryPoint(root))))?.isFile())
        continue;
      out.push(await inspect(root, slug));
    }
  return out;
}
async function install(root, item, update, confirmed) {
  const { slug, version, sha256 } = item;
  if (!validSlug.test(slug) || item.origin !== origin) throw new UsageError("Invalid Store identity");
  const dest = join2(root, slug);
  const existing = await inspect(root, slug);
  if (existing && !existing.managed) throw new UsageError("Unmanaged destination. No files changed.");
  if (existing?.version === version && existing.sha256 === sha256) return { status: "current", path: dest, version };
  if (Boolean(existing) !== update)
    throw new UsageError(existing ? "Use store update for an existing skill" : "No managed installation to update");
  if (!confirmed)
    return {
      status: "confirmation-required",
      version,
      sha256,
      path: dest,
      agents: item.agents,
      previous: existing?.version
    };
  if (confirmed !== version) throw new UsageError("Published version changed. Review again.");
  const bytes = await download(item);
  const parent = join2(root, "..");
  const temp = await mkdtemp(join2(parent, ".vn-stage-"));
  const stage = join2(temp, "package");
  let backup;
  try {
    await mkdir2(stage);
    await extract(bytes, sha256, stage, entryPoint(root) === "manifest.json");
    await writeFile2(join2(stage, receipt), JSON.stringify({ origin, slug, version, sha256 }), { flag: "wx" });
    if (JSON.stringify(await inspect(root, slug)) !== JSON.stringify(existing))
      throw new UsageError("Destination changed during installation");
    if (existing) {
      backup = join2(await mkdtemp(join2(parent, ".vn-backup-")), slug);
      await rename(dest, backup);
    }
    let swapped = false;
    try {
      await rename(stage, dest);
      swapped = true;
      if (!(await inspect(root, slug))?.managed) throw new UsageError("Invalid installation");
    } catch (error) {
      if (swapped) await rename(dest, stage);
      if (backup) await rename(backup, dest);
      throw error;
    }
    return { status: update ? "updated" : "installed", path: dest, version, backup };
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
async function saveZip(cwd, item, confirmed) {
  const { version, slug, sha256 } = item;
  if (!validSlug.test(slug) || item.origin !== origin) throw new UsageError("Invalid Store identity");
  const path = join2(cwd, `${slug}.zip`);
  if (await stat(path)) throw new UsageError(`Destination already exists: ${path}`);
  if (!confirmed) return { status: "confirmation-required", path, version, sha256 };
  if (confirmed !== version) throw new UsageError("Published version changed. Review again.");
  const bytes = await download(item);
  verifyChecksum(bytes, sha256);
  const temp = await mkdtemp(join2(cwd, ".vn-download-"));
  try {
    const staged = join2(temp, "package.zip");
    await writeFile2(staged, bytes, { flag: "wx" });
    await link(staged, path);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  return { status: "downloaded", path, version, sha256 };
}

// src/store/setup.ts
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
var name = "vn-skill-store";
function connection(agent, output) {
  if (agent === "codex") {
    const items = JSON.parse(output);
    const match = items.find(
      (item) => item.transport.url?.replace(/\/$/, "") === endpoint
    );
    if (match) return match.enabled ? "configured" : "disabled";
    if (items.some((item) => item.name === name)) return "conflict";
  } else {
    for (const line of output.split("\n"))
      if (line.trim().split(/\s+/).some((word) => word.replace(/\/$/, "") === endpoint))
        return "configured";
    if (output.includes(`${name}:`)) return "conflict";
  }
  return "missing";
}
var localName = "vn-design-local";
function localConnection(agent, output, launch) {
  if (agent === "codex") {
    const items = JSON.parse(output);
    for (const item of items) {
      const t = item.transport;
      if (t.command === launch[0] && JSON.stringify(t.args) === JSON.stringify(launch.slice(1)))
        return item.enabled ? "configured" : "disabled";
    }
    return items.some((i) => i.name === localName) ? "conflict" : "missing";
  }
  const rows = output.split("\n");
  if (rows.some((row) => row.includes(launch.join(" ")))) return "configured";
  return rows.some((row) => row.trim().startsWith(`${localName}:`)) ? "conflict" : "missing";
}
async function setup(io, agent, scope, apply) {
  const codex = agent === "codex";
  if (codex && scope !== "user")
    throw new UsageError("Codex MCP setup requires --scope user. Project skill installation is independent.");
  const command = codex ? "codex" : "claude";
  const entry = resolve(process.argv[1] ?? "");
  const launch = [process.execPath, entry, "mcp", "--agent", agent];
  const windows = io.platform === "win32";
  if (windows && launch.some((part) => /[&|<>^%!\r\n"]/u.test(part)))
    throw new UsageError("Unsafe Windows launcher path");
  const nativeLaunch = windows ? launch.map((p) => p.includes(" ") ? `"${p}"` : p) : launch;
  const run = async (args) => {
    try {
      return (await promisify(execFile)(command, ["mcp", ...args], {
        cwd: io.cwd,
        env: io.env,
        timeout: 3e4,
        shell: io.platform === "win32"
      })).stdout;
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
    if (!catalog.tools.some((t) => t.name === "search_skills"))
      throw new UsageError("Store discovery unavailable");
    await run(
      codex ? ["add", name, "--url", endpoint] : ["add", "--transport", "http", "--scope", scope, name, endpoint]
    );
  }
  if (before.local === "missing") {
    await run(
      codex ? ["add", localName, "--", ...nativeLaunch] : ["add", "--transport", "stdio", "--scope", scope, localName, "--", ...nativeLaunch]
    );
  }
  const after = await read();
  for (const key of ["remote", "local"])
    if (before[key] === "missing" && after[key] !== "configured")
      throw new UsageError(`Could not confirm ${key} MCP setup. Inspect settings before retrying.`);
  return { ...details, ...after, restart: true };
}

// src/store/commands.ts
async function store(argv, io) {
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
      tag: { type: "string" }
    }
  });
  if (action === "search") {
    const filters = {};
    for (const key of ["category", "agent", "tag", "output"]) if (v[key]) filters[key] = v[key];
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
  const folder = v.resource ? ".vn-store" : agent === "claude-code" ? ".claude" : scope === "user" ? ".codex" : ".agents";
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
          status: remote.version === entry.version && remote.sha256 === entry.sha256 ? "current" : "different"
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

export {
  validSlug,
  store
};
