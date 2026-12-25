# CawCut layer: keyframes first, video after confirmation

CawCut is a product of the VN team; it needs sign-in and credits and is **optional**. This skill turns it on for one purpose: to make **still keyframes** and **animated clips** with AI, while VN does only the final finishing. Without CawCut the user's own pictures and video clips still work (style card 0.1).

## Flow (still first; the user confirms)

```
topic/script ──► ① script ──► ② character sheet ──► ③ grid storyboard (keyframes)
                                                          │
                        ④ user confirms keyframes ◄───────┘
                                  │
     ⑤ cut the grid (one picture per panel) ──► ⑥ each panel is the first frame of a video shot ──► ⑦ video clips
                                                                                                       │
                                                        ⑧ TTS narration ──► ⑨ VN finishing (captions, sound effects, loudness)
```

| Step | What | Node / tool | Note |
|---|---|---|---|
| ① Script | Prompt group 1, plain narration out; then extract the narration text | Rewrite (LLM) node + system-prompt text node | Narration is finalised first |
| ② Character sheet | Make one sheet of the character (engine A's verbatim anchor; engine B's character art) | Image generation node | Give only **1-3** clean references; see "Reference image rules" |
| ③ Grid storyboard (one node per scene) | Take character + story in and generate one grid image, one panel = one shot's keyframe (**landscape: a separate node per scene, 2×2 or 3×3; portrait: 2×3**, table below) | Image / storyboard node (panels parameter) | Prompts in `prompts.md` group 6; **no captions in the picture**, they are added in VN |
| ④ Confirm | The user checks each panel: consistent character, right action, right style; go on only when it passes | — | **No video before confirmation**; for a failed panel see `prompts.md` group 6c |
| ⑤ Cut | Cut the grid into panels | VN `crop` recommended (one shared source picture + one crop per panel, easy to replace as a whole); or local ffmpeg | Take the original from the `url` of `asset info`, not the thumbnail in the node result |
| ⑥⑦ Video | Each panel as the first frame, write that shot's action (group 5b), generate 8-10 s clips | CawCut video node, or another AI video platform | Quote first; **no video from unconfirmed keyframes** |
| ⑧ Narration | TTS | TTS node | **The user confirms the voice first**; by sentence or in pieces of 13 s or less |
| ⑨ Finishing | Join clips, import captions, sound effects, even loudness | VN MCP | See style card section 8 |

## Reference image rules (so the model does not copy captions, UI or the person in a reference)

- **Give each generation node only 1-3 images**: one character sheet + one clean style frame (no captions, no text in the picture). Do not pour in the whole set of keyframes.
- The clean frames this skill marks as generation references have `for_generation: true` in `manifest.json` (by default one each of A1.1, A2.1, A4); **use the frame of the chosen style**, and once chosen stay with it; do not mix frames of several styles.
- `{{Image N}}` / `{{Audio N}}` **go only in a video node's own prompt**, not in a style text node (they are not resolved there).
- Upload to CawCut only the few images the current node needs, never whole reference samples.

## Aspect, grid and resolution (measured 2026-11-27)

| Aspect | Grid | Panel ratio | Panel size at 2K output, about | Use |
|---|---|---|---|---|
| 16:9 | 2×2 (4 panels) | 16:9 | 1376×768 | **Recommended**: one node per scene, 3 panels used + 1 spare; about 1.4× upscaling to 1080p |
| 16:9 | 3×3 (9 panels) | 16:9 | 905×505 | When one scene needs many shots; about 2× upscaling looks soft |
| 16:9 | 4×4 (16 panels) | 16:9 | about 690×385 | **Not recommended**, too soft; if you must, choose 4K (price not measured) |
| 16:9 | 2×3 (6 panels) | about 2.7:1 | — | **Unusable**: 2 columns by 3 rows gives flat, long panels |
| 9:16 | 2×3 (6 panels) | about 4:5 | about 1376×? | For portrait; as a first frame, `crop` the middle in VN |

- 2K output = 2752×1536 (16:9). Quality medium is enough for flat stick figures; go to high only if the lines have problems, not in advance (the price differs greatly).
- **Measured prices** (medium, 2K): Storyboard **3.7 credits** per run, whatever the panel count; character sheet (1K) about 1.4; TTS about 0.13 credits per word (231 words about 30). The `credits_used` in each run receipt is the authoritative number.

## One Storyboard node per scene (recommended)

Purpose: scenes do not overwrite each other, and an unsatisfactory scene is rerun alone (a Storyboard node **cannot regenerate one panel**).

1. First make one **shared** system-prompt text node `SYS - Storyboard 2x2` (four panels 2×2, default look, "write SLOT where a space is to be left", no text / logos / real people), then one shared character-sheet node.
2. For each scene: `duplicate-node` the **shot-list text node** and the **Storyboard node**, named `Shot list S<n>` / `Storyboard S<n>`.
3. `duplicate-node` copies the input connections: the copied Storyboard is still connected to the original shot-list node and system prompt. In one `edit` batch: change the new text node's content, set `panels=2x2`, `disconnect` the two old links, `connect` the new text node → `prompt` and the shared system prompt → `user_instruction`.
4. Run them one by one (`run --target <node>`), 3.7 credits each; existing nodes and results stay untouched.
5. Get the originals with `results --node <n> --download`, save them in the project's `keyframes/`, then crop with `tools/panel_crops.py`.

## Cost

- Preview estimates can be far too low: in one workflow the TTS node previewed 1 credit and actually cost about 16.6 (narration of about 130 words). The storyboard figure to plan with is 3.7 per run (above); one run of another project (2×3, 2K, medium) recorded about 2.5 [measured]. **Always quote a range before running, and say which upstream nodes will run again.**
- Animated clips are billed by the chosen model, longer costs more; confirming keyframes first avoids paying video fees for unwanted shots.
- Two video nodes sharing an upstream node cannot run at the same time; run them one by one.
- Video models rewrite reference audio and the lips follow the model's audio: when an external narration is needed, ask for no dialogue in the clips and lay the narration in VN.
- The duration limit of video / audio references depends on the model (H3 class: 15 s); cut long scripts into pieces of 13 s or less.

## Web page and CLI

- The web editor and the CLI overwrite each other (see `pitfalls.md`).
- The CLI's list of node kinds may not show the TTS, split-text and concat nodes; they exist in the web page, so go by what `workflow get` reads.
- This skill contains no account-private ids (workflow ids, asset ids, signed links); the id of a workflow you actually build goes into a local `local.json` and never into the public repository.

## Asset nodes and the sample

- The workflow has three kinds of asset node: character sheet (Character), **scene (Scene asset, 9:16)** and **prop (Prop asset, 1:1)**. Scene and prop are **two independent branches connected to no other node**: their prompts have placeholder lines `<…>` to fill in before running each one; after the output is confirmed it is used again as a reference image (1-3 per generation node).
- For the sample run only the first SCENE (fill the Storyboard with that SCENE's shots only) and extend to the other SCENEs after approval.

## The stick figure is the protagonist: chosen or generated from the Idea

There is no separate presenter avatar. In the workflow: `Idea → Stickman design (LLM) → character sheet (text to image)`, which then feeds the grid storyboard and the three video nodes. The system prompt of `Stickman design` holds the catalogue compiled by this skill (A1/A2/A3/A4/A5, B1/B2/B3, and the reference-library styles `S-classic` and `S-bean`); it picks one by the Idea's topic and tone and outputs `STYLE`, `REASON`, `CHARACTER ANCHOR`, `PROP AND WARDROBE`, `SCENE PALETTE` and `LIBRARY PICK`. Pose images from the reference library can be uploaded separately as 1-3 references (see `characters/README.md`).

The B5 sample's presenter is a variant of third-party IP: **never use sample frames as its reference**.

## Current state

A workflow was built in CawCut along this flow (its private ids are in the local `local.json`, not in the public repository), copied and modified from an existing template:

- **Script**: Idea → Script (narration only, six beats, a 0.5 s pause tag after each sentence) → TTS (a single node, the whole narration; the voice is **not confirmed yet**, audition before use).
- **Keyframes**: Prompt (shot list, filled in by the user with six panels after approving the narration) + SYS storyboard instruction + Character → **Storyboard (portrait version: 2×3 grid, 9:16; landscape as in the table above)**; the output is for people to look at and is not connected to the video nodes.
- **Video**: 3 video nodes (muted, no narration audio connected), first frame = the keyframe cut out after confirmation, character = Character; then concatenation.

**Known limits (hit in practice)**
- One LLM node's output connects to at most **1** downstream node (the server rejects more). So the narration goes Script → TTS, and the shot list is filled in by a person instead of being derived from the same script.
- Portrait: a grid panel is not 9:16 (a 9:16 canvas cut 2×3 gives panels of about 4:5), so as a first frame take the middle with `crop` in VN or let the video model fill the edges. For landscape use 16:9 with 2×2 / 3×3, where every panel is 16:9.
- The first frames of the 3 video nodes are **grey placeholder pictures marked PLACEHOLDER**. Once the keyframes are confirmed and cut, replace them one by one with `update_node` in `workflow edit` and the new `asset_id` (or `media`); do not run the video nodes before that.
- Estimated cost: a whole run about **243 credits** (the three 480p video nodes are 74-90 each); the scene and prop branches about 1.4 and 2.3 (preview estimates, the real cost may be higher); the whole workflow about 248. **Do not run it all at once**: run the Storyboard alone first (about 3.7 credits), confirm the keyframes, then run the video nodes one by one, quoting before each.

Device pictures and logos are not uploaded to CawCut (`modules/product-launch/`).
