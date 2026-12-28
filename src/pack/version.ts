import { UsageError } from "../cli/errors.js";
import { includes, isObject, nonEmpty, VN_PLATFORMS } from "./types.js";

export type VnPlatform = (typeof VN_PLATFORMS)[number];

/** The VN a production runs on: its version and the platform it runs on. */
export interface VnRuntime {
  version: string;
  platform: VnPlatform;
}

const PLATFORM_LABEL: Record<VnPlatform, string> = { windows: "Windows", macos: "macOS" };

/** The oldest VN a new pack is meant for, on each platform (the pack's owner may raise it). */
export const DEFAULT_MIN_VERSION: Record<VnPlatform, string> = { windows: "0.6.4.282", macos: "1.7.0 (917)" };

/** The oldest VN that renders 3D scenes (add_3d_build). */
export const MIN_3D_VERSION: Record<VnPlatform, string> = { windows: "0.7.2.319", macos: "1.9.0" };

/** The build number VN for macOS writes in brackets ("1.7.0 (289)") is the last part of the version, like "1.7.0.289" on Windows. */
const normalize = (v: string) => v.trim().replace(/^(\d+(?:\.\d+)*)\s*\((\d+)\)$/, "$1.$2");

/** Whether the text is numbers joined by dots ("0.7.1.304"), or the same with macOS's build in brackets ("1.7.0 (289)"). */
export const isVersion = (text: string) => /^\d+(\.\d+)*$/.test(normalize(text));

/** Below zero, zero or above zero: a is older than, the same as or newer than b. Compared number by number; a part that is not a number sorts first. */
export function compareVersions(a: string, b: string): number {
  const parts = (v: string) =>
    normalize(v)
      .split(".")
      .map((p) => (/^\d+$/.test(p) ? Number(p) : -1));
  const pa = parts(a);
  const pb = parts(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** What the first line of VN's get_workspace says ("VN 0.7.1.304 on windows, ..."); each part is left out when it is not there. The version is returned in its dotted form ("VN 1.7.0 (289) on macos" gives 1.7.0.289). */
export function readWorkspaceLine(text: string): { version?: string; platform?: VnPlatform } {
  const raw = /\bVN (\d+(?:\.\d+)+(?:\s*\(\d+\))?)/.exec(text)?.[1];
  const version = raw === undefined ? undefined : normalize(raw);
  const platform = /\bon (windows|macos)\b/i.exec(text)?.[1]?.toLowerCase();
  return { ...(version ? { version } : {}), ...(platform ? { platform: platform as VnPlatform } : {}) };
}

/** Whether `min_version` names, for every platform, a version at least as new as `required`. */
export function hasVersions(min: unknown, required: Record<VnPlatform, string>): boolean {
  return VN_PLATFORMS.every((p) => {
    const v = minVersionFor(min, p);
    return v !== undefined && isVersion(v) && compareVersions(v, required[p]) >= 0;
  });
}

/** The --platform flag: windows or macos, or undefined when it is not given. */
export function checkPlatformFlag(value: string | undefined): VnPlatform | undefined {
  if (value !== undefined && !includes(VN_PLATFORMS, value)) {
    throw new UsageError(`--platform must be ${VN_PLATFORMS.join(" or ")}`);
  }
  return value;
}

/**
 * The VN a plan is for: `versionOrLine` is a version or the first line of get_workspace. The platform is `platform`
 * if given, else the one in that line, else the host's (when VN runs there).
 */
export function parseVnRuntime(versionOrLine: string, platform: string | undefined, hostOs: string): VnRuntime {
  const line = readWorkspaceLine(versionOrLine);
  const version = isVersion(versionOrLine) ? normalize(versionOrLine) : line.version;
  if (!version) {
    throw new UsageError("--vn-version must be a version like 0.7.1.304 or the first line of get_workspace");
  }
  const chosen = checkPlatformFlag(platform) ?? line.platform ?? (includes(VN_PLATFORMS, hostOs) ? hostOs : undefined);
  if (!chosen) throw new UsageError("give --platform windows or macos (VN does not run on this computer's system)");
  return { version, platform: chosen };
}

/** The oldest VN the pack names for a platform (`vn.min_version`, passed as `min`): its version for that platform, or the one text that stands for all. */
function minVersionFor(min: unknown, platform: VnPlatform): string | undefined {
  const text = isObject(min) ? min[platform] : min;
  return nonEmpty(text) ? text.trim() : undefined;
}

/** The oldest VN, for a brief: one text, or "Windows 0.6.4.282, macOS 1.7.0 (917)" for an object; "?" when there is none. */
export function minVersionText(min: unknown): string {
  if (nonEmpty(min)) return min.trim();
  const parts = VN_PLATFORMS.flatMap((p) =>
    isObject(min) && nonEmpty(min[p]) ? [`${PLATFORM_LABEL[p]} ${min[p].trim()}`] : [],
  );
  return parts.length ? parts.join(", ") : "?";
}

/** A warning when the VN in use is older than the pack's oldest for its platform (or cannot be compared); null when it is fine. */
export function vnVersionWarning(minVersion: unknown, run: VnRuntime): string | null {
  const min = minVersionFor(minVersion, run.platform);
  if (min === undefined) {
    return `the skill names no oldest VN for ${run.platform}: VN ${run.version} is not compared`;
  }
  if (!isVersion(run.version) || !isVersion(min)) {
    return `VN ${run.version} cannot be compared with the skill's oldest VN for ${run.platform} (${min})`;
  }
  return compareVersions(run.version, min) < 0
    ? `VN ${run.version} is older than the oldest this skill is meant for on ${run.platform} (${min}): some steps may fail or look different; update VN or check each step with preview_frames`
    : null;
}
