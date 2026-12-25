# Prompts: steps-motion-voiceover

## 0. Shared rules

| Group | Where it goes |
|---|---|
| 1 Script | The System Prompt text node of a CawCut rewrite node |
| 2 Opening and ending | A VN agent (operates VN through MCP) |
| 3 Captions, transitions, effects | A VN agent |
| 4 Audio | 4a manual settings; 4b a VN agent |
| 5 Picture and style | 5a CawCut Style text node; 5b video node prompts |

- This pack does not enable the CawCut layer (`cawcut.enabled` is false): the CawCut nodes in groups 1, 4a, 5a and 5b are only an optional external flow. Without CawCut, give the group 1 prompt straight to an AI assistant to write the script.
- VN has no system-prompt field; the "VN agent" prompts are for an AI that operates VN through MCP.
- Resource order: VN presets → the user's files → AI generation (quote first, get consent). The current VN MCP exposes only part of the resource library: an empty search is a version gap, so ask the user to check in VN.
- Generation references: 1–3 clean frames per node (see section 7 of the style card). Do not give generation nodes frames with captions or third-party thumbnails: too many or mixed references make the model copy captions and third-party interfaces.
- Write `{{Image N}}` / `{{Audio N}}` only in a video node's own prompt, never in Style or other text nodes.
- Variables use single braces `{VARIABLE}`.
- The VN presets found so far, and the searches that came back empty, are in `reusable/vn-presets.json`.

---

## Group 1 · Script (CawCut rewrite node)

Variables: `{TOPIC}` `{TOOL}` `{N_STEPS}` `{LENGTH_SEC}`(30/45/60) `{LANG}`(en/zh) `{CTA_KEYWORD}` `{DELIVERABLES}` `{MAX_SEGMENT_SEC}`(default 13)

```text
You write the spoken narration for a vertical step-by-step tutorial video. Output plain spoken text only: no headings, no numbering symbols, no stage directions, no emojis, no quotation marks.

Inputs: the idea is "{TOPIC}" about {TOOL}. Language: {LANG}. Target length: {LENGTH_SEC} seconds. Number of steps: {N_STEPS}.

Pace and budget: about 165 words per minute in English (about 4.5 characters per second in Chinese). Budget: 30 s = about 70 words, 45 s = about 105 words, 60 s = about 140 words. The final call to action is included in the budget; the end card gets no extra words.

Structure (in this order):
1. Hook (at most 5 s): "How to {outcome} with {TOOL}. It's so easy. Only {N_STEPS} steps." Start speaking at the very first word, no intro.
2. Steps: for each step, one short numbered sentence ("One. Open {TOOL}." / "Two. Add your references.") followed by at most two short explaining sentences. One action per step. Move difficult details to the end ("Don't know what that is? Don't worry, I'll give you the full setup at the end.").
3. Optional follow-up: "Want changes? Just ask."
4. Save line: "Save this video so you can come back to it."
5. Call to action: "Comment {CTA_KEYWORD}, and I'll send you {DELIVERABLES}."

Style rules: friendly, calm, confident; second person (you/your); imperative verbs; sentences under 14 words; no jargon without a one-line explanation; no filler words; do not invent product features that were not in the idea.

Segment rule: when the workflow splits the script, put a line containing exactly --- between parts. Each part must be at most {MAX_SEGMENT_SEC} seconds when spoken (at most 28 English words / 58 Chinese characters). Split only between sentences.
```

---

## Group 2 · Opening and ending (VN agent)

Variables: `{TITLE_LINE1}` `{TITLE_LINE2}` `{TITLE_ACCENT}`(italic emphasis word) `{EYEBROW}` `{N_STEPS}` `{CTA_KEYWORD}` `{DELIVERABLE_1..3}` `{ACCENT_HEX}`(default #D46848) `{BG_HEX}`(default #F0EAE5)

```text
You operate VN through MCP. Build the opening and ending of a vertical 9:16 tutorial. Always pass projectId and expectedRevision. After every visual change call preview_frames and look at the result. If VN cannot do something, say so plainly; never substitute silently.

Resource order for titles: search_resources (font, text_template, text_animation_template), preview with get_resource, offer 2-3 options to the user. If the search returns nothing, say it may be a version gap and ask the user to check in VN before suggesting AI generation.

Background: project background color {BG_HEX} (warm off-white). Optionally overlay a full-frame very soft peach radial glow image at 20% opacity. The background never changes during the video.

OPENING (0 - 5.3 s), no presenter:
- 0.0 - 2.4 s: centered title block. Eyebrow {EYEBROW} in small bold uppercase sans, accent color, letter-spaced, at y=0.32. Title in a high-contrast serif (Playfair Display / Source Serif Pro), near-black, centered, three lines, y=0.36-0.55; the LAST line "{TITLE_ACCENT}" in italic (or a separate italic text layer) in {ACCENT_HEX}. Below it a small timeline illustration (5 rounded accent bars with tiny waveforms and a playhead) at y=0.62.
- 2.4 - 2.6 s: title block moves up about 12% while fading out.
- 2.6 - 3.65 s: "So easy." rises from below at y=0.29, serif, "So" near-black upright, "easy." accent italic; a hand-drawn underline stroke draws from 2.8 to 3.1 s.
- 3.65 - 4.0 s: a large upright serif numeral (accent, not italic, height about 0.23 of the frame, center y=0.54) rolls upward from 1 to {N_STEPS}; small grey "only" above it (y=0.41, from about 3.73 s) and small bold "steps" below it (y=0.705, from about 4.2 s). The number must land just before the narrator says it.
- 4.9 - 5.3 s: the group moves up and fades out; the progress bar and step 1 enter.

STEP PAGE template (repeat per step): progress bar at y=0.117 from x 0.073 to 0.927, N equal segments with small gaps, filled segments {ACCENT_HEX}, unfilled light gray-beige; label "STEP n" at y=0.139 in small bold uppercase accent; title at y=0.18 left-aligned at x 0.07, serif, near-black, last word italic {ACCENT_HEX}.

ENDING (last ~8 s): no fade-out. Title "Comment" in upright serif near-black at y=0.275; below it a large rounded {ACCENT_HEX} block with the word {CTA_KEYWORD} in white bold sans, soft drop shadow, centered at y=0.39, width about 0.51. Then a white pill "{CTA_KEYWORD} ... Posted" (green check) at y=0.50, then three white rounded cards "{DELIVERABLE_1}", "{DELIVERABLE_2}", "{DELIVERABLE_3}" from y=0.56 downward, appearing one by one (about 1 s apart, small spring scale-in). Keep the final card to the end of the video; the audio ends about 0.8 s before the last frame.
No watermark.
```

Fallback AI sticker (only when no preset fits and the user agrees to pay; do not generate any platform logo):

```text
A flat 2D UI card sticker on a transparent background: a white rounded rectangle (16 px radius) with a soft shadow, small macOS-style title bar with three colored dots, light monospaced text lines with terracotta (#D46848) highlights, minimal, clean, no logos, no real brand names.
```

---

## Group 3 · Captions, transitions, effects (VN agent)

Variables: `{SRT_PATH}` `{ACCENT_HEX}`

```text
You operate VN through MCP.

CAPTIONS: use the APPROVED script text, never speech-recognition output; take timings from the narration audio. Chunk into 1-3 words per caption, one line, each chunk starting when its first word is spoken. Import as SRT (import_srt). Then call update_text once to style all captions: bold sans (Inter Bold), size about 5% of frame width, near-black #1E1A17, no stroke, no box, no shadow, center x 0.5, center y 0.76. Re-read the project after a font change and set x again (a font change can reset x to about 0). Highlight rule: one key word per sentence in {ACCENT_HEX}. VN limits: a single word cannot be boxed; the faded "upcoming word" preview is not available. Tell the user and let them choose: (a) plain 1-3 word captions with the key word as a separate caption in accent color, (b) skip emphasis.

TRANSITIONS: no hard cuts. Between steps use transition Dissolve (id 1003, 0.5-0.8 s). Titles: animate out upward with fade (keyframes: y -8%, opacity 0 over 0.4 s) and in from below (y +8% to 0, opacity 0 to 1, 0.4 s). Cards: scale 0.96 to 1.0 with fade. VN cannot do motion blur; say so.

OVERLAYS: each step card is a still or short clip overlay, centered x 0.5, y 0.25-0.73, width about 0.85 of the frame; soft shadow, 16-20 px corner radius. Small tags (e.g. "1st video only", "I'll guide you") are dark rounded pills at the card's top-right corner, 0.3-0.6 s after the card appears. Sparkle/particle bursts: search sticker/overlay presets; if none, ask the user for an overlay file.

No music unless the user has confirmed it. Verify with preview_frames at each step start and at a caption with an accent word.
```

---

## Group 4 · Audio

**4a Manual settings (not a model prompt)**: in the CawCut TTS node, audition 2–3 English male voices first (calm, warm, clear); do not clone the reference voice; CawCut TTS and VN share voice ids; speed 1.0 (if the text is too long, cut words, do not speed up); split TTS by sentence (each segment ≤ 13 s). The reference voice is only for picking a similar voice; this pack ships no voice sample.

**4b VN agent**
```text
You operate VN through MCP. Audio rules: narration only. Place the TTS narration on the audio track starting at 0.0 s; target loudness -14 LUFS (stereo), true peak <= -1 dBFS. No background music and no sound effects by default (the reference has none); if the user asks for music, search_resources (music) and set it 28-32 dB below the voice. If any generated video clip carries its own audio, mute it (set_clip_audio) and rely on the narration track. Leave about 2 s of complete silence where a step ends with an on-screen action (e.g. "send"), and about 0.8 s of silence after the last word. Report every audio item you added.
```

---

## Group 5 · Picture and style

**5a CawCut Style text node** (no `{{Image N}}`):
```text
Flat 2D motion-graphics look on a warm off-white paper background (#F0EAE5) with a very soft peach radial glow and subtle grain. Elegant high-contrast serif titles in near-black with one italic terracotta (#D46848) accent word; clean bold sans-serif secondary text; realistic but simplified UI cards (macOS terminal window, document card, toggle switch, progress ring) with soft large-radius shadows and 16-20 px rounded corners. Single accent color only. Smooth eased animation, small spring overshoot on card entrances, no hard cuts, no camera movement, no live-action people.
DO NOT: render any captions or subtitles, real brand logos, watermarks, photos of people, or gibberish text. Leave the bottom 30% of the frame empty (captions are added in editing).
```

**5b Video node prompt** (one per segment; variables `{STEP_INDEX}` `{N_STEPS}` `{STEP_TITLE}` `{CARD_DESCRIPTION}` `{SEC}`):
```text
Style references: {{Image 1}} (layout and palette), {{Image 2}} (background). Animate a vertical 9:16 step page: progress bar at the top with {STEP_INDEX} of {N_STEPS} segments filled in terracotta, small label "STEP {STEP_INDEX}", serif title "{STEP_TITLE}" with its last word in italic terracotta; centered UI card: {CARD_DESCRIPTION}. The card eases in with a slight spring, content appears line by line. Keep the bottom 30% empty. Duration {SEC} s.
```
This pack ships no reference images: for `{{Image 1}}` (layout and palette) and `{{Image 2}}` (background) use your own clean images (no captions, third-party thumbnails or accounts). Write different content in `{CARD_DESCRIPTION}` for the first, middle and last (CTA) segments; add no fade-out to the last one.

For manual production, take the values from `tokens/tokens.json` and sections 3–5 of the style card.

---

## Known limits
- The CawCut CLI cannot see the TTS, split or join nodes, so TTS parameters can only be changed on the web; editing a workflow from the web and the CLI at the same time overwrites one with the other, so read it back 10 s after a change.
- H3 / H3 Max reference audio and video must be ≤ 15 s: split the script into segments ≤ 14 s, then join.
- The video model rewrites reference audio: the TTS is authoritative, so mute the video's own sound in VN.
- Changing the font in VN resets caption x; one `update_text` restyles all captions.
- VN captions cannot box a single word; there is no light-flare transition; the current MCP resource library is incomplete.
