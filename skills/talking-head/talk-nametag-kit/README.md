# talk-nametag-kit · Talking-head name card kit

Adds a name card (lower third) to a talking-head video: it first finds where the person and objects are, puts the card in the left-bottom third (or else left-top, left-middle), sets size and duration by the frame shape, swaps in the copy, builds an editable VN project, checks it and exports it.

## Read first

1. `style-card.md`: position rules, size, duration, how to choose among the 14 styles.
2. `prompts.md`: what the agent does at each step and how it writes the facts.
3. `manifest.json`: inputs and the 14 variants (`builds/*.json` are the recipes).

## Folders and files

| Path | Content |
|---|---|
| `builds/` | recipes of the 14 card styles |
| `tokens/` | colours, fonts, position anchors; `themes/dark-bg.json` is the theme for dark backgrounds |
| `example/` | sample inputs, sample facts and the build sequences of each variant |
| `00-style-board/` | result boards of the card styles |
| `checklist.json`, `rules.json` | acceptance checklist and rules |
| `feasibility.json`, `unrecovered.json` | what VN cannot do and what is not yet verified |
| `verification.json` | record of actual runs |

## Usage (in one line)

`vn-design skill brief <this skill's folder>` → look at the picture, write the `card.*` facts, choose a variant → `vn-design plan` → run `vn-design build` stage by stage → check → export. For dark footage add `--theme dark-bg`.
