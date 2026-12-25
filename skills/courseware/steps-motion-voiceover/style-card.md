# Style card: steps-motion-voiceover (step-by-step motion graphics + voiceover tutorial)

Source: one 73.3 s, 720×1280, 30 fps vertical reference video (a tutorial: editing video with Claude Code, 7 steps).
Tags: **[measured]**, **[seen]** (by eye), **[inferred]**, **[unconfirmed]**.
Use: a **style reference** for making similar step-by-step voiceover tutorials, not a 1:1 copy. The numbers are starting values and can be tuned.

> Note: the reference video has **no on-camera person**. It is a voiceover with motion graphics and UI animation throughout. A new video in this style is all graphic animation; nothing needs to be filmed.

---

## Core style (must keep) vs adjustable parameters

### Core style (must keep; drop any one and it no longer looks like the style)
1. **Pure graphic animation, no presenter, no filmed subject**: a warm paper background + typography + realistic UI cards (terminal, file card, toggle, countdown ring). [seen]
2. **Step structure**: hook → "N steps" promise → Step 1…N (one topic per step) → follow-up / wrap-up → save reminder → comment-keyword CTA. [seen]
3. **Step title stack at the top**: a progress bar of N segments (the current one filled terracotta, the rest grey) + a small uppercase terracotta `STEP n` label + a large serif title whose **last keyword is terracotta italic**. [seen/measured]
4. **Palette**: cream warm-white background + one terracotta-orange accent + near-black text; almost no other colour beyond these three (except the red, yellow and green window dots in the UI and brand icons). [measured]
5. **1–3 word voiceover captions at the bottom**: bold sans-serif, near-black, **key words terracotta**, fixed at about 76% of the frame height; words appear one by one with the voice, the next word previewed as a light grey "ghost". [measured/seen]
6. **Transitions = smooth morph or dissolve, no hard cuts**: the old title slides up, blurs and fades, the new title rises; cards cross-dissolve or scale into the next; the background does not change. [seen]
7. **Voice only, no music, no sound effects**, pauses are digital silence; -14 LUFS overall. [measured]
8. **Ending**: a comment-keyword CTA (`Comment` + a large colour block with the keyword + a comment bubble + 3 deliverable cards) that stays on screen to the last frame, no fade-out. [seen]
9. **Pace**: voiceover about 165 wpm, 3–20 s per step, one action per step. [measured]

### Adjustable parameters (may change with the topic)
| Parameter | Reference value | Range |
|---|---|---|
| Topic / product | Editing video with Claude Code | Any "N-step tutorial" (app, workflow, technique) |
| Number of steps | 7 | 3–7 (30 s → 3 steps, 45 s → 5 steps, 60 s → 6 steps) |
| Total length | 73 s | 30–75 s |
| Accent colour | Terracotta orange ≈ #D46848 | May be a brand colour, but keep the single-accent rule |
| Background colour | ≈ #F0EAE5 warm white + pale peach glow | May be another soft light colour; keep the low-contrast paper feel |
| Title font | High-contrast serif (Instrument Serif / Playfair class; closest VN font: Playfair Display) | Any elegant serif with a matching italic |
| Caption font | Bold sans-serif (Inter Bold or similar) | Any bold sans-serif |
| UI card content | Terminal, SKILL.md, Higgsfield toggle, countdown | Replace with mock-ups of the target product's interface (**self-drawn mock-ups, not real screenshots**) |
| Language | English | Chinese is possible (use Source Han Serif / Sans; 2–6 Chinese characters per caption screen) |
| Narration voice | Male, calm and friendly | Any clear voice |
| CTA keyword | EDIT | Any word or short phrase |
| Vertical size | 720×1280 | 1080×1920 (scaled up in proportion) |
| Exact speech rate, transition length, card animation details | See below | Starting values |

---

## 0. When to use
- Fits: step-by-step tutorials, workflow explainers, "N steps to X", getting started with a tool or app, knowledge shorts that collect comments with a keyword (TikTok / Reels / Shorts, 30–75 s).
- Prerequisites: no presenter needed; one "UI mock-up card" per step (AI-generated, self-drawn, or built from VN shapes and text); one clear narration.
- Does not fit: talking-head videos that need a face or personal trust, filmed product demos, drama, purely emotional content.
- One-line definition: **on a warm paper background, large serif titles + terracotta italic keywords + realistic UI cards, one animation per step, word-by-word voiceover captions at the bottom, and a comment-keyword ending.**

## 1. Timing skeleton
Segments measured in the reference [measured] (from frame-by-frame review and transcription):

| Segment | Start–end (s) | Length | Share | Picture |
|---|---|---|---|---|
| Hook title | 0–2.6 | 2.6 | 3.5% | Eyebrow + three-line serif title + small timeline illustration |
| "So easy / 7 steps" | 2.6–5.2 | 2.6 | 3.5% | "So easy." + underline, the number rolls up from 1 to 7 and settles as a large upright 7, then only / steps appear (see "Count roll" in section 4) |
| Step 1 | 5.4–7.9 | 2.5 | 3% | Empty terminal window |
| Step 2 (3 sub-animations) | 7.9–28 | 20 | 27% | Reference video card → STYLE.md card → icon + Apify node |
| Step 3 | 28–33 | 5 | 7% | SKILL.md code card typing line by line + "Use mine" button |
| Step 4 | 33–47.5 | 14.5 | 20% | Footage thumbnails → connector toggles → 2×2 generating |
| Step 5 | 47.5–52.5 | 5 | 7% | Thumbnails fly into the terminal + product switch toggle |
| Step 6 | 52.7–56 | 3.3 | 4.5% | Prompt typed into the terminal + return key |
| Step 7 | 56–61 | 5 | 7% | Countdown ring + terminal log |
| Changes? | 61–63.5 | 2.5 | 3.5% | Phone preview + a follow-up instruction |
| Save | 63.5–65.5 | 2 | 3% | Bookmark icon |
| CTA | 65.5–73.2 | 7.7 | 10.5% | Comment + EDIT + 3 cards |

Adapting to other lengths (starting values):
| Version | Steps | Hook | Per step | Follow-up / Save | CTA | Narration length (English / Chinese) |
|---|---|---|---|---|---|---|
| 30 s | 3 | 4 s | 5–6 s | 3 s | 5 s | ≈ 70 words / ≈ 125 Chinese characters |
| 45 s | 5 | 5 s | 5–6 s | 4 s | 6 s | ≈ 105 words / ≈ 190 Chinese characters |
| 60 s | 6 | 5 s | 6–8 s | 5 s | 7 s | ≈ 140 words / ≈ 250 Chinese characters |

Overall reference speech rate **≈ 168 wpm** (203 words / 72.4 s) [measured]; individual sentences run 120–260 wpm, one action per sentence; the "numbering sentences" (`One.` `Two.`) are slow (about 60–90 wpm, short sentence + pause), the explaining sentences fast (200–260 wpm). Leave about 0.8 s of silent tail after the last CTA sentence. [measured]

## 2. Script template
Structure (one or two sentences per part, one action per step):
- Hook: `How to {outcome} with {tool}. It's so easy. Only {N} steps.`
- Numbering sentence: `{number}. {verb phrase}.` (in Chinese narration, the form is "Step {n}, {action}.", said in Chinese). The title is the same as this sentence.
- Explaining sentences (optional, 1–2): `{why / how}`; `Don't know what that is? Don't worry. I'll give you the full setup at the end.` (push complex details to the end to lower the bar)
- Second-to-last step: `Send/Run/Wait…`
- Follow-up: `Want changes? Just ask.`
- Save: `Save this video so you can come back to it.`
- CTA: `Comment {KEYWORD}, and I'll send you {deliverable}, plus {deliverable 2}…`

Writing rules: start speaking within the first 0.5 s (no intro); step titles 2–4 words, starting with a verb; short sentences; use "you/your"; present tense and imperatives throughout; always end with "comment the keyword → get the deliverable".

## 3. Production specs (pictures are generated or drawn, not filmed)
- Frame 9:16, 720×1280 or larger; safe margins left and right ≈ 7% (52 px of 720). [measured]
- Background: a flat, near-white warm grey ≈ #F0EAE5 (corners slightly darker #E9E3D9, centre slightly lighter #F2EAE0), with a very faint peach radial glow and fine paper grain; **unchanged for the whole video**. [measured/seen]
- Lighting / camera: none; UI cards have soft drop shadows (large blur radius, low opacity), corner radius ≈ 16–20 px. [seen]
- If video is AI-generated: generate only the UI card / icon animation clips and overlay titles and captions in VN, so the model does not write garbled text. [inferred]

## 4. Editing rules
- **No hard cuts.** The whole video is continuous animated morphing: [measured] scene detection at thresholds 0.12 / 0.06 / 0.03 found almost no abrupt changes (only 5 weak signals, all whole-card swaps).
- Step transition (about 0.5–1 s) [seen]: the old title slides up, blurs and fades out → the new title rises from below; the old card cross-dissolves or scales; the next progress segment turns terracotta.
- Card animation: elastic entrance (slight overshoot), line-by-line typing, blinking cursor, sliding toggle, rolling countdown number, thumbnails thrown into the terminal.
- Title stack position (fraction of the frame) [measured]: progress bar y≈0.117; STEP label y≈0.139; title baseline y≈0.18; left aligned x≈0.07.
- Main card area: y≈0.25–0.73. Terminal window width ≈ 0.85 of the frame, x 0.075–0.925.
- Opening: the title holds still for about 2.2 s while captions follow the words; then the count roll below.
- **Count roll (the "So easy" segment, frame-by-frame at 30 fps)** [measured]:
  - 2.4–2.6 s: the three cover title lines slide up and blur, the timeline blocks fade; 2.6–2.8 s "So easy." (So near-black upright, *easy.* terracotta italic) rises from below, masked; 2.8–3.1 s a hand-drawn underline draws from left to right.
  - 3.1–3.65 s: "So easy." holds, with space left empty below (title line y≈0.29, number area y≈0.41–0.70).
  - **3.65–4.0 s (about 0.35 s, about 10 frames): the digits 1→2→3→4→5→6→7 roll upward like an odometer**, each entering from below and leaving at the top, confined to a window (top edge about y 0.41, the small label `only` sits at the top edge). The first digits are faster and blurrier (vertical motion blur, about 0.04–0.05 s each), the later ones slower and sharper (ease-out, about 0.07 s each); the 7 settles gently (still moving slightly at 4.0–4.1 s).
  - Number style: large upright (not italic) high-contrast serif (Playfair class), terracotta #D46848, horizontally centred; digit height about 0.23 of the frame height, digit centre y≈0.54. Small label `only`: small grey sans-serif, fades in at about 3.73 s, above the number at y≈0.41; `steps`: small near-black bold sans-serif, appears at about 4.2 s below the number at y≈0.705.
  - **Audio-picture sync**: the number lands (≈4.0 s) just before the voice says "seven"; the whole roll happens over the word "Only". In the caption `Only seven steps.`, `seven` is terracotta.
  - 4.9–5.1 s: the "So easy / 7 / steps" group moves up, blurs and fades; 5.1–5.3 s the progress bar (7 segments) appears, the Step 1 page rises from below, and the terminal card fades in from blurred to sharp.
  - Rule: **the number the roll lands on must equal the total number of steps**; the roll takes about 0.3–0.4 s and lands just before the voice says that number.
- Stickers / tags: dark rounded tag (`1st video only`), terracotta capsule button (`Use mine`), dark pill (`I'll guide you`), keycap (`return`); 5–8 small star / dot burst particles around them. [seen]
- Ending: see the appendix. Hold to the end, no fade-out, ≈ 0.8 s of silence at the tail. [measured/seen]
- Watermark: none. [seen]

## 5. Caption specs (matches `04-captions/caption-spec.json`)
- Position: horizontally centred (as words appear one by one the whole line aims to stay centred; a few frames are off by ±0.07 [seen]), **centre y ≈ 0.76 of the frame height** [measured].
- Font: bold sans-serif (Inter Bold class), height about 5% of the frame width (≈ 36 px at 720) [inferred]; no stroke, no box, no shadow.
- Colours: body near-black ≈ #1E1A17 [measured]; key word terracotta ≈ #D46848 [measured]; preview word light grey (≈ 25% opacity) [seen].
- 1–3 words per screen, one line; words appear with the voice, and the whole sentence clears when it ends.
- Key word rule: one key noun or verb per sentence (`Claude`, `Apify`, `first`, `skill`, `visuals`, `15 to`) [seen].
- Caption style is the same in the opening, ending and body.
- Closest in VN: Inter bold; import the caption track from SRT, then style all captions in one `update_text`; per-word colour change needs splitting into several segments or a text animation (partly available, see `feasibility.json`).

## 6. Audio
- No music, no sound effects: [measured] the pauses are digital silence (−113 dBFS), not a noise floor; the "return" key press and card pop-ups have **no sound effect**.
- Voiceover: **−14.1 LUFS** overall (original stereo track), LRA 2.9 LU, true peak −0.1 dBFS [measured].
- Silence: about 2.0 s of complete silence between Step 6 and Step 7 (53.7–55.7 s) for the "send" action; silent after 72.5 s at the end. [measured]
- Voice: male, calm and warm, English, about 165–170 wpm. [seen/measured]
- Optional: light music may be added (a bed at −28 to −32 LUFS). This **departs from the reference** and needs the user's confirmation.

## 7. Material to prepare
| Material | Source | Notes |
|---|---|---|
| Narration audio | The user's recording / a VN TTS voice (optional external flow: CawCut TTS) | Choose the voice first; do not clone the reference voice |
| UI mock-up card per step | AI-generated image / self-drawn / VN shapes and text | Self-drawn mock-ups, no real product screenshots |
| Brand icons (optional) | Supplied by the user | Do not let AI generate platform logos |
| Background | VN solid colour + gradient image | Or one generated warm paper base image |
| Title and caption fonts | VN presets (see `reusable/vn-presets.json`) | |

**Generation references**: this pack ships no reference frames (the reference video's pictures belong to a third party and cannot be published with the pack); when generation references are needed, use your own material. Note: the thumbnails and account text in the reference video are third-party content, **for acceptance checks only, never in the output**.

## 8. How to make it in VN
Each effect, with its status and fallback, is in [feasibility.json](feasibility.json). None has a recorded test in a VN project.

## 9. Acceptance checklist
The items are in [checklist.json](checklist.json).

## 10. Do not copy
From the reference video: the creator's avatar and account, the third-party video thumbnails used as examples, the product-name copy (the specific Claude Code / Higgsfield / Apify steps and lines), the creator's voice, the "EDIT" keyword and the list of deliverables. Borrow the style; the content must be your own.

## 11. Open questions
See [unrecovered.json](unrecovered.json) for each question and how to confirm it.

## 12. Cost and privacy (same as the `vn` block of `manifest.json`)
- This pack declares no resource that requires VN Pro; the Pro flags of the presets were not recorded (see `unrecovered.json`).
- If the narration uses a VN TTS voice (`generate_tts`), it spends credits and uploads the narration text to VN's cloud; quote first and get consent. With the user's own recording no credits are spent and nothing is uploaded.
- AI-generated material (UI mock-up cards, fallback stickers) is used only when no suitable preset exists, after a quote and the user's consent.
- This pack does not require uploading the user's media files.

## Appendix: Save / Comment ending animation (frame-by-frame, 30 fps) [measured]
**Save page (≈62.8–65.0 s, about 2.2 s)**
- 62.6–62.8 s the previous page (Changes? Just ask.) blurs and fades out; 62.90–63.07 s "Save." (terracotta italic serif, about 0.40 of the frame wide, y≈0.31) rises from below, masked, in about 0.17 s.
- **Bookmark icon** (centre y≈0.47, about 0.15 wide × 0.13 high): 63.0–63.33 s a near-black outline is **drawn segment by segment** from the top-left corner along the top → right side → bottom V notch → left side (round line caps); 63.37–63.47 s **terracotta fills from the bottom up**; at 63.47 s the outline turns terracotta and a white highlight line appears at the top; 63.5–63.8 s more than 10 small terracotta dots burst out around it and fade.
- 63.6 s small terracotta text "so you can come back to it" appears below the icon (y≈0.585); the bottom captions `Save this video` / `so you can come back to it` (y≈0.76) follow word by word, `Save` in terracotta.
- 65.0–65.2 s the whole page blurs and fades out into the next.

**Comment page (≈65.0–73.3 s, about 8.3 s, no fade-out)**
- 65.17–65.30 s "Comment" (near-black upright serif, width about 0.47, y≈0.275) rises from below (masked).
- 65.27–65.55 s the **large EDIT block** (terracotta rounded rectangle, white bold, width about 0.51, y≈0.39, soft terracotta glow shadow) scales up from small, **overshoots to about 112% and settles back**, with small terracotta dot particles around it; after that a diagonal white **shine sweeps** across about every 2.3–2.5 s (about 0.35 s).
- 65.73–65.87 s a comment input bar (white capsule, avatar dot + "Add a comment…" + grey Post, width about 0.54, y≈0.50) fades in; 66.2–66.6 s types E→ED→EDIT letter by letter and Post turns terracotta; at 66.8 s it becomes a green check + `Posted`, with a burst of red / pink / yellow square confetti.
- From 67.4 s the deliverable cards (white, rounded, icon + bold name, width 0.54) rise and fade in one by one: `My video editing skill` (y≈0.56), `Apify connector` (68.4 s), `Higgsfield connector` (69.2 s), then a line of small grey text `I'll send them to your DMs ✈` (70.0 s).
- Captions continue at the bottom throughout; **the page stays to the end of the video, no fade-out**.

**How to make it in VN**: the titles `Save.` / `Comment` are VN text with the entrance animation `Slide (from bottom)`. The bookmark (outline drawing + fill + particles) and the Comment page's "block pop + shine + input typing + Posted + card" cannot be built directly in VN, so they were rendered by script as **animated WebP with alpha** (`reusable/animations/`) to be placed as overlays. The source pack states this was tried in one of the author's VN projects, but no record was kept; the status in `feasibility.json` applies.
