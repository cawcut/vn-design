# Module: product-launch film (the stickman presents a product, UI is laid on in VN)

Source: the UniFi MCP launch film of 2026-11-27 (16:9, 123 seconds, A2.1 main part + A2.2 opening). Use for: the launch, introduction or demo of a product or feature, where the picture has **real device pictures, logos and UI**.

## The method in one line
**CawCut draws only the stickman and "scenes with empty slots"; device pictures, logos, UI mock-ups and text are all laid on in VN.** AI draws devices and logos crooked, while an original picture laid on top does not change by a single pixel and is easy to replace as a whole later.

## Who does what
| What | Where |
|---|---|
| Stickman, scenes, props (blank glass cards, blank screens, slots) | CawCut (Storyboard, one separate node per scene) |
| Device pictures, logos, UI mock-ups | VN overlays (originals with transparent background supplied by the user; placeholders for what is missing) |
| Text (labels, copy) | VN text, not written into the picture; all marked "placeholder, to be confirmed" |
| Narration | CawCut TTS (one node for the whole narration), placed in VN scene by scene |
| Captions | VN caption track, can be hidden as a whole |
| Animation | VN: push in + appear one by one; WebP/SVG only for what VN cannot do |

## Storyboard grammar (to write for the Storyboard)
- One action and one prop per panel; write every screen, card and window as **blank glass card / empty rounded box**, and state `SLOT: <what goes there>`.
- Put the figure rules and the no-text rule of `prompts.md` group 6b into the system prompt.
- 4 panels per scene (2×2): 3 pictures to be used + 1 spare (ALT, the same shot in another composition) to choose from.
- The opening may change mood (for example an A2.2 night), with **the last panel lighting up into A2.1 white**: the turn happens inside the picture, not by editing.
- End card: leave a large blank for the logo and slogan, with the stickman small at the side.

## Making the "slots" in VN
1. Cut and push the grid as in `prompts.md` group 6d, with each panel's overlay `frame` filling the picture and `fit: fill`.
2. Slot coordinates: measure pixels on a preview → convert to the frame fraction inside that panel's crop, `fx = (px/W − crop.x)/crop.width`; put the device picture into a box with `fit: fit`.
3. **On a pushed panel, things laid on top shift slightly as it scales**; when a slot must align exactly, do not push that panel, or use only a static scale of 1.012.
4. A colour block laid over the picture covers the stickman: cover blank areas only and avoid the figure.

## Reusable UI templates (`templates/`, no text and no brand; lay text with VN)
- `chat-window-16x9.png`: chat window, a blue question bubble at upper right, a grey answer bubble at lower left. Text size about 11; a question has at most 3 lines of no more than 28 characters each.
- `keys-panel-16x9.png`: a card with three rows "agent / permissions / expiry", the agent icon goes in the left circle.
- `audit-log-16x9.png`: audit log, five rows of tag (person / agent) + action + time; tag text size 8, card width 1520 px.
The rest (comparison cards, dashboards, skill-card walls) are drawn by CawCut in the scene, with labels laid on in VN text.

## Text sizes that worked (1080p, VN font-size units)
- Headings 16-22; lists and bubbles 10-12; small labels 8-9; captions 16 (no more than about 36 characters per line, split beyond that).
- A VN text box is positioned by its **centre**; several lines need manual line breaks; a negative `lineSpacing` tightens the lines.
- Do not put text on the figure's fingers: take a frame first, then fine-tune x.

## Setting the timing
1. Produce the whole narration first, then get the speech segments with VN `analyze_audio` (silence, 0.4 s or longer, −40 dB): **one sentence ≈ one speech segment**; if the counts differ, estimate by character count with `tools/audio_segments.py` and say so.
2. For word-level accuracy: VN cloud recognition of the whole film costs about 1.77 credits (106 s) and uploads the narration, so ask the user first.
3. Place each scene's narration on its own: `add_audio` with `trimStartSec/trimEndSec` and `atSec`, leaving 0.5 s between scenes; picture-only passages (a quick question-and-answer and the like) stay empty.
4. After each narration add, check for overlaps with `tools/check_audio_items.py`.

## Placeholder content rules
- Every copy, number or name I invented (answers, scores, log entries, rule names) must be listed in the "placeholder list" of the handoff note, **for the user to replace with real content before publishing**.
- Missing device pictures are stood in for by simple icons; missing third-party logos by text first; a redrawn stand-in icon must be marked "stand-in".

## Rights and privacy
- Device pictures and logos supplied by the user are **not uploaded to CawCut**; they are used only in VN.
- Before third-party brand marks (AI tools, chip makers and so on) go into the film, ask the user to confirm the brand guidelines or authorization; this skill ships none of these marks.
