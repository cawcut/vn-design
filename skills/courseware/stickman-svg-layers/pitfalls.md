# Pitfalls (measured on this skill's samples, 2026-11-27, VN 1.8.0)

## Voice-over
- **A newline in the `generate_tts` text → `internal_error (FlowRequest error -1)`**, with any voice. The same text joined into one line works. It took about 9 failed calls (including a re-login by the user and a change of voice) to find this. **Remove newlines first.**
- The error appears even when the user is properly signed in; do not treat it as a sign-in problem. `open_sign_in_page` opens nothing when already signed in.
- A project keeps only one voice-over; to generate again pass `replaceExisting: true`.
- VN splits the narration into a few chunks of about 13 s ("voiced captions"); there is **no per-sentence time**.
- An `atSec` past the end of the main track makes VN pad the main track with blank and lengthen the project; for a test use `atSec=0` and remove it afterwards with `remove_items`.
- The TTS price in the resource library is **per character** (0.008 per character). The preview estimate has not come out low, but the receipt is what counts.

## Captions
- VN's voiced captions cover the picture; the captions for the viewer are your own one-line phrases (rule 2 in `flow.md`). Run `--check` before the import and check frames after it.
- **All VN captions share one style**: an `update_text` on any one of them (font, size, position, opacity) applies to **all captions, including the voiced ones**.
- To hide the long voiced captions and keep their sound, give them opacity-0 keyframes (a caption with keyframes is not reached by style changes). That the sound stays was verified on an audio export (−19.3 LUFS, audible).
- Captions imported later with `import_srt` inherit opacity 0 and the font size, so call `update_text opacity=1` once more.
- `replaceExisting` deletes only SRT captions, not the voiced ones (verified).
- Caption size: VN's number is not pixels; **20 is too big on a 1920×1080 picture, and the user settled on 11.2** (bottom, y 0.9, one line).
- The font `SourceHanSansCN-Bold` is downloaded on first use.

## Element motion
- **An overlay scales and rotates about its own centre.** With a full-frame layer that is the middle of the picture, so there only `x`, `y` and opacity behave as expected, and scale suits only elements near the middle. An element that turns about a point other than its centre needs a small picture centred on that point (clock and timer hands), with the overlay `frame` aligned to it.
- Keyframes must be at least 0.05 s apart; before the first keyframe the element holds the first value. An overlay with keyframes can no longer be moved with `update_overlay`; use `set_keyframes`.
- `replace_media` keeps the keyframes; VN clears the crop when an overlay is swapped (this skill uses no crop).
- Overlays must end before the main track does; the overlays of the last shot must be more than 0.01 s shorter than it.
- **A door in a cross-section cannot really swing shut**: make the panel slide into the doorway from the right. A real swing would need an oblique view, which changes the style.

## SVG
- The lesson behind rule 1: scene 1 was first drawn as a whole picture and split only when motion was needed, so it had to be redrawn and rebuilt.
- The `canvas` that `add_svg` returns is the width and height of your `viewBox`; use it to check a tight canvas.
- Keep every stroke inside the `viewBox`, and use `add_clips scaleMode: fit` and overlay `fit: fit`, or it gets cut off.
- **No text inside the SVG** (VN controls the font); use VN text items.
- Arms close to the head look like "hair" or a "hat": to raise the arms, set the elbows outward (`ARMS_UP` and the first barbell shot were both redrawn for this).
- A hand over the mouth or holding a phone can only be suggested on a figure with no hands or face; fill it in with in-scene text ("Resist").

## Timing
- **Estimating shot times by character count is off by up to about 1 s** (shots 4.1 and 4.2 were off by 0.9–1.05 s). To match the narration, export the audio only and measure the pauses.
- A silence threshold of −38 dB and a minimum of 0.2 s catches the pauses between sentences and most comma pauses; fill the missed commas in proportion to character count.
- To retime, **add the new clips first, then delete the old ones**.

## Audio
- Loudness of the whole video: the narration as generated was −19.3 LUFS, true peak −3.7 dBTP. With `volume: 1.334` (+2.5 dB) keyframes on the voiced captions it is **−16.2 LUFS, −1.2 dBTP** (with 15 sound effects). VN has no limiter and −16.0 would pass −1 dBTP, so add no more.
- Read `when_not_to_use` in `get_resource` before choosing a sound effect. The intensity-4 "bling" is used only twice in a video.
- `analyze_audio` cannot measure a voiced caption directly; export first, then measure.
- Temporary audio-only exports stay in `~/Movies/VN/MCP/outbox/`; delete them after use.

## Process
- The user edits directly in VN (this time caption size, in-scene text position and keyframes). **Call `get_project_changes` every time you come back** and tell the user what changed before you act.
- The permission system may block a `generate_tts` call that only asks for an estimate, without `maxCredits`. Once the user has approved a limit, call it with `maxCredits`.

## Themes
- VN MCP's font search found no **Chinese handwriting font** (wanted for B1), so `TsangerShuYuanT-W05` was used. An empty search does not mean VN has none; look in VN's font library before making a B1 video.
- In A2.1 the shirt must be drawn **under** the arms and the short sleeves **over** them, or crossed arms are covered by the shirt.
- Background textures (grid, scanlines, floor grid) are barely visible in small previews; this faintness is intended. To make them stronger change the colours in the theme file, not the line weight.
- Clip the slanted lines of the perspective floor grid to the picture, or `lint_svg` reports that they leave the canvas.

## Second full run: project 40, "How to stop procrastinating" (hand-drawn `add_svg` route, 2026-11-27)
- **Route A**: all 53 overlays were drawn straight into VN with `add_svg`, with no SVG files; the main track held one white colour block. The voice-over was timed before drawing, so nothing was laid out as a placeholder and retimed. The voice-over worked first time (1.63 credits, Sage, the text as one line).
- **`clips` of `create_project` cannot hold only `color`** (it reports `Missing required argument 'clips[0].path'`). Create an empty project, then `add_clips` a `color: white` block.
- **With tight canvases, the `x` and `y` of `set_keyframes` are the absolute position of the element's centre, not an offset**: compute the `frame` centre (`x + width/2`, `y + height/2`), then add the offset. A full-frame layer's centre happens to be (0.5, 0.5), which is why writing them as fixed positions worked before. Example: `examples/motion_plan_project40.py`.
- **An element that scales while staying on the ground (a mountain "growing")**: scaling is about the overlay centre, so `y = ground line − (distance from ground to centre) × scale`, with keyframes on both `scale` and `y`.
- **Once the base is split into objects, a still thing that spans several shots (the floor line) is one layer laid over all those shots at once** (`floor_a`…`floor_d`, each 1% of the frame), not redrawn per shot.
- **Captions must be imported and checked on frames before you report "done"**: this time VN's long voiced captions were hidden before the one-line captions were imported, and the user saw a picture without captions. After `import_srt`, call `update_text` with `opacity: 1` (it inherits 0 from the hidden captions), the font and `y: 0.9`; the size can be given as `import_srt`'s `fontSize` (11.2).
- **Export**: the first export to the default outbox reported `output_not_writable`; pointing `outputDir` at the project folder worked. 1080p 30 fps, 48.1 s, 5.8 MB; the exported file measured **−16.4 LUFS / −1.0 dBTP** (narration as generated −19.8 / −3.8, `volume 1.38` ≈ +2.8 dB, 17 sound effects), the same as the audio-only export. The true peak sits right at the −1.0 limit, with no headroom.
- **The black frame check needs only VN (no ffmpeg)**: `extract_frame` took 97 frames of the exported mp4, one every 0.5 s (`maxSize` 192), and `tools/check_black_frames.py` measured their luminance: mean 238.5–248.8, no black or blank frame. `detect_scenes` (threshold 0.3) reported not one cut on hard cuts against white, so it cannot be used for this.

## Engine and collaboration
- **macOS QuickLook (`qlmanage`) draws an SVG whose `viewBox` origin is not `0 0` wrongly** (only part of it), while VN draws both kinds correctly. The engine therefore uses origin `0 0` plus `translate`. When a piece is missing from a local contact sheet, suspect the renderer before the file (checked in a VN test project on 2026-11-27).
- `qlmanage -t` only makes square thumbnails and crops wide images; `engine.render` pads to a square first and crops back with ffmpeg.
- `xstack` needs every tile of a contact sheet to have the same height; scale and pad layers of different aspect into one box first (`engine.render` does).
- A prop without `x` / `y` in the storyboard uses the prop's own default (the floor's is y=0.796), not the middle of the frame.
- Timing map: estimating all sentence boundaries at once from the whole video's character count drifts further as it goes (on the first sample the second-to-last sentence picked the wrong pause). Re-estimating the rest after each assigned boundary gets all 17 right.
- **Two sessions working on the same VN project or the same skill files at once overwrite each other.** Before you act, `get_project_changes` shows who changed it (`mcp/claude-code` or `user`); read a skill file before editing it and merge your change, do not rewrite the whole file.
