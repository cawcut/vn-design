# talk-nametag-kit · Talking-head name card kit: style card

> A name card (lower third) for a person in a talking-head video. First look at where the person and the objects are in the picture, put the card where it covers the subject least, set its size and duration by the frame shape, fill in the name and title, and build it as a project that stays editable in VN.
> Data source marks: **[measured]** a tool reading or a proportion measured from reference frames; **[seen]** from looking at preview frames; **[inferred]** inferred; **[chosen]** a decision of the authors; **[unconfirmed]** not verified.

## 0. When to use

**Fits**: 16:9 or 9:16 talking-head videos, interviews, course openings and product introductions where the person on camera needs a name and title.

**Does not fit**: several people in one frame who each need a card; square, 4:5 vertical or ultrawide frames (not measured); a need for real frosted glass or a slanted template (VN's recipe blocks cannot make them, see section 3).

**Core style that must be kept** (change these and it is no longer this skill)
- Position: the zone order of section 4; never centred, never over the chest.
- Size: the card follows the frame shape and stays small (section 4).
- Motion: the plate enters first, the text after it, both leave at the same moment with a fade (section 4).
- Everything is a VN native item and stays editable: colour blocks, text, masks, keyframes; no SVG, nothing burned in.

**Adjustable parameters**: card style (14), card position (left and bottom of left-bottom / left-top / left-middle), start time and duration, name, title, badge text, initials, dark background theme.

### 0.1 Steps

The agent follows [prompts.md](prompts.md), P1 to P7.

### 0.2 Choosing a card style (14 variants)

What each variant looks like and is for: `variants[].use` in `manifest.json`, printed under Styles by `vn-design skill brief`.

Selection rules (inferred):

| Footage or use | Variants |
|---|---|
| Bright everyday, creator, course | `minimal-line`, `dark-card`, `avatar-card`, `marker-highlight`, `outline-frame` |
| Interview, podcast, news, commentary | `news-bar`, `editorial-blocks`, `tag-stack` |
| Short-form video, account introduction | `social-handle` |
| Design, business, product | `swiss-badge` |
| Technology, AI, gadgets, gaming | `neon-tech`, `hud-brackets` |
| Documentary, brand film | `cinematic-serif` |
| Tutorial steps | `pill-step` |

On a very dark background, add `--theme dark-bg`.

## 1. Design tokens

Full data is in `tokens/tokens.json`.

**Colours** (each style has its own roles; the chosen variant uses only its own). All values are [chosen].

| Style | Roles |
|---|---|
| `minimal-line` | `a_accent` #FF5A36, `a_name` #1B1B1B, `a_title` #1B1B1B |
| `news-bar` | `b_red` #D92B1A, `b_white` #FFFFFF, `b_name` #FFFFFF, `b_title` #D92B1A, `b_line` #FF8A1A |
| `dark-card` | `c_panel` #0F1419, `c_name` #FFFFFF, `c_title` #E8E8E8 |
| `pill-step` | `d_pill` #FFD23F, `d_badge` #1B1B1B, `d_tag` #FFD23F, `d_name` #1B1B1B, `d_title` #2B2B2B |
| `avatar-card` | `e_card` #FFFFFF, `e_accent` #FF5A36, `e_initials` #FFFFFF, `e_name` #111111, `e_title` #555555 |
| `editorial-blocks` | `f_block` #111111, `f_accent` #FF5A36, `f_name` #FFFFFF, `f_title` #FFFFFF |
| `neon-tech` | `g_panel` #0A0F1F, `g_accent` #00E5FF, `g_name` #FFFFFF, `g_title` #7FDBFF |
| `cinematic-serif` | `h_panel` #1A1A1A, `h_gold` #D9B26F, `h_name` #FFFFFF, `h_title` #FFFFFF |
| `tag-stack` | `t_tag` #FFB400, `t_tagtext` #111111, `t_card` #12161C, `t_name` #FFFFFF, `t_title` #D0D0D0, `t_line` #FFB400 |
| `outline-frame` | `o_fill` #FFFFFF, `o_line` #1B1B1B, `o_ink` #1B1B1B, `o_sub` #1B1B1B |
| `marker-highlight` | `m_marker` #FFE14A, `m_name` #111111, `m_title` #1B1B1B |
| `social-handle` | `s_pill` #FFFFFF, `s_chip` #FF3B6B, `s_chiptext` #FFFFFF, `s_name` #111111, `s_handle` #555555 |
| `swiss-badge` | `w_accent` #FF4D2D, `w_panel` #141414, `w_initials` #FFFFFF, `w_name` #FFFFFF, `w_title` #B5B5B5 |
| `hud-brackets` | `k_line` #00A3FF, `k_name` #FFFFFF, `k_title` #7FDBFF, `k_shadow` #000000 |

**Fonts** (all in VN's font library; VN downloads one that is not installed on first use)

| Font | VN font name |
|---|---|
| Poppins | Poppins-Bold |
| Julius Sans One | JuliusSansOne-Regular |
| Playfair Display | PlayfairDisplay-SemiBold, PlayfairDisplay-SemiBoldItalic, PlayfairDisplay-Bold |
| Inter | Inter-Regular, Inter-SemiBold, Inter-Bold |
| Peace Sans | PeaceSans |
| Open Sans | OpenSans-SemiBold, OpenSans-ExtraBold, OpenSans-Regular, OpenSans-ExtraBoldItalic |
| Bebas Neue | BebasNeueBold |
| Zen Dots | ZenDots-Regular |
| Play | Play-Regular |

**Type size**: the name and title sizes of every style are made for a name of 9 characters and a title of 16 characters [chosen], measured with Latin text only (section 7). For longer text, multiply the size by 9/n and 16/n (keep at least 70%; beyond that, shorten the copy). The size unit is the value in VN's text panel. The same size takes the same share of the frame width in 16:9 and 9:16, so vertical sizes are about 1.4–1.5 times the landscape ones.

**Spacing**: the card's position anchors are in section 4.

## 2. Media and inputs

| Input | Content |
|---|---|
| talk_video | one talking-head video (16:9 or 9:16, at least 3 seconds) |
| name | name, at most 20 characters; 9 or fewer recommended |
| title | job title or one-line introduction, at most 30 characters; 16 or fewer recommended |
| tag | optional badge or label text, a word of 4 to 8 characters (pill-step may use a step number such as "01"); used by pill-step (default "01"), social-handle (default "FOLLOW") and tag-stack (default "SPEAKER") |
| initials | optional initials, at most 3 characters; used by avatar-card and swiss-badge (default "AB") |

The facts `card.*` are written by the agent, not typed by the user: see [prompts.md](prompts.md) P2. Sample: `example/facts.card.json`.

## 3. How to make it in VN

| Effect | Status | How |
|---|---|---|
| Rounded plates, round badges | supported | colour block with set_mask (rounded rectangle or circle) |
| Plate and text entering and leaving in step | supported | set_animation; the text enters later, both end together |
| Typed title that stays fully visible | supported | typewriter-cursor with opacity keyframes |
| VN text effects (slanted name-bar template, blue rim glow) | impossible | recipe blocks take no text effect: news-bar approximates it with two colour blocks, neon-tech uses a cyan text shadow instead of the glow |
| Real frosted glass | impossible | a translucent dark or white plate instead |
| Avatar photo | approximate | only an accent circle with initials; the user adds the photo by hand |
| Position recognition | supported | the agent judges it from the pictures; it is not a measurement |

## 4. Position, size and duration rules

**Position order** [chosen; the proportions measured from reference frames are [measured]]
1. Left-bottom third (default): left 0.04, bottom 0.83 in 16:9; left 0.05, bottom 0.795 in 9:16. This leaves a bottom margin of about 0.17 and 0.20; the card does not sit at the bottom of the screen.
2. Left-top: same left; bottom about 0.14 (16:9 and 9:16), in empty space above the person's head with no subject.
3. Left-middle: 16:9 only; bottom about 0.55. Use it only when the left side is an empty wall or window with no background subject such as plants or a bookshelf.
4. Vertical video does not use left-middle, and the card is never centred or over the chest.

**Deciding whether it covers something** [inferred]: the card's right edge must stay left of the subject box (arm, hand) measured in step P1: the right edge of the styles is 0.35–0.40 in landscape and 0.58 in vertical. If there is not enough room, shorten the title, switch to a narrower style or move to the next position. The card's box must not intersect the boxes of the face, hands, laptop, bookshelf or picture frame. Look at it on the card's first, middle and last frame (gestures reach out).

**Size**: the plate is about 0.33 wide (badge styles 0.36) × 0.15 high in 16:9 and about 0.53 wide × 0.085 high in 9:16 [measured]. Area 3–6% of the frame.

**Duration** [chosen]: D = 0.65 s (0.4 in + 0.25 out) + hold; hold = max(1.6, 1.0 + 0.25 × number of words in the name and title) seconds; D is clamped to 2.2–4.5 s. Start at 0.3–0.6 s, after the person on camera has begun to speak and the shot is stable; end before a cut.

**Motion**: the plate enters first over 0.3–0.5 s; extra blocks (badge, avatar, orange block, gold rule) start 0.05–0.25 s later, and text 0.1–0.4 s later. Everything ends at the same moment with a 0.25 s fade out (cinematic-serif uses a 0.3 s fade out).

## 5. Acceptance checklist

See `checklist.json` (C1–C10).

## 6. Do not copy

No person, text, brand name, layout or picture from the reference videos is in this skill; it holds only the measured position and size proportions. "Sofia Reyes / Brand Strategist" in the examples is a made-up placeholder.

## 7. Open questions

See `unrecovered.json`: real dark footage, other frame shapes, long Chinese or Japanese names, phone app interfaces covering the card, frame-by-frame entry and exit, sound.

## 8. Video-style module

- **Pacing**: one card per speaker in the whole video; do not flash it again.
- **Opening**: the card is not on the first frame (start time in section 4).
- **Recurring elements**: none; the card appears once and leaves.
- **Ending**: the card fades out before the shot changes; it does not cover the caption area (captions go on VN's caption track, outside the card).
- **Audio**: unchanged; the export keeps the original sound.
