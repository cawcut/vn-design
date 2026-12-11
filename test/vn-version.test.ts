import { writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import "../src/commands.js";
import { main } from "../src/cli/main.js";
import { loadPack } from "../src/pack/load.js";
import {
  compareVersions,
  minVersionText,
  parseVersion,
  parseVnRuntime,
  readWorkspaceLine,
  vnVersionWarning,
} from "../src/pack/version.js";
import { planProduction } from "../src/plan/plan.js";
import { makeGridPack } from "./helpers/grid-pack.js";
import { memoryIo } from "./helpers/io.js";

const vn = { min_version: { windows: "0.6.4.282", macos: "1.7.0" } };

describe("comparing VN versions", () => {
  it("reads versions made of numbers and dots, and nothing else", () => {
    expect(parseVersion("0.7.1.304")).toEqual([0, 7, 1, 304]);
    expect(parseVersion(" 1.8.0 ")).toEqual([1, 8, 0]);
    expect(parseVersion("1.7.0 (289)")).toEqual([1, 7, 0, 289]); // macOS writes the build in brackets
    for (const bad of ["", "VN 1.8", "1.8.x", "MCP 2026-12", "1..2"]) expect(parseVersion(bad), bad).toBeNull();
  });

  it("compares number by number, not as text, and a missing part counts as 0", () => {
    const cmp = (a: string, b: string) => Math.sign(compareVersions(a, b));
    expect(cmp("0.6.4.282", "0.6.4.282")).toBe(0);
    expect(cmp("0.6.4.99", "0.6.4.282")).toBe(-1);
    expect(cmp("0.10.0", "0.9.9.9")).toBe(1);
    expect(cmp("1.7", "1.7.0.0")).toBe(0);
    expect(cmp("1.7.0", "1.8.0")).toBe(-1);
    expect(cmp("1.7.0 (289)", "1.7.0.289")).toBe(0);
    expect(cmp("1.7.0 (289)", "1.7.0 (300)")).toBe(-1);
    expect(cmp("1.7.0 (289)", "1.7.0")).toBe(1);
    expect(cmp("1.x", "1.0")).toBe(-1); // a part that is not a number sorts first
  });

  it("reads the version and the platform from the first line of get_workspace", () => {
    expect(readWorkspaceLine("VN 0.7.1.304 on windows, file access unrestricted.\nmore")).toEqual({
      version: "0.7.1.304",
      platform: "windows",
    });
    expect(readWorkspaceLine("VN 1.8.0 on macOS")).toEqual({ version: "1.8.0", platform: "macos" });
    expect(readWorkspaceLine("VN 1.7.0 (289) on macos, file access")).toEqual({
      version: "1.7.0.289",
      platform: "macos",
    });
    expect(readWorkspaceLine("nothing here")).toEqual({});
  });

  it("prints vn.min_version for a brief: one text, or a version for each platform", () => {
    expect(minVersionText(vn.min_version)).toBe("Windows 0.6.4.282, macOS 1.7.0");
    expect(minVersionText({ macos: "1.7.0 (917)" })).toBe("macOS 1.7.0 (917)");
    expect(minVersionText("0.6.4")).toBe("0.6.4");
    expect(minVersionText(undefined)).toBe("?");
    expect(minVersionText({})).toBe("?");
  });

  it("takes the VN a plan is for from a version or a get_workspace line, with the platform from a flag, the line or the host", () => {
    expect(parseVnRuntime("0.7.1.304", "windows", "linux")).toEqual({ version: "0.7.1.304", platform: "windows" });
    expect(parseVnRuntime("VN 1.8.0 on macos, more", undefined, "windows")).toEqual({
      version: "1.8.0",
      platform: "macos",
    });
    expect(parseVnRuntime("0.7.1", undefined, "windows")).toEqual({ version: "0.7.1", platform: "windows" });
    expect(parseVnRuntime("1.7.0 (289)", "macos", "windows")).toEqual({ version: "1.7.0.289", platform: "macos" });
    expect(() => parseVnRuntime("soon", undefined, "windows")).toThrow("--vn-version must be a version");
    expect(() => parseVnRuntime("0.7.1", "linux", "windows")).toThrow("--platform must be windows or macos");
    expect(() => parseVnRuntime("0.7.1", undefined, "linux")).toThrow("give --platform");
  });

  it("warns for an older VN, says when it cannot compare, and is silent for the same or a newer one", () => {
    expect(vnVersionWarning(vn, { version: "0.6.4.282", platform: "windows" })).toBeNull();
    expect(vnVersionWarning(vn, { version: "0.7.1.304", platform: "windows" })).toBeNull();
    expect(vnVersionWarning(vn, { version: "1.8.0", platform: "macos" })).toBeNull();
    expect(
      vnVersionWarning({ min_version: { macos: "1.7.0 (289)" } }, { version: "1.7.0 (289)", platform: "macos" }),
    ).toBeNull();
    expect(
      vnVersionWarning({ min_version: { macos: "1.7.0 (289)" } }, { version: "1.7.0 (250)", platform: "macos" }),
    ).toContain("older than");
    expect(vnVersionWarning(vn, { version: "0.6.1.200", platform: "windows" })).toContain(
      "VN 0.6.1.200 is older than the oldest this pack is meant for on windows (0.6.4.282)",
    );
    expect(vnVersionWarning(vn, { version: "1.6.9", platform: "macos" })).toContain("(1.7.0)");
    expect(vnVersionWarning({ min_version: "0.6.4" }, { version: "0.5.0", platform: "windows" })).toContain(
      "older than",
    );
    expect(vnVersionWarning({ min_version: { macos: "1.7.0" } }, { version: "0.7.1", platform: "windows" })).toContain(
      "names no oldest VN for windows",
    );
    expect(
      vnVersionWarning({ min_version: { windows: "MCP 2026-12" } }, { version: "0.7.1", platform: "windows" }),
    ).toContain("cannot be compared");
  });
});

describe("plan with the VN version", () => {
  const setup = async () => {
    const dir = await makeGridPack({});
    const image = path.join(path.dirname(dir), "city.png");
    await writeFile(image, "png");
    const inputs = path.join(path.dirname(dir), "in.json");
    await writeFile(inputs, JSON.stringify({ main_image: path.basename(image), title: "Night city" }));
    return { dir, inputs };
  };

  it("adds a warning, not a problem, when VN is older than the pack's oldest", async () => {
    const { dir } = await setup();
    const pack = await loadPack(dir);
    const old = await planProduction({ pack, inputs: {}, vn: { version: "0.5.0", platform: "windows" } });
    expect(old.warnings.some((w) => w.includes("is older than the oldest this pack is meant for"))).toBe(true);
    expect(old.inputProblems.join("")).not.toContain("older");
    const fine = await planProduction({ pack, inputs: {}, vn: { version: "0.7.1.304", platform: "windows" } });
    expect(fine.warnings.some((w) => w.includes("older than"))).toBe(false);
  });

  it("plan --vn-version takes a version or the get_workspace line, and keeps the exit code at 0", async () => {
    const { dir, inputs } = await setup();
    const run = async (...extra: string[]) => {
      const io = memoryIo();
      const code = await main(["plan", dir, "--inputs", inputs, "--format", "text", ...extra], io);
      return { code, out: io.out.join("") };
    };
    const a = await run("--vn-version", "0.5.0", "--platform", "windows");
    expect(a.code).toBe(0);
    expect(a.out).toContain("warning: VN 0.5.0 is older than the oldest this pack is meant for on windows");
    const b = await run("--vn-version", "VN 1.6.0 on macos, file access unrestricted.");
    expect(b.out).toContain("warning: VN 1.6.0 is older than the oldest this pack is meant for on macos (1.7.0)");
    expect((await run("--vn-version", "0.9.0", "--platform", "windows")).out).not.toContain("older than");
    expect((await run()).out).not.toContain("older than");
  });

  it("refuses a version it cannot read, a wrong platform, and a platform without a version", async () => {
    const { dir, inputs } = await setup();
    const code = (...extra: string[]) => main(["plan", dir, "--inputs", inputs, ...extra], memoryIo());
    expect(await code("--vn-version", "soon")).not.toBe(0);
    expect(await code("--vn-version", "0.7.1", "--platform", "linux")).not.toBe(0);
    expect(await code("--platform", "windows")).not.toBe(0);
  });
});
