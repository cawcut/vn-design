"""Hand-held props. A segment (or an action) can say `"hold": "cup"`: the prop is drawn on the near hand in every frame of it.

The prop follows the arm, so it needs no angles of its own: its tilt comes from where the forearm points (upright while the
forearm is level, tipping toward the face as the forearm rises to the mouth)."""
from __future__ import annotations

import math
from typing import Any, Mapping

from .rig import FRONTAL, Placed, Pt, _f, inkify

HOLDABLE = ("cup",)
HOLD_ARM = 0                  # index into Placed.arms: the near arm (side view) / the figure's left arm (front view)
CUP_W_TOP, CUP_W_BOT, CUP_H = 50.0, 39.0, 62.0     # rig px
TILT_MAX = 48.0               # degrees the cup leans toward the face when the forearm points at the mouth
PROP_MARGIN = 60.0            # px around the wrist that bounds() adds for a held prop


def cup_tilt(pl: Placed) -> float:
    """Cup lean in degrees, + toward the facing direction. 0 while the forearm points forward or down, up to -TILT_MAX when it
    points back-and-up at the mouth (a sip)."""
    _, e, w = pl.arms[HOLD_ARM]
    dx, dy = (w[0] - e[0]) * pl.sign, w[1] - e[1]
    theta = math.degrees(math.atan2(dx, -dy))          # forearm direction measured from straight up, + toward the facing side
    k = min(max((90.0 - theta) / 147.0, 0.0), 1.0)
    return -TILT_MAX * k


def hand_centre(pl: Placed) -> Pt:
    _, e, w = pl.arms[HOLD_ARM]
    ux, uy = w[0] - e[0], w[1] - e[1]
    n = math.hypot(ux, uy) or 1.0
    return (w[0] + ux / n * 11.0, w[1] + uy / n * 11.0)


def _cup(tok: Mapping[str, Any], sign: float) -> str:
    """A mug, centred on the middle of its body, opening up (-y); handle on the side away from where the figure faces."""
    c = tok["colors"]
    hw_t, hw_b, h = CUP_W_TOP / 2, CUP_W_BOT / 2, CUP_H / 2
    body = f'M{_f(-hw_t)} {_f(-h)}L{_f(hw_t)} {_f(-h)}L{_f(hw_b)} {_f(h)}L{_f(-hw_b)} {_f(h)}Z'
    water = f'M{_f(-hw_t + 2.5)} {_f(-h + 10)}L{_f(hw_t - 2.5)} {_f(-h + 10)}L{_f(hw_b - 1.5)} {_f(h - 4)}L{_f(-hw_b + 1.5)} {_f(h - 4)}Z'
    hx = -sign * (hw_t + 1)
    handle_d = f"M{_f(hx)} {_f(-h + 12)}C{_f(hx - sign * 13)} {_f(-h + 12)} {_f(hx - sign * 13)} {_f(h - 12)} {_f(hx)} {_f(h - 12)}"
    ink = tok.get("ink") if tok.get("render_style") == "outline" else None
    handle = ""
    if ink:
        handle += f'<path d="{handle_d}" fill="none" stroke="{ink["color"]}" stroke-width="{_f(8 + 2 * ink["rig"])}" stroke-linecap="round"/>'
    handle += f'<path d="{handle_d}" fill="none" stroke="{c["cup"]}" stroke-width="8" stroke-linecap="round"/>'
    inner = handle + f'<path d="{body}" fill="{c["cup"]}"/>' + f'<path d="{water}" fill="{c["cup_water"]}"/>'
    return inkify(inner, tok)


def hold_svg(pl: Placed, tok: Mapping[str, Any]) -> str:
    """The held prop plus a fist closed over its lower half, in rig px (same coordinates as the figure)."""
    if not pl.hold:
        return ""
    if pl.hold not in HOLDABLE:
        raise ValueError(f"unknown hold prop {pl.hold!r}; choose from {HOLDABLE}")
    cx, cy = hand_centre(pl)
    tilt = cup_tilt(pl)
    s = pl.sign
    skin = tok["colors"]["skin"]
    # the cup sits a little above the hand so that the fist covers its lower half
    cup = (f'<g transform="translate({_f(cx)} {_f(cy)}) rotate({_f(tilt * s)}) translate(0 {_f(-CUP_H * 0.18)})">{_cup(tok, s)}</g>')
    fist = inkify(f'<ellipse cx="{_f(cx)}" cy="{_f(cy)}" rx="18" ry="15" fill="{skin}"/>', tok)
    return cup + fist
