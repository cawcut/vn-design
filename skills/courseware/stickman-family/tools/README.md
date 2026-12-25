# Build script `vn_plan.py`

It turns a **shot table** (JSON) into a **ready-to-run VN MCP call plan**. It **does not connect to VN** and handles no tokens; it does two things:

1. **Computes every number in advance**: page times, caption chunks and times, the x of left-aligned titles, progress-bar segments, keyframes of the count roll, overlay positions.
2. **Lists the calls in a fixed order** for the agent to follow without working them out on the spot.

It writes into the `--out` folder: `plan.json` (ordered calls with arguments filled in), `captions.srt`, `report.md` (numbers + check warnings).

## Usage

```bash
python3 -I tools/vn_plan.py build SHOT_TABLE.json \
  --profile tools/profiles/steps-tutorial.json \
  --out ./out --font-dir /path/to/fonts \
  --var INBOX=~/Movies/VN/MCP/inbox
```

- Run with `-I` (isolated mode); only the Python standard library is needed. **You do not have to supply fonts**: by default the script reads the font files that ship with VN on macOS (`/Applications/VN.app/Contents/Resources/FlowFontResources.bundle/FontResources`), so title widths are exact; VN fonts that are downloaded on first use appear only after they have been used once in VN, and when a font is not found the width is estimated and `report.md` says so. `--font-dir` or the environment variable `VN_FONT_DIR` also set the folder. Pillow is needed for exact widths.
- `--scene ID`: plan only this SCENE (**the 20-second sample = the first SCENE**); times are shifted to start at 0, and the narration is cut to the matching stretch with `trimStartSec` / `durationSec`.
- `--var NAME=VALUE` replaces `${NAME}` in the shot table, so an example table holds no personal paths.

## Shot table fields

Top level (plus `assets`: `characters` / `scenes` / `props`, each `{id, path}`): `title`, `canvas`, `aspect`, `background_image` (paper-colour base picture), `narration` (`path` + `segments: [{start,end,text}]`, **times from transcribing the voice-over, text from the script**), `shots`.

Each shot:

| Field | Meaning |
|---|---|
| `id` / `kind` | Name; a `step` gets a progress bar, a `STEP n` label and a two-line title |
| `start` / `end` | Seconds, from the voice-over lengths; neighbouring shots must join end to end |
| `media` | `{"type":"bg"}` (paper colour) or `{"type":"image","path":…,"crop":{…}}` |
| `title` | Title lines; mark an emphasised word with `*…*` (terracotta italic), for example `["Turn on","*MCP Server*"]` |
| `title_align` / `title_y` / `title_size` | Centred title (such as `Save.`), vertical position, font size |
| `title_inline` | Pieces joined on one line, such as `["So","*easy.*"]`, centred as a whole |
| `count_to` / `count_at` | Count roll up to N, start second (the end value must equal the number of steps) |
| `scene` | The SCENE it belongs to; `--scene` picks shots by it |
| `uses` | Element assets referred to, such as `["scene:desk","prop:phone"]`; a warning is given if one is not in `assets` |
| `overlays` | `[{path, frame:{x,y,width,height}, start?, end?}]`, such as a replaceable screenshot card or an animated WebP |

## Fonts and caption styles: choose from VN's resource library

The fonts and caption styles in a profile are **VN resource ids**, not files:
1. Choose with the VN MCP `search_resources`: `kind=font` (search by purpose and language), `kind=caption_style` (caption template styles such as `default`, `shadow`, `black_fill`, `active_word`, `word_by_word` …), and `kind=text_template` (title templates) when needed. When unsure, use `includePreview` to show previews and let the user pick.
2. Write the chosen ids into the profile: `fonts.*` (such as `Inter-Bold`) and `captions.style_id` (such as `default`). `override_style: false` uses the preset's own font and colour and sets only position and size; `true` changes font and colour on top of the preset (the `steps-tutorial` profile of this skill uses its own colours).
3. A caption preset's highlight colour is fixed (for example `active_word` is yellow). From VN 1.8.0 `update_text` has `activeWordColor`, which sets the colour of the current word (only for `active-word` kind animations); the tutorial profile sets terracotta `#D46848`, and the preview showed it.
4. Record the version of the resource catalogue (the catalog returned by `search_resources`) in the profile, so a later change of the library can be checked.

## Rules for the agent executing the plan

1. Execute in the order of `plan.json`; the `args` of every call are final.
2. Variable binding: the `projectId` of `create_project` → `$projectId`; `changedItemIds` in order → `$clip[0..]`; each `add_text`'s `save_as` name → `$text[name]`; the captions returned by `import_srt` → `$caption[0..]`.
3. The `.srt` for `import_srt` must be in a folder VN can read (Movies or its inbox); copy it there first.
4. Send the latest `expectedRevision` with every step; on `revision_conflict` read the changes first and then retry, and **do not overwrite what the user changed in VN**.
5. Finally run `preview_frames`, **look at every frame** and compare with the shot table; say honestly which checks were not done.

## How far it is verified

- **Regression test (from 2026-11-23)**: generated from the example shot table and compared with the hand-built VN project 33: title x differs by 0.006 or less, the 49 caption chunks are identical to the hand-built SRT, progress-bar segments and count-roll keyframes agree.
- **Built from scratch (2026-11-26, VN 1.8.0, new project 37 "VN MCP + Claude Code (plan run)")**: the 44 calls of `plan.json` were executed in order (project, background, narration, 13 overlays, 22 texts, 4 sets of number keyframes, caption import and style, caption animation, 7 transitions, preview). Previews at 9 time points matched project 33: hook page, "So easy" with the 1→4 count roll, 4 step pages (progress bar, STEP label, title, screenshot card), Save bookmark, Comment page.
- **Not done**: no export; audio and picture sync was not listened to; the plan parameters of the `stickman-captions` profile and of a caption preset (`style_id`) were not run; this was not a cold start (done in the same session).

## Limits

- Only the `steps-tutorial` profile is verified in VN; the positions in `stickman-captions` come from the style card and are not verified.
- It does not render animated WebP/SVG (render them separately and refer to them in `overlays`).
- It does not connect to VN and has no token; what the VN MCP cannot batch (`add_text` one by one, `set_keyframes`, `set_transition`) is still one call each, and the script only makes the arguments right the first time.

## Not covered by the build script yet
A landscape launch film (narration placed in pieces, grid images as overlays) had to be built by hand; the script **does not support** these:
1. **Landscape profile**: the coordinates of caption position, title area and progress bar are all for portrait.
2. **"Panel n of a grid → overlay + crop"**: writing `grid: {image, rows, cols, panel}` in the shot table, with the script calling `panel_crops` for the crop and adding push-in keyframes.
3. **A table of narration pieces**: `source_in/out` and `at` per scene, with an automatic overlap check after adding.
4. **A master caption file**: a whole-film SRT generated from the shot table, with the `update_text` style re-applied on re-import.
5. **Silent passages and sound effects**: picture-only passages such as quick question-and-answer, and sound effects triggered at event points.
6. **Aligning laid-on items**: naming an "empty slot" with proportional coordinates and placing a device picture into it by name.

## Other tools (run with `python3 -I`)

Standard library only, except that `panel_crops.py` and `check_black_frames.py` need Pillow.

| Tool | What it does | Usage |
|---|---|---|
| `panel_crops.py` | Finds the real gutters of a grid image and prints a safe 16:9 crop (fractions) per panel. Check white-background scenes | `panel_crops.py IMAGE ROWS COLS [INSET]` |
| `audio_segments.py` | Maps sentences to the speech segments of the narration (from a silence list) and gives `trimStart/End`, `atSec` and per-sentence times by scene; when the counts differ it estimates by character count and marks `estimated` | `audio_segments.py INPUT.json` |
| `check_audio_items.py` | Reads the text of `get_project view=items include=["audio"]` and checks whether narration items overlap; exit code 1 if they do | `check_audio_items.py ITEMS.txt` |
| `split_script.py` | Splits a mixed script into **narration / on-screen text / visual cues**: `[…]` is a visual cue (each starts a scene), a fully quoted line is on-screen text (not spoken), the rest is narration; writes `narration.txt` (for the Script node), `scenes.json` and `summary.md` (word count and time estimate) | `split_script.py SCRIPT.txt --out DIR` |
| `split_captions.py` | **One-line captions**: splits narration by meaning into single-line phrases (built for Chinese narration: commas and enumeration commas first, then connectives, then after grammatical particles without breaking fixed expressions; default limit 14 Chinese characters), can share out the time by character count; `--check SRT` lists entries that would wrap or are too long (exit code 1). Use it while **writing** captions; `chunk_srt.py` cuts an **existing** SRT in one go | `split_captions.py "full narration sentence" [--max 14] [--times START END]`; `split_captions.py --check captions.srt` |
| `chunk_srt.py` | Cuts long captions into short single-line ones: by default at most 36 characters per line for English and 18 for Chinese; cuts at punctuation first, shares time by character count; a line may grow (by at most 12 characters) when pieces would be shorter than 0.8 s | `chunk_srt.py IN.srt OUT.srt [--lang zh]` |
| `placeholders.py` | **Placeholder register**: record every invented copy, number, name or icon while building and tick each off before publishing; `check` exits 1 while any is open; `md` prints the table for the handoff note | `placeholders.py placeholders.json add/list/resolve/check/md` |
| `estimate.py` | **Credit range** before running: narration words, scene count and so on; measured unit prices (Storyboard 3.7, character sheet 1.4, TTS about 0.13 per word), TTS ±25%, the rest ±10%; video nodes excluded | `estimate.py --words 230 --scenes 9` |
| `check_black_frames.py` | **Black / blank frame check**: reads the `frame_*.png` taken by VN `extract_frame` (one every 0.5 s), measures the brightness of each and exits 1 on a bad one; no ffmpeg needed (use a plain `python3` without `-I` if Pillow is in the user site-packages) | `check_black_frames.py <…_frames folder> [--dark 100]` |
| `tight_svg.py` | **Smallest canvas**: reads `{name: inner SVG markup}`, computes each layer's bounding box (with stroke padding) and writes SVGs with a tight `viewBox` and the overlay `frame` fractions; coordinates are unchanged | `tight_svg.py layers.json OUT_DIR` |
