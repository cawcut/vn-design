# UGC Creator Lite

One skill, four styles (variants): choose one in the [style card](style-card.md), then write the script and plan the shots with the [prompts](prompts.md).

| variant | use |
|---|---|
| personal-lessons | Open with the gap between the effort and the result, then turn one mistake into three lessons. Takes 10 inserts and 7 titles. |
| authority-breakdown | Open on a common mistake in the field and draw a way of deciding out of concrete cases. Takes 6 inserts and 14 titles. |
| lead-magnet | Answer the viewer's worry, show a way out and end on one action. Takes 8 inserts and 13 titles. |
| magic-demo | One take leads to several shot changes: raise the question first, then reveal the method with phone steps and a same-source comparison. Takes 19 inserts and 15 titles. |

- Inputs: host (talking video) and speech (SRT) are shared; inserts and titles are each style's own inputs (`lessons_`, `authority_`, `leadmagnet_` or `demo_` with `proof` or `labels`). The counts are in the style card.
- After the voice-over is final, re-time `ugcTimes` to it (each style's default is in [timing.json](timing.json)): same number of values, first zero, last the length of the main track.
- The insert numbers of magic-demo are in [production.json](production.json); the phone interface mask is `reusable/vn-mobile-mask.json` (use it at the same ratio and check the four corners).
- Use your own footage. Mark mocks and simulated effects, and mark what no fact supports as to be verified.
- Status: not verified on a real machine in VN.
