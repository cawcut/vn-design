# Style card: Stickman narrative video (family of 16 visual materials)

Source: 33 public samples of the open-source repository `kaomei/stickman-video-director` (MIT), of which 31 are in the statistics and 2 B7 clips are for reference only, plus 9 portrait acceptance samples and the repository's specification documents for each style. stickmanly.com was not visited (the browser was blocked by an organisation policy).
Use: a **style reference** for later "faceless stickman narrative shorts" of the same kind, not a 1:1 copy. The numbers are starting values and can be adjusted.
Tags: **[measured]** measured with a tool, **[seen]** seen in frames, **[doc]** stated in the repository's documents, **[inferred]** inference, **[?]** unconfirmed.

## Style hypothesis (confirmed)

> **The Stickman family = faceless narrative shorts with a stick figure as the protagonist: one character or a pair, in a minimal or hand-drawn picture, one narration sentence per action, telling one point or small story with shared captions, sound effects and rhythm. The 16 styles differ only in "visual material"; the narrative and rhythm skeleton is common.**

**There is only one reference source (one author's system), so "essential" and "accidental" cannot be fully separated**: the 16 styles come out of the same set of skill rules, so what they share may come from tool constraints and is not necessarily a style essence a viewer perceives.

## Core style (keep) and adjustable parameters

**Core (keep)**
1. **A stick-figure protagonist and character consistency**: within one video the character's head shape, line width, proportions and clothing anchor do not change; engine A repeats the same character anchor word for word in every clip [doc].
2. **One thing per shot, driven by the narration**: concrete actions move the picture forward (jumping, touching, drawing, opening a door), not abstract shape or liquid morphing [doc]; every shot advances the main picture within about 2.5 s (the shared bar of the B styles) [doc].
3. **Five-part narrative skeleton**: hook → break an assumption → reveal → ultimate truth → elevation plus a prompt to comment [doc].
4. **Captions and sound**: narration at original speed, **one-line captions by default (long sentences split into semantic phrases, B5 excepted)**, action sound effects kept under the narration, one loudness for the whole film [doc/measured].
5. **Native composition in both aspect ratios**: 16:9 and 9:16 are designed separately; a landscape picture is not cropped into a portrait one [doc].

**Adjustable**: visual material (line art / hand-drawn / retro TV / pixel / rubber hose / Ghibli ...), engine (A generates with a video model / B composes layered assets in code), length, colours, narration voice and language, shot density, whether there is music.

## 0. When to use it, and when not

- Good for: explaining a point, a psychological mechanism, a short history story, a tool or method breakdown, a satirical sketch; a channel that **shows no face** and accepts a stick figure as the character.
- Needs: a script (or one generated from a topic); narration (TTS or your own recording); engine A needs video model credit, engine B needs an agent that can write code and render locally.
- Not for: reviews, adverts or interviews that need real people or real product footage; tutorials that need an exact product demo (use a screen-recording style skill).
- In one line: **a faceless animation where "the stickman acts, the narration tells, the captions follow, one thing per shot".**

## 0.1 Cutting down and substituting (when material is missing)

| Case | What to do |
|---|---|
| No video model credit | Make the keyframes first (grid storyboard, section 3.0); after the user confirms: use engine B (local code composition), or turn the confirmed keyframes into stills with a slow push or pull (VN `set_keyframes`), or make A1 black-and-white line art (in the samples an A1 single shot runs up to 10 s without a cut) [measured/inferred] |
| Portrait | Compose natively for portrait again: B1 caption 64 design units, B2 72 (landscape 34/40) [doc]; do not crop the landscape picture |
| Short (20 s or less) | Hook of 3 s or less, keep only "break an assumption + one reveal + ending", drop the "elevation" part; about 2-2.5 words/s [doc] |
| No fixed character art | Choose a faceless character first (A1 hollow round head / B3 blank round head), then repeat the anchor word for word [doc] |
| No music | Allowed: keep narration and action sound effects, still mix to -16 ±1 LUFS [inferred] |
| Someone else's IP character wanted | B5 needs the user to provide or authorize the avatar; do not generate real people or copyrighted characters [doc] |

## 1. Skeleton (by length)

Five-part proportions (starting values; [doc] gives the direction, the percentages are [inferred]):

| Part | Share | 30 s | 60 s | Picture | Caption |
|---|---|---|---|---|---|
| 1 Golden hook | 10-15% | 0-4 | 0-8 | A counter-intuitive question or visual paradox; the character acts at once | Short line, keyword enlarged |
| 2 Break an assumption | 15-20% | 4-10 | 8-18 | "Everyone thinks ..." broken in one sentence | Same |
| 3 Reveal | 25-30% | 10-19 | 18-36 | The hidden mechanism or real obstacle, 1-2 concrete object actions | By semantic phrase |
| 4 Ultimate truth | 20-25% | 19-26 | 36-50 | The biggest insight, the strongest frame | Key words emphasised |
| 5 Elevation + interaction | 10-15% | 26-30 | 50-60 | Punchline and a prompt to comment, ending with an **active payoff or hand-off**, not a fade-out | Comment prompt |

- Narration budget: English **about 20-25 words per 10 s** (about 2-2.5 words/s) [doc]; 30 s is about 60-75 words, 60 s about 120-150 words. Chinese narration: about 4.5 characters/s [inferred].
- Narration runs at **original speed, 1x; speech is not stretched to fill the length**; delete words to shorten [doc].
- A3 (prehistoric dark comedy) replaces part 5 with **set-up → escalation → ironic payoff** [doc].

## 2. Script templates

- One action per sentence; 14 words or fewer; few connectives; the first sentence is not a greeting [inferred].
- Sentence patterns:
  - Hook: `Why does {counter-intuitive thing} happen?`
  - Break: `You think {belief}. Actually, {shatter}.`
  - Reveal: `The real reason: {mechanism}.`
  - Truth: `In the end, {truth}.`
  - Elevation: `{punchline}. What do you think? Tell me below.`
- Narration and picture match one to one: when the narration names a behaviour, the picture must **act it out** ("getting closer" needs footsteps, not the same picture enlarged) [doc, B3].

## 3. Production specification (new material)

**Two engines: choose the engine first, then the style**

| Item | A · model engine | B · code engine |
|---|---|---|
| Picture source | A video model makes continuous shots directly (the samples used Flow/Veo, Omni and others) [doc] | Layered assets + code choreography + local rendering [doc] |
| Character consistency | Repeat the character anchor word for word in every clip (never write "the same character") [doc] | Assets are reused, so it is steadier [doc] |
| Cost | Uses video model credit; longer costs more | No video model credit, uses agent quota [doc] |
| Clip length | What the model supports (samples: 8-10 s clips, 720p) [doc] | Free, follows the script |
| Good for | Cinematic movement, light and shadow | Stable character, exact timing, local fine-tuning |

- Aspect ratio: 16:9 (1280×720 or 1920×1080), 9:16 (720×1280 or 1080×1920) [measured].
- Frame rate: mainly 24 or 30 fps; the B8 samples are 60 fps, the B7 samples 24/26.4 fps [measured].
- A1 light: a flat pure white `#FFFFFF` canvas, no greys, textures, gradients or shadows [doc]; dark: a pure black canvas.
- Colour limit (A1): at most 3 saturated accent colours, described in plain words (vivid red, electric blue ...), **no hex codes** [doc].

### 3.0 Still first, then motion: confirm keyframes, then make video

1. **Keyframes first**: take the character and the story into a CawCut image or storyboard node and generate one **grid storyboard** at a time (one panel = one shot's keyframe; prompts in `prompts.md` group 6).
2. **The user confirms the keyframes**: check each panel for a consistent character, the right action and the right style; for a failed panel see `prompts.md` group 6c (the storyboard node cannot regenerate one panel). **No video before confirmation**, so no video is paid for an unwanted shot.
3. **Cut and reference**: cut the grid in VN with `crop` (one shared source picture, one crop per panel); each panel is the first frame of its video shot.
4. **Make the video**: with a CawCut video node or another AI video platform; quote first, then generate 8-10 s clips.
5. **Finish in VN**: join the clips, captions, sound effects, loudness (section 8).

The full nodes and cautions are in `cawcut/README.md`.

### 3.1 Style differences (16; colours are the measured dominant colours of the samples [measured], the rest is from the repository's specs [doc] or frames [seen])

| ID | Name / engine | Visual material and light | Character | Measured colours | Topics |
|---|---|---|---|---|---|
| A1 | Classic black and white (light / dark) A | Light: flat pure white; dark: pure black; monochrome lines, at most 3 saturated accents [doc] | Hollow round head, no face (a few line expressions allowed), single-line body, no clothes [doc] | light `#E4E4E4 #0C0C0C`; dark `#0C0C0C #842424` | Dense explanation, mental models, logic |
| A2.1 | Modern pop · minimal tech A | Pure white high-key studio, light-grey perspective floor grid, cyan-blue glass UI [doc] | Red beanie (no pom-pom) + yellow T-shirt + black line limbs [doc] | `#FCFCFC #E4E4E4 #E4FCFC` | AI tool breakdowns, tech tutorials, method |
| A2.2 | Modern pop · colour story A | Full-colour narrative scenes, cinematic light and depth [doc] | As A2.1 | `#242424 #0C0C0C #0C2424` | Emotional stories, growth, motivation |
| A3 | Prehistoric hand-drawn / dark comedy A | Earth-toned prehistoric setting, warm firelight, paper grain [doc] | White-filled head, exaggerated cartoon face, black line limbs, animal-hide clothing, cast to the story [doc] | `#B48454 #9C6C3C` | Satirical sketches, visual analogy, irony |
| A4 | Cozy storytelling A | Full-colour 2D cartoon scenes, soft ambient light, one recognisable scene per story part [doc] | White-filled round head + thin torso + dark line limbs + simple expression [doc] | `#E4E4E4 #6C6C6C` (cafe) / `#548484` (station) | Life stories, emotional growth |
| A5 | Historical cartoon A | Painted historical scenes, clean cel shading, costumes and props by era [doc] | White head joined to a short neck, black oval eyes, black line limbs, small solid hands [doc] | `#3C2424 #242424` (Edo) / `#846C54` (Egypt) | Daily life in history, civilisations, history comedy |
| A6 | Amber noir A | Warm-gold dark cinematic look, generated with Flow (Veo) [doc] | Red hoodie, black round-faced character [seen] | `#0C0C0C #9C9C9C` (mcp) / `#3C2424` (flow) | Economic hypotheses, "what if ..." |
| A7 | Rubber hose A | Thin lines of early cartoons and a hand-drawn street; grey-green, pearl grey, ivory with brick-red touches [doc] | Paper-white round face, two curls, black oval eyes, bouncy exaggerated acting [doc] | `#B4B49C #9C9C84` | Elastic comedy, personified weather |
| A8 | Ghibli A | Dry-brush gouache backgrounds + flat cel characters, crisp hard shadow edges [doc] | Pale ivory round face, two dot eyes, one-stroke mouth [doc] | `#549CCC #E4E4E4` (seaside) / `#242424 #9C9C84` (workshop) | Craft and journey stories |
| B1 | Minimal hand-drawn B | Warm white paper `#FDFDFC` + a very faint grid (64 px spacing) [doc] | Slim stick figure (about 4-4.5 heads tall), exaggerated expression, full-body acting [doc] | `#FCFCFC #E4E4E4 #B49C84` | Explainer promos, habit and attention topics |
| B2 | Colour hand-drawn B | Warm paper, irregular ink lines, soft multicolour props and settings [doc] | Round-headed stick figure, dot eyes, one-line mouth [doc] | `#FCE4E4 #E4CCB4` (day) / `#24243C` (night) | Everyday psychology, habits |
| B3 | Retro TV B | Dark field `#0C0C0C`, white/grey silhouettes, compact capitals, restrained CRT [doc] | Blank round head, no features [doc] | `#0C0C0C #242424 #6C6C6C` | Reading behaviour, mystery sketches |
| B4 | Survival thriller B | Painted night scenes, wide colour blocks, restrained cel shading [doc] | Simplified white face (yellow raincoat, white gloves) [seen] | `#0C2424 #242424` (dispatch) / `#6C84CC` (death-clock) | Survival and suspense drama |
| B5 | Character explainer B | Pale beige ground `#E4E4E4`, on the left stage an anonymous stick figure + large props, at bottom right the presenter's avatar [doc/seen] | Presenter at bottom right (avatar supplied by the user) + anonymous stick figure on the left | `#E4E4E4 #9C9CB4 #B48484` | Explaining an opinion, introducing a tool |
| B6 | Dynamic meme B | Deliberately imperfect drawn meme characters, soft light, large layered scenes [doc] | Chubby round head + exaggerated expressions [seen] | `#6C543C #B45454 #E49C6C` | Story memes, event recaps |
| B7 | Pixel theatre B | Pixel art with lettering on objects (`NOODLES`, `EXIT`) [seen] | A fixed "white C" identity + small accessories [doc] | `#24243C #3C3C54 #243C3C` | Life parables, choices and consequences |
| B8 | Greek mythology B | Painterly texture, deep brown outlines, grouped light and dark; Midas R3 is the default sample [doc] | Expressive 2D cartoon faces, each character acts in role [doc] | `#3C2424 #B49C9C` (kingdom) / `#242424 #9C6C54` (midas) | Myths and history stories |

### 3.2 Landscape default, mixed styles and empty slots (measured 2026-11-27)
- **Landscape (16:9) is the default**; portrait is composed natively on its own. Landscape grids are 2×2 or 3×3 (each panel 16:9); 2×3 cannot be used for landscape, see the table in `cawcut/README.md`.
- **Mixing styles**: the same stick figure may open on an A2.2 night scene as a suspense hook, with the last panel lighting up into the A2.1 white look; do not use frames of other styles as references. Prompts in `prompts.md` group 7.
- **Hard rules for the stick figure** (models often get them wrong): thin line arms and legs, short-sleeve T-shirt, hollow round head, **no expression drawn**; no sleeves on the arms, no thick arms.
- **Leave empty slots**: draw screens, cards and windows as blank glass cards; device pictures, logos, UI mock-ups and text are laid on in VN (`modules/product-launch/`).
- **Third-party brand marks** need the user's confirmation of permission before they go into the film; stand-ins must be labelled.

### 3.3 SVG pictures and layers

Any shot drawn as SVG (a static graphic, or a picture whose elements will be animated) follows rules 1 and 3 in `flow.md`: split the layers while you draw, and give each element the smallest canvas that holds it. This table decides what gets its own layer:

| This thing ... | Where it goes |
|---|---|
| The script says it moves | **Its own layer** (transparent SVG that lines up) |
| Does not move now but **may** be animated later | **Its own layer** (splitting now costs almost nothing; splitting later means redrawing and rebuilding) |
| Has to **rotate** | Its own layer, made as a small picture centred on the rotation centre, with the overlay `frame` aligned to that centre |
| Stays still for the whole shot and has no reason to animate | **The base picture**; do not split it into a pile |
| Text (labels, captions) | Not in the SVG; use VN text items |
| Would be hidden by something in the base picture | Not possible (an overlay is always above the main track): split the covering thing into a layer too, or change the composition |
| Several elements that always move together | May be one layer; if they should appear one after another, one layer each |

- A shot function returns `[(layer name, content, does it move)]` and writes in one pass the composite (for the user to see), `_base.svg` (main track) and a transparent layer for every moving element (overlays).
- Keep strokes inside the `viewBox`, put no text in the SVG, and give the overlay `fit: fit`.

## 4. Editing rules

### 4.1 Rhythm (measured, scene-change threshold 0.3; the samples are short, so treat as orders of magnitude)

| Style | Sample | Length | Cuts | Mean shot length |
|---|---|---|---|---|
| A1.1 / A1.2 | light / dark demo | 10 s | 0 / 1 | 10 / 5 s |
| A2.1 / A2.2 | 2a / 2b demo | 10 s | 0 / 1 | 10 / 5 s |
| A3 | style-3-demo / fire | 30 s | 5 / 3 | 5.0 / 7.5 s |
| A4 | cafe / station | 10 s | 4 / 2 | 2.0 / 3.3 s |
| A5 | japan / egypt | 30 / 10 s | 6 / 1 | 4.3 / 5.0 s |
| A6 | amber-noir-mcp / flow | 20 / 8 s | 7 / 0 | 2.5 / 8.0 s |
| A7 | rubber-hose ×2 | 10 / 8 s | 2 / 2 | 3.3 / 2.7 s |
| A8 | graphic-novel ×2 | 20 / 6 s | 6 / 1 | 2.9 / 3.0 s |
| B1 | minimal-handdrawn | 16.4 s | 0 | 16.4 s (the picture builds up within one shot) |
| B2 | sleep / phone-weather | 20 / 61.9 s | 5 / 6 | 3.3 / 8.8 s |
| B3 | night-signal / dog | 22 / 28 s | 0 / 0 | Single shot, local state changes |
| B4 | dispatch / death-clock | 92.5 / 19.2 s | 35 / 8 | 2.6 / 2.1 s |
| B5 | spider / crazymei | 22.8 / 49.2 s | 0 / 0 | Single picture, events change on the left stage |
| B6 | eiffel / hong-kong | 63 / 20 s | 39 / 13 | 1.6 / 1.4 s |
| B7 | pixel-theater / fast-forward | 53 / 15 s | 9 / 5 | 5.3 / 2.5 s (portrait sample 10 s, 8 cuts, 1.1 s) |
| B8 | midas / kingdom | 20 / 34.6 s | 10 / 12 | 1.8 / 2.7 s |

- **Pattern**: B1, B3 and B5 **hardly cut at all** and advance by "building up step by step / replacing states" within one shot; B4, B6 and B8 are **fast cuts of 1.4-2.7 s**; the A styles sit between 2 and 5 s. **Shot density is the biggest switch between styles**; choose it by style and do not mix. [measured]
- Transitions: the samples mainly use hard cuts and changes inside the picture; no systematic transition effects were seen [seen]; VN `Dissolve` (1003) can give a soft scene change, only in gentle styles such as A4/A8 [inferred].
- Within the first 3 s there are three hooks: picture, sound and copy; the first screen is already an action [doc].
- Ending: use an active payoff or hand-off (interaction prompt / end card), no empty fade-out [doc].

### 4.2 Text inside the picture
- B1: a large phrase is the focal point, in a handwritten font (Chalkboard or OFL Caveat); captions run on a separate bottom band [doc].
- A1: short bold words in the picture (such as `NOT A VERDICT`), no running captions [seen].
- B7: pixel-font text in the picture (`WHATEVER.`, `CONTINUE`) + bottom captions [seen].

## 5. Caption specification (details in `04-captions/caption-spec.json`)

| Style | Font / look | Position (vertical centre, share of picture height) | Lines | Source |
|---|---|---|---|---|
| B1 | Noto Sans 600 · 34 (1280 plane); portrait 64 units | about 0.92 (y=660/720, bottom 110 px band of plain paper colour) | 1 | [doc] |
| B2 | Noto Sans 500 · dark ink text + ivory paper label; landscape 40 / portrait 72 | bottom, about 0.90 | 1 | [doc/seen] |
| B3 | Compact uppercase sans, near-white on black | about 0.92 | 1 | [doc/seen] |
| B4 | White, outline/shadow, light weight | about 0.92 | 1 | [seen] |
| B5 | Word blocks in the picture at upper left / middle, presenter at bottom right; up to 3 semantic lines | zoned picture | 3 or fewer | [doc/seen] |
| B6 | **Archivo Black** heavy white with black outline | about 0.90 | 1 | [doc/seen] |
| B7 | Pixel font, white | about 0.92 | 1 | [seen] |
| B8 | White serif, small | about 0.93 | 1 | [seen] |
| A3 / A6 | White sans with black outline; the A3 sample has two lines, Chinese and English | about 0.90-0.93 | 1-2 | [seen] |
| A1 / A2 / A4 / A5 / A7 / A8 (samples) | No running captions | — | — | [seen] |

- General: **split by semantic phrase, not mechanically by character count**; single-line styles do not wrap; highlight by changing the colour or weight of one word [doc]. One line per caption is a hard rule of this skill; the length limits, split order and tools are rule 2 in `flow.md`. The long voiced captions that VN's TTS creates must be hidden (`pitfalls.md`).
- Closest VN fonts (checked with `search_resources`): handwriting `Caveat-Bold` (B1/B2 handwriting), `Free_Style`, `ShortStack`; captions `OpenSans-SemiBold` (≈ Noto Sans 600), `NunitoSans-SemiBold`; heavy `OpenSans-ExtraBold`, `PeaceSans` (Archivo Black was not found among VN presets; an empty search does not mean VN lacks it, so confirm inside VN).

## 6. Audio

- **Narration**: original speed, 1x, keeping the chosen voice's natural pauses; one voice for the whole video (A1-A5 freeze the voice profile in Phase A) [doc]. The repository's samples used Gemini-family voices (Puck, Bodi, Fola and others) and Brian (B4 only); they are not required. In VN use a preset voice instead; CawCut TTS and VN share voice ids.
- **Loudness [measured]** (original tracks of the samples):

| Engine | Samples | Range | Median |
|---|---|---|---|
| B | 15 | −23.0 … −14.9 LUFS | **−16.0** |
| A | 16 | −27.0 … −15.9 LUFS | −18.2 |

  Outliers: A6b −27.0, A8b −25.0, A7b −23.6, B2 −23.0 (the model's own audio, not mixed for a final film).
- **Recommended target**: integrated **−16 ±1 LUFS**, true peak **−1 dBTP or lower** (the repository's documents give −16…−14 LUFS and −1…−2 dBTP as a "working starting point", not a hard platform rule) [doc]; the measured B median of −16.0 agrees [measured].
- **Sound effects**: one action sound for every "action / reveal", kept under the narration, layered by priority rather than ducked across the board; before a reveal the ambience may drop briefly and then return [doc].
- **Music**: the B styles use restrained background music by default; music under CC BY 4.0 must be credited in the description [doc]. No music is fine too.
- VN presets (checked): sound effects `Cues/1758038400-Satisfying Cute Pop SFX` (0.13 s, emphasis), `Emotion/1758038400-Whoosh` (0.43 s, scene change), `Ringing/Bling` (0.92 s, reveal).

## 7. Material to prepare

| Material | Source | Note |
|---|---|---|
| Script + narration audio | User / prompt group 1 + TTS | Finalise the narration before making pictures |
| Character anchor text | `prompts.md` group 5 of this skill (the verbatim A1/A2 anchors come from the MIT repository) | Engine A repeats it in every clip |
| Video clips (A) | Video model or the user | 8-10 s, 720p or higher |
| Layered assets (B) | Rendered by the code engine / user | Not in this skill |
| Fonts | VN presets | See section 5 |
| Reference images | `01-keyframes/` of this skill | 3 (A1.1, A2.1, A4), MIT licence, reusable |
| Characters and poses | https://stickmanly.com/ (stick-figure reference library: jobs, scenes, moods, poses) | **For any character question look here first**; download and pick 1-3 as references; licence per the site's terms, not confirmed by this skill |

How to give references to a generation node: "Reference image rules" in `cawcut/README.md`.

## 8. How to do it in VN (overall: VN does the finishing; pictures are made by CawCut or another AI video platform)

| Effect | How in VN | Status |
|---|---|---|
| Cutting a keyframe grid | Put the grid into the project once and `crop` each panel (for example panel 1 of 2×3: `x 0, y 0, width 0.5, height 0.3333`); do not cut the image physically | Supported (untested; the idea comes from a measurement in another project) |
| Joining video clips by storyboard | `add_clips` on the main track, each clip trimmed on its own | Supported (untested) |
| Making animated shots | **VN does not generate**; use a CawCut video node or another AI video platform, after the keyframes are confirmed | External (CawCut optional, needs credits) |
| Layered animation of engine B | VN cannot choreograph layered assets; render to mp4 in CawCut or externally, then import | **Not possible** (external) |
| Adding SVG (vector graphics) | **Supported by VN 1.8.0** (measured 2026-11-26): `add_overlay` accepts .svg, `get_items` lists `svgColors`, and `svgColors` in `update_overlay` recolours colour by colour with effect; 1.7.0 does not support it (`unsupported_format`) | Supported (from 1.8.0); SVG itself is static, motion comes from keyframes / mask wipes |
| Preview without video | Confirmed keyframes as stills + a slow push or pull with `set_keyframes` | Approximate (untested) |
| Narration + captions | `import_srt` + font (section 5) + caption style | Supported (untested) |
| One-line semantic-phrase captions | SRT chunked by semantic phrase | Supported (untested) |
| Action / reveal sound effects | `add_audio` with `soundEffectId` | Supported (untested) |
| Background music | `add_audio` with `musicId` or a user file | Supported (untested) |
| Even loudness | Measure with `analyze_audio` first, then adjust with `update_audio` | Approximate (untested) |
| Handwritten text in the picture | Text item + `Caveat-Bold` | Approximate (untested) |
| Retro TV / CRT texture (B3) | No dedicated preset; render externally | Not possible / version gap |
| Pixel font (B7) | No pixel font preset (to be confirmed in VN) | Version gap |

`vn.verified_on` is empty: this skill has had no cold-start run in VN.

## 9. Acceptance checklist

The acceptance checklist is `checklist.json` (items C1-C11).

## 10. Do not copy

- The samples' specific **stories, lines, character names** (such as Meridian Tower, Midas, Spider, CrazyMei, Mei) and **account identifiers** (`@CrazyKaomei` at the upper left of the B5 sample).
- The names of reference channels or creators (B8's inspiration channel, B3's original channel) and their pictures; the repository states it contains no material of the original channels.
- The music in the samples: CC BY 4.0 tracks may only be used with the credit they require; they are not general material.
- Third-party IP characters (the B5 avatar is supplied by the user; real people or copyrighted figures are not generated automatically).

## 11. Open questions

The open questions and how to confirm each are in `unrecovered.json`.
