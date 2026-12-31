import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { crc32, inflateRawSync } from "node:zlib";
import { UsageError } from "../cli/errors.js";

export function verifyChecksum(zip: Buffer, sha: string) {
  if (createHash("sha256").update(zip).digest("hex") !== sha) throw new UsageError("Store ZIP checksum mismatch");
}

export const limit = 128 * 1024 * 1024;
function check(ok: unknown): asserts ok {
  if (!ok) throw new UsageError("Unsafe, unsupported or corrupt Store ZIP");
}

// Read only ordinary single-disk Store archives. Never delegate paths, links or
// file modes to an external extractor. The destination must be a fresh directory.
export async function extract(zip: Buffer, sha: string, dir: string, resource = false) {
  verifyChecksum(zip, sha);
  const end = zip.lastIndexOf(Buffer.from("504b0506", "hex"));
  check(
    end >= 0 &&
      end + 22 <= zip.length &&
      end + 22 + zip.readUInt16LE(end + 20) === zip.length &&
      zip.readUInt32LE(end + 4) === 0,
  );
  let pos = zip.readUInt32LE(end + 16);
  const start = pos,
    count = zip.readUInt16LE(end + 10);
  check(
    count > 0 && count <= 5000 && count === zip.readUInt16LE(end + 8) && start + zip.readUInt32LE(end + 12) === end,
  );
  let total = 0;
  const paths = new Set<string>();
  const entries = [];
  for (let i = 0; i < count; i++) {
    check(pos + 46 <= end && zip.readUInt32LE(pos) === 0x02014b50);
    const u16 = (n: number) => zip.readUInt16LE(pos + n),
      u32 = (n: number) => zip.readUInt32LE(pos + n);
    const offset = u32(42),
      method = u16(10),
      size = u32(24),
      packed = u32(20),
      nameLength = u16(28),
      type = u32(38) >>> 28;
    const raw = zip.subarray(pos + 46, pos + 46 + nameLength);
    const name = new TextDecoder("utf-8", { fatal: true }).decode(raw);
    const folder = name.endsWith("/");
    const parts = (folder ? name.slice(0, -1) : name).split("/");
    const key = name.normalize("NFC").toLowerCase();
    check(!paths.has(key) && !(u16(8) & 1) && [0, 8].includes(method) && (!type || type === (folder ? 4 : 8)));
    paths.add(key);
    for (const part of parts)
      check(
        part &&
          !/[\\:*?"<>|\p{Cc}]|[. ]$/u.test(part) &&
          !/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part) &&
          !/^\.vn-store\.json$/i.test(part),
      );
    check(
      offset + 30 <= start &&
        zip.readUInt32LE(offset) === 0x04034b50 &&
        zip.readUInt16LE(offset + 8) === method &&
        zip.readUInt16LE(offset + 26) === nameLength &&
        zip.subarray(offset + 30, offset + 30 + nameLength).equals(raw),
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
        "Resource package: follow its publisher guide and confirm a separate resource destination with --resource",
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
