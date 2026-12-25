import path from "node:path";
import { describe, expect, it } from "vitest";
import { platformInfo } from "../src/platform/index.js";

const home = path.resolve("/home-for-test");

describe("platformInfo", () => {
  it("windows defaults", () => {
    const p = platformInfo({ platform: "win32", home });
    expect(p).toEqual({
      os: "windows",
      runsDir: path.join(home, "Videos", "vn-design-runs"),
      vnInboxDir: null,
      ffmpegInstallHint: "winget install Gyan.FFmpeg",
      videoCutout: true,
    });
  });

  it("macos defaults", () => {
    const p = platformInfo({ platform: "darwin", home });
    expect(p).toEqual({
      os: "macos",
      runsDir: path.join(home, "Movies", "vn-design-runs"),
      vnInboxDir: path.join(home, "Movies", "VN", "MCP", "inbox"),
      ffmpegInstallHint: "brew install ffmpeg",
      videoCutout: true,
    });
  });

  it("linux is reported but not special-cased", () => {
    const p = platformInfo({ platform: "linux", home });
    expect(p.os).toBe("linux");
    expect(p.runsDir).toBe(path.join(home, "vn-design-runs"));
    expect(p.vnInboxDir).toBeNull();
    expect(p.ffmpegInstallHint).toBe("Install ffmpeg with your package manager");
  });
});
