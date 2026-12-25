// src/platform/index.ts
import path from "node:path";
function platformInfo(io) {
  switch (io.platform) {
    case "win32":
      return {
        os: "windows",
        runsDir: path.join(io.home, "Videos", "vn-design-runs"),
        vnInboxDir: null,
        ffmpegInstallHint: "winget install Gyan.FFmpeg",
        videoCutout: true
      };
    case "darwin":
      return {
        os: "macos",
        runsDir: path.join(io.home, "Movies", "vn-design-runs"),
        vnInboxDir: path.join(io.home, "Movies", "VN", "MCP", "inbox"),
        ffmpegInstallHint: "brew install ffmpeg",
        videoCutout: true
      };
    default:
      return {
        os: "linux",
        runsDir: path.join(io.home, "vn-design-runs"),
        vnInboxDir: null,
        ffmpegInstallHint: "Install ffmpeg with your package manager",
        videoCutout: false
      };
  }
}

export {
  platformInfo
};
