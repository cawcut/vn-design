import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { endpoint, origin } from "../src/store/client.js";
import { store } from "../src/store/commands.js";
import { connection } from "../src/store/setup.js";
import { memoryIo } from "./helpers/io.js";

function zip(path: string, mode = 8) {
  const name = Buffer.from(path),
    data = Buffer.from("test"),
    compressed = deflateRawSync(data);
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50);
  header.writeUInt16LE(8, 8);
  header.writeUInt32LE(crc32(data), 14);
  header.writeUInt32LE(compressed.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(name.length, 26);
  const local = Buffer.concat([header, name, compressed]);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50);
  header.copy(central, 6, 4);
  central.writeUInt32LE(mode * 2 ** 28, 38);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(46 + name.length, 12);
  end.writeUInt32LE(local.length, 16);
  return Buffer.concat([local, central, name, end]);
}
let root: string;
let bytes: Buffer;
let version: string;
let badHash: boolean;
const run = (...args: string[]) => store(args, memoryIo({ cwd: root, home: root }));
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "store-cli-"));
  bytes = zip("demo/SKILL.md");
  version = "1";
  badHash = false;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, options: RequestInit) => {
      if (url === `${origin}/media/1`) return new Response(new Uint8Array(bytes));
      expect(url).toBe(endpoint);
      const { name, arguments: args } = JSON.parse(String(options.body)).params;
      const structuredContent = {
        origin,
        slug: "demo",
        version,
        installation: "zip",
        type: "Style Pack",
        agents: ["Codex"],
        downloadUrl: `${origin}/media/1`,
        sha256: badHash ? "a".repeat(64) : createHash("sha256").update(bytes).digest("hex"),
      };
      return Response.json({ result: { structuredContent, content: [{ text: JSON.stringify({ name, args }) }] } });
    }),
  );
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(root, { recursive: true, force: true });
});
it("sends only the search terms and explicit filters", async () => {
  expect(await run("search", "interview highlights", "--agent", "codex", "--output", "video")).toEqual({
    name: "search_skills",
    args: { query: "interview highlights", agent: "codex", output: "video" },
  });
});
it("previews, installs and backs up edited files on explicit update", async () => {
  expect(await run("install", "demo")).toMatchObject({ status: "confirmation-required" });
  expect(await readdir(root)).toEqual([]);
  await expect(run("install", "demo", "--confirm", "2")).rejects.toThrow(/version changed/);
  expect(await run("install", "demo", "--confirm", "1")).toMatchObject({ status: "installed" });
  expect(await run("install", "demo")).toMatchObject({ status: "current" });
  const file = join(root, ".agents/skills/demo/SKILL.md");
  await writeFile(file, "edits");
  version = "2";
  expect(await run("check")).toMatchObject([{ status: "different" }]);
  badHash = true;
  await expect(run("update", "demo", "--confirm", "2")).rejects.toThrow(/checksum/);
  expect(await readFile(file, "utf8")).toBe("edits");
  badHash = false;
  const { backup } = await run("update", "demo", "--confirm", "2");
  expect(await readFile(join(backup, "SKILL.md"), "utf8")).toBe("edits");
  expect(await readFile(file, "utf8")).toBe("test");
  expect(await run("check")).toMatchObject([{ status: "current" }]);
});
it("never replaces unmanaged files", async () => {
  const dest = join(root, ".agents/skills/demo");
  await mkdir(dest, { recursive: true });
  await writeFile(join(dest, "SKILL.md"), "mine");
  expect(await run("list")).toMatchObject([{ managed: false }]);
  await expect(run("update", "demo", "--confirm", "1")).rejects.toThrow(/Unmanaged/);
});
it("keeps manifest resources outside the agent directory", async () => {
  bytes = zip("manifest.json");
  await expect(run("install", "demo", "--confirm", "1")).rejects.toThrow(/resource/);
  await run("install", "demo", "--resource", "--confirm", "1");
  expect(await run("list")).toEqual([]);
  expect(await run("list", "--resource")).toMatchObject([{ managed: true }]);
});
it.each([
  ["../SKILL.md", 8],
  ["SKILL.md", 10],
  ["/SKILL.md", 8],
  ["a\\SKILL.md", 8],
] as const)("rejects unsafe ZIP entry %s", async (path, mode) => {
  bytes = zip(path, mode);
  await expect(run("install", "demo", "--confirm", "1")).rejects.toThrow(/Unsafe/);
  expect(await run("list")).toEqual([]);
});
it("recognizes aliases, conflicts and disabled servers", () => {
  expect(connection("codex", JSON.stringify([{ name: "alias", enabled: false, transport: { url: endpoint } }]))).toBe(
    "disabled",
  );
  expect(connection("codex", JSON.stringify([{ name: "vn-skill-store", transport: {} }]))).toBe("conflict");
  expect(connection("claude-code", `alias: ${endpoint}/ (HTTP)`)).toBe("configured");
});
