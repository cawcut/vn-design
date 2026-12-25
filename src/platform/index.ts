import path from "node:path";
import type { Io } from "../cli/io.js";

export type OsKind = "windows" | "macos" | "linux";

/** Every platform difference lives here; other modules never test the platform themselves. */
export interface PlatformInfo {
  os: OsKind;
  /** Where run folders and the metrics file go by default: beside the user's videos, never inside a skill. */
  runsDir: string;
  /** VN's MCP inbox that reference media must be copied into, or null when VN reads any user path. */
  vnInboxDir: string | null;
  ffmpegInstallHint: string;
  /** Whether VN can cut out a person from video on this platform. */
  videoCutout: boolean;
}

/** Paths and hints for the platform the CLI runs on. */
export function platformInfo(io: Pick<Io, "platform" | "home">): PlatformInfo {
  switch (io.platform) {
    case "win32":
      return {
        os: "windows",
        runsDir: path.join(io.home, "Videos", "vn-design-runs"),
        vnInboxDir: null,
        ffmpegInstallHint: "winget install Gyan.FFmpeg",
        videoCutout: true,
      };
    case "darwin":
      return {
        os: "macos",
        runsDir: path.join(io.home, "Movies", "vn-design-runs"),
        vnInboxDir: path.join(io.home, "Movies", "VN", "MCP", "inbox"),
        ffmpegInstallHint: "brew install ffmpeg",
        videoCutout: true,
      };
    default:
      return {
        os: "linux",
        runsDir: path.join(io.home, "vn-design-runs"),
        vnInboxDir: null,
        ffmpegInstallHint: "Install ffmpeg with your package manager",
        videoCutout: false,
      };
  }
}
