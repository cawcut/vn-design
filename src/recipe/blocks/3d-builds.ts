import { readFileSync } from "node:fs";
import path from "node:path";
import { UsageError } from "../../cli/errors.js";
import { PROJECT } from "../../flows/steps.js";
import { MIN_3D_VERSION } from "../../pack/version.js";
import type { BlockSpec } from "../types.js";
import { checkFrame, given, MAX_SECONDS, pathList } from "./shared.js";

/** add_3d_build takes at most this much script (the params put before it count). */
const MAX_SCRIPT_BYTES = 512 * 1024;
const TRACKS = ["overlay", "main"] as const;

/** The asset name ("reusable/box.js") of a script that is one of the skill's own files. */
function assetName(file: string, assets: readonly string[], dir: string, at: string): string {
  const name = assets.find((a) => path.join(dir, ...a.split("/")) === file);
  if (name === undefined) throw new UsageError(`${at}: must be an $asset of the skill`);
  if (!name.endsWith(".js")) throw new UsageError(`${at}: must be a .js file`);
  return name;
}

/** The script as VN gets it: the params as a constant before its first line, so the scene reads them by name. */
function sceneText(file: string, params: object, at: string): string {
  const text = `const PARAMS = ${JSON.stringify(params)};\n${readFileSync(file, "utf8")}`;
  if (Buffer.byteLength(text) > MAX_SCRIPT_BYTES)
    throw new UsageError(`${at}: the script with its params is over 512 KB`);
  return text;
}

/**
 * A 3D scene of the skill's own three.js script, rendered by VN into a video (add_3d_build): an overlay at a time, or a
 * clip of the main track. The script is code of the skill's author, so the step names it and the plan lists it.
 */
const scene3dBlock: BlockSpec = {
  name: "3d_builds",
  kind: "output",
  minVersion: MIN_3D_VERSION,
  args: {
    script: { type: "string", required: true, fromInput: true },
    // Values the script reads as PARAMS.
    params: { type: "object" },
    // Files the script loads as assets/<file name>.
    assets: { type: "string[]", fromInput: true },
    track: { type: "string", enum: [...TRACKS] },
    // overlay: where it starts. main: the clip it goes before (the end when left out).
    at: { type: "number", min: 0, max: MAX_SECONDS },
    insert_at: { type: "integer", min: 0 },
    duration: { type: "number", min: 0.1, max: 3600, required: true },
    fps: { type: "integer", min: 1, max: 120 },
    width: { type: "integer", min: 16, max: 3840 },
    height: { type: "integer", min: 16, max: 3840 },
    background: { type: "string" },
    frame: { type: "object" },
    opacity: { type: "number", min: 0, max: 1 },
    rotation: { type: "number", min: -3600, max: 3600 },
  },
  run(a, ctx) {
    const at = `${ctx.where} 3d_builds`;
    const track = (a.track as (typeof TRACKS)[number] | undefined) ?? "overlay";
    if (track === "overlay") {
      if (a.at === undefined) throw new UsageError(`${at}.at: needed for an overlay`);
      if (a.insert_at !== undefined) throw new UsageError(`${at}.insert_at: only for the main track`);
    } else {
      for (const k of ["at", "frame", "opacity", "rotation"]) {
        if (a[k] !== undefined) throw new UsageError(`${at}.${k}: only for an overlay`);
      }
    }
    if ((a.width === undefined) !== (a.height === undefined))
      throw new UsageError(`${at}: width and height go together`);
    for (const k of ["width", "height"]) {
      if (a[k] !== undefined && (a[k] as number) % 2 !== 0) throw new UsageError(`${at}.${k}: must be even`);
    }
    if (a.frame !== undefined) checkFrame(a.frame, at);
    const dir = ctx.pack.dir;
    const script = assetName(a.script as string, ctx.pack.assets ?? [], dir, `${at}.script`);
    const assets = a.assets === undefined ? [] : pathList(a.assets, `${at}.assets`);
    // VN serves each file as assets/<its name>, and the name of a user's file is only known now.
    const params = {
      ...(a.params as object | undefined),
      ...(assets.length ? { files: assets.map((f) => path.basename(f)) } : {}),
    };
    ctx.steps.add(
      "add_3d_build",
      {
        projectId: PROJECT,
        script: sceneText(a.script as string, params, `${at}.script`),
        track,
        ...given(a, {
          at: "atSec",
          insert_at: "insertAt",
          duration: "durationSec",
          fps: "fps",
          width: "width",
          height: "height",
          background: "background",
          frame: "frame",
          opacity: "opacity",
          rotation: "rotation",
        }),
        ...(assets.length ? { assets } : {}),
      },
      { saveAs: ctx.as ?? null, rebase: "bound", scriptAsset: script },
    );
    ctx.notes.push(
      `3d_builds runs the skill's script ${script} inside VN to render the scene; a long one runs as a job (follow it with get_job, do not add it again).`,
    );
  },
};

export const SCENE_BLOCKS: BlockSpec[] = [scene3dBlock];
