"""Joint-angle rig -> minimal flat SVG figure (side view or front view).

A pose is 14 numbers (angles in degrees, offsets in px). The figure is built with forward kinematics and drawn
as round-capped lines plus a few circles (about a dozen elements). The lowest foot is put on the ground line
automatically, so poses never need a hip height.

Angle conventions (all absolute, i.e. measured against the world, not against the parent bone):
  torso, head : from straight up,   + = leaning toward the facing direction (side) / image-right (front)
  arms, legs  : from straight down, + = swinging toward the facing direction (side) / image-right (front)
  foot        : from horizontal-forward, + = toes up (side view only)
  len_p/len_q : leg length factor 0.5-1.0 (foreshortening when a leg steps toward / away from the camera)
Views: "side", "front" (facing the camera), "back" (same geometry as front, back of the head).
"""
from __future__ import annotations

import json
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Mapping, Sequence

ROOT = Path(__file__).resolve().parent.parent
BODY_H = 480.0             # standing height in rig px at scale 1 (one "body height")

# order of the 16 numbers in a Pose
FIELDS: tuple[str, ...] = (
    "torso", "head", "hx", "air",
    "arm_p0", "arm_p1", "arm_q0", "arm_q1",
    "leg_p0", "leg_p1", "leg_p2", "leg_q0", "leg_q1", "leg_q2",
    "len_p", "len_q", "air_r",
)
Pose = tuple[float, ...]

# the two limbs of each pair, per view: p is drawn in front, q behind (side) / image-left, image-right (front)
LIMB_NAMES: dict[str, tuple[str, str]] = {"side": ("n", "f"), "front": ("l", "r"), "back": ("l", "r")}
FRONTAL = ("front", "back")


@dataclass(frozen=True)
class Body:
    head_r: float
    neck: float
    torso: float
    uparm: float
    forearm: float
    thigh: float
    shin: float
    foot: float
    shoulder_drop: float
    front_shoulder_half: float
    front_hip_half: float

    @staticmethod
    def load(path: Path | None = None) -> "Body":
        data = json.loads((path or ROOT / "reusable/rig.json").read_text(encoding="utf-8"))
        return Body(**{k: float(v) for k, v in data.items() if k != "note"})


def load_tokens(path: Path | None = None, style: str = "flat") -> dict[str, Any]:
    """Design tokens. style "skeleton" swaps the palette for the pose-reference look (black, white bones, dim props)."""
    tok = json.loads((path or ROOT / "engine/tokens.json").read_text(encoding="utf-8"))
    tok["render_style"] = style
    if style == "skeleton":
        sk = tok["skeleton"]
        tok["colors"] = {**tok["colors"], **sk["colors"]}
        tok["stroke"] = {**tok["stroke"], **sk["stroke"]}
    return tok


def resolve_pose(spec: Mapping[str, Any], view: str, library: Mapping[str, Mapping[str, Any]] | None = None) -> Pose:
    """Pose JSON -> tuple. `base` names another pose to start from; unspecified fields keep the base value."""
    a, b = LIMB_NAMES[view]
    default = tuple(1.0 if f.startswith("len_") else 0.0 for f in FIELDS)
    base = resolve_pose(library[spec["base"]], view, library) if "base" in spec and library else default
    v = dict(zip(FIELDS, base))
    for key in ("torso", "head", "hx", "air", "air_r", "len_p", "len_q"):
        if key in spec:
            v[key] = float(spec[key])
    for tag, name in (("p", a), ("q", b)):
        if f"len_{name}" in spec:
            v[f"len_{tag}"] = float(spec[f"len_{name}"])
    for kind, n_fields in (("arm", 2), ("leg", 3)):
        for tag, name in (("p", a), ("q", b)):
            val = spec.get(f"{kind}_{name}")
            if val is not None:
                for i in range(n_fields):
                    v[f"{kind}_{tag}{i}"] = float(val[i])
    return tuple(v[f] for f in FIELDS)


def mirror_pose(p: Pose, reflect: bool = False) -> Pose:
    """Swap the two arms and legs (second half of a walk or run cycle). With `reflect` (front/back view) the
    figure is also mirrored left-right: every angle and the hip shift change sign."""
    v = dict(zip(FIELDS, p))
    out = dict(v)
    for kind, n in (("arm", 2), ("leg", 3)):
        for i in range(n):
            out[f"{kind}_p{i}"], out[f"{kind}_q{i}"] = v[f"{kind}_q{i}"], v[f"{kind}_p{i}"]
    out["len_p"], out["len_q"] = v["len_q"], v["len_p"]
    if reflect:
        for f in FIELDS:
            if f.startswith(("arm_", "leg_")) or f in ("torso", "head", "hx"):
                out[f] = -out[f]
    return tuple(out[f] for f in FIELDS)


def _down(angle: float, length: float) -> tuple[float, float]:
    r = math.radians(angle)
    return math.sin(r) * length, math.cos(r) * length


def _up(angle: float, length: float) -> tuple[float, float]:
    r = math.radians(angle)
    return math.sin(r) * length, -math.cos(r) * length


def _foot(angle: float, length: float) -> tuple[float, float]:
    r = math.radians(angle)
    return math.cos(r) * length, -math.sin(r) * length


Pt = tuple[float, float]


@dataclass(frozen=True)
class Placed:
    """A pose placed on the canvas: joint positions in canvas px (y down)."""
    view: str
    sign: float                      # +1 faces right, -1 faces left (mirror)
    ox: float                        # canvas x of the figure origin (hip x before hx)
    ground: float
    hip: Pt
    neck_base: Pt
    head: Pt
    head_angle: float
    arms: tuple[tuple[Pt, Pt, Pt], tuple[Pt, Pt, Pt]]            # per limb (shoulder, elbow, wrist)
    legs: tuple[tuple[Pt, Pt, Pt, Pt, Pt], tuple[Pt, Pt, Pt, Pt, Pt]]  # per limb (hip, knee, ankle, toe, toe)


def lift_px(v: Mapping[str, float], rise: float) -> float:
    """Height of the figure above its floor: `air` px plus `air_r` times the segment's `rise` (body heights). Never below the floor."""
    return max(0.0, v["air"] + v["air_r"] * rise * BODY_H)


def place(pose: Pose, view: str, body: Body, ox: float, ground: float, sign: float = 1.0,
          foot_clear: float = 13.0, rise: float = 0.0) -> Placed:
    v = dict(zip(FIELDS, pose))
    front = view in FRONTAL
    sx = body.front_shoulder_half if front else 0.0
    hx_off = body.front_hip_half if front else 0.0
    neck = _up(v["torso"], body.torso)
    shoulder_y = _up(v["torso"], body.torso - body.shoulder_drop)
    head = (neck[0] + _up(v["head"], body.neck)[0], neck[1] + _up(v["head"], body.neck)[1])

    def arm(tag: str, side: float) -> tuple[Pt, Pt, Pt]:
        s = (shoulder_y[0] + side * sx, shoulder_y[1])
        du = _down(v[f"arm_{tag}0"], body.uparm)
        df = _down(v[f"arm_{tag}1"], body.forearm)
        e = (s[0] + du[0], s[1] + du[1])
        return s, e, (e[0] + df[0], e[1] + df[1])

    def leg(tag: str, side: float) -> tuple[Pt, Pt, Pt, Pt, Pt]:
        h = (side * hx_off, 0.0)
        k = v[f"len_{tag}"]
        dt = _down(v[f"leg_{tag}0"], body.thigh * k)
        ds = _down(v[f"leg_{tag}1"], body.shin * k)
        kn = (h[0] + dt[0], h[1] + dt[1])
        a = (kn[0] + ds[0], kn[1] + ds[1])
        ft = _foot(v[f"leg_{tag}2"], body.foot) if not front else (0.0, 0.0)
        t = (a[0] + ft[0], a[1] + ft[1])
        return h, kn, a, t, t

    sides = (-1.0, 1.0) if front else (0.0, 0.0)
    arms = (arm("p", sides[0]), arm("q", sides[1]))
    legs = (leg("p", sides[0]), leg("q", sides[1]))
    lowest = max(max(lg[2][1], lg[3][1]) for lg in legs)
    clear = foot_clear if not front else 17.0
    hip = (ox + sign * v["hx"], ground - lift_px(v, rise) - clear - lowest)

    def mv(p: Pt) -> Pt:
        return (hip[0] + sign * p[0], hip[1] + p[1])

    return Placed(
        view=view, sign=sign, ox=ox, ground=ground, hip=hip, neck_base=mv(neck), head=mv(head),
        head_angle=v["head"],
        arms=tuple(tuple(mv(p) for p in a) for a in arms),   # type: ignore[arg-type]
        legs=tuple(tuple(mv(p) for p in lg) for lg in legs),  # type: ignore[arg-type]
    )


def bounds(pl: Placed, body: Body, tok: Mapping[str, Any]) -> tuple[float, float, float, float]:
    """Tight box (x0, y0, x1, y1) of the drawn figure, stroke widths included."""
    st = tok["stroke"]
    pts: list[tuple[float, float, float]] = [(pl.hip[0], pl.hip[1], st["torso"] / 2),
                                            (pl.neck_base[0], pl.neck_base[1], st["torso"] / 2),
                                            (pl.head[0], pl.head[1], body.head_r + 8)]
    for arm in pl.arms:
        pts += [(p[0], p[1], st["arm"] / 2) for p in arm]
    for leg in pl.legs:
        pts += [(p[0], p[1], st["leg"] / 2) for p in leg[:3]]
        pts.append((leg[3][0], leg[3][1], st["foot"] / 2))
    return (min(x - r for x, _, r in pts), min(y - r for _, y, r in pts),
            max(x + r for x, _, r in pts), max(y + r for _, y, r in pts))


def _f(x: float) -> str:
    s = f"{x:.1f}"
    return s[:-2] if s.endswith(".0") else s


def _path(pts: Sequence[Pt]) -> str:
    return "M" + "L".join(f"{_f(x)} {_f(y)}" for x, y in pts)


def figure_svg(pl: Placed, body: Body, tok: Mapping[str, Any], joints: bool = False) -> str:
    """The figure as SVG elements (no <svg> wrapper). About a dozen elements (a bit more as a skeleton)."""
    if tok.get("render_style") == "skeleton":
        return _skeleton(pl, body, tok)
    c, st = tok["colors"], tok["stroke"]
    front = pl.view in FRONTAL
    out: list[str] = []

    def line(pts: Sequence[Pt], color: str, w: float) -> str:
        return f'<path d="{_path(pts)}" stroke="{color}" stroke-width="{_f(w)}"/>'

    def limb_arm(i: int, far: bool) -> str:
        s, e, w = pl.arms[i]
        return line([s, e, w], c["skin_far"] if far else c["skin"], st["arm"])

    def limb_leg(i: int, far: bool) -> list[str]:
        _, k, a, t, _ = pl.legs[i]
        h = pl.legs[i][0]
        res = [line([h, k, a], c["pants_far"] if far else c["pants"], st["leg"])]
        if not front:
            res.append(line([a, t], c["shoe_far"] if far else c["shoe"], st["foot"]))
        return res

    out.append('<g fill="none" stroke-linecap="round" stroke-linejoin="round">')
    if front:
        out += limb_leg(0, False) + limb_leg(1, False)
        out.append(line([pl.hip, pl.neck_base], c["top"], st["torso"]))
        out.append(line([pl.neck_base, pl.head], c["skin"], st["neck"]))
        out += [limb_arm(0, False), limb_arm(1, False)]
    else:
        out.append(limb_arm(1, True))
        out += limb_leg(1, True)
        out.append(line([pl.hip, pl.neck_base], c["top"], st["torso"]))
        out.append(line([pl.neck_base, pl.head], c["skin"], st["neck"]))
        out += limb_leg(0, False)
    out.append("</g>")
    out.append(_head(pl, body, tok))
    if joints:
        pts = [pl.hip] + [p for arm in pl.arms for p in arm] + [p for lg in pl.legs for p in lg[:3]]
        out.append("".join(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="6" fill="{c["joint"]}"/>' for x, y in pts))
    if not front:  # the near arm sits above the head (reaching up beside the face)
        out.append(f'<g fill="none" stroke-linecap="round" stroke-linejoin="round">{limb_arm(0, False)}</g>')
    return "".join(out)


def _skeleton(pl: Placed, body: Body, tok: Mapping[str, Any]) -> str:
    """Pose-reference drawing: bones as lines, joints as dots, the head as an outline with a facing tick.
    Far-side limbs are grey (side view). Same geometry as the flat figure, so positions and timing carry over."""
    c, st = tok["colors"], tok["stroke"]
    front = pl.view in FRONTAL
    w, jr = st["bone"], st["joint_r"]

    def bone(pts: Sequence[Pt], color: str) -> str:
        return f'<path d="{_path(pts)}" stroke="{color}" stroke-width="{_f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'

    def dots(pts: Sequence[Pt], color: str) -> str:
        return "".join(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{_f(jr)}" fill="{color}"/>' for x, y in pts)

    order = [(1, c["bone_far"] if not front else c["bone"]), (0, c["bone"])]
    out: list[str] = []
    for i, col in order:                                   # far limbs first
        s_, e_, w_ = pl.arms[i]
        out.append(bone([s_, e_, w_], col))
        _, k, a, t, _ = pl.legs[i]
        h = pl.legs[i][0]
        out.append(bone([h, k, a], col))
        if not front:
            out.append(bone([a, t], col))
        out.append(dots([s_, e_, w_, h, k, a], col))
    out.append(bone([pl.hip, pl.neck_base, pl.head], c["bone"]))
    out.append(dots([pl.hip, pl.neck_base], c["bone"]))
    r = body.head_r
    out.append(f'<circle cx="{_f(pl.head[0])}" cy="{_f(pl.head[1])}" r="{_f(r)}" fill="none" stroke="{c["bone"]}" stroke-width="{_f(st["head"])}"/>')
    if pl.view == "side":                                   # facing tick
        a_ = math.radians(pl.head_angle)
        fx, fy = pl.sign * math.cos(a_), math.sin(a_) * pl.sign
        out.append(bone([(pl.head[0] + pl.sign * 0, pl.head[1]), (pl.head[0] + pl.sign * 1.6 * r * math.cos(a_), pl.head[1] + 1.6 * r * math.sin(a_))], c["bone"]))
    elif pl.view == "front":
        out.append(dots([(pl.head[0] - 12, pl.head[1]), (pl.head[0] + 12, pl.head[1])], c["bone"]))
    return "".join(out)


def _head(pl: Placed, body: Body, tok: Mapping[str, Any]) -> str:
    c, r = tok["colors"], body.head_r
    x, y = pl.head
    rot = f"translate({_f(x)} {_f(y)}) scale({_f(pl.sign)} 1) rotate({_f(pl.head_angle)})"
    if pl.view == "back":
        return (f'<g transform="{rot}"><circle cy="-2" r="{_f(r + 3)}" fill="{c["hair"]}"/></g>')
    if pl.view == "front":
        return (f'<g transform="{rot}"><circle cy="-4" r="{_f(r + 2)}" fill="{c["hair"]}"/>'
                f'<circle cy="3" r="{_f(r * 0.93)}" fill="{c["skin"]}"/>'
                f'<circle cx="-12" cy="2" r="3.5" fill="{c["eye"]}"/><circle cx="12" cy="2" r="3.5" fill="{c["eye"]}"/></g>')
    return (f'<g transform="{rot}"><circle cx="-4" cy="-4" r="{_f(r)}" fill="{c["hair"]}"/>'
            f'<circle cx="3" cy="2" r="{_f(r * 0.93)}" fill="{c["skin"]}"/>'
            f'<circle cx="{_f(r * 0.98)}" cy="6" r="6" fill="{c["skin"]}"/>'
            f'<circle cx="{_f(r * 0.5)}" cy="-1" r="3.5" fill="{c["eye"]}"/></g>')


def chair_svg(seat_y: float, back_x: float, ground: float, tok: Mapping[str, Any], sign: float = 1.0,
              seat_len: float = 100.0, back_h: float = 150.0) -> str:
    """Side-view chair, back on the left of `back_x` when sign=+1. One path."""
    c, w = tok["colors"]["chair"], tok["stroke"]["chair"]
    fx = back_x + sign * seat_len
    d = (f"M{_f(back_x)} {_f(seat_y - back_h)}L{_f(back_x)} {_f(seat_y)}L{_f(fx)} {_f(seat_y)}"
         f"M{_f(back_x)} {_f(seat_y)}L{_f(back_x)} {_f(ground)}M{_f(fx)} {_f(seat_y)}L{_f(fx)} {_f(ground)}")
    return (f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{_f(w)}" stroke-linecap="round" '
            f'stroke-linejoin="round"/>')


CAR_LEN, CAR_H = 1200.0, 390.0


def car_svg(tok: Mapping[str, Any], sign: float = 1.0) -> str:
    """Side-view sports car, rear bumper at x=0, nose at x=sign*1200, wheels on y=0 (rig px). Six elements."""
    c = tok["colors"]
    body = ("M0 -62L0 -150Q6 -176 50 -182L330 -198Q450 -312 640 -318L760 -318Q870 -312 930 -220L1130 -190"
            "Q1190 -172 1200 -130L1200 -62Z")
    window = "M430 -202Q540 -292 690 -298L780 -298Q840 -290 880 -222Z"
    wheels = "".join(f'<circle cx="{x}" cy="-62" r="62" fill="{c["tyre"]}"/><circle cx="{x}" cy="-62" r="26" fill="{c["hub"]}"/>'
                     for x in (250, 960))
    flip = f' transform="scale({_f(sign)} 1)"' if sign < 0 else ""
    return (f'<g{flip}><path d="{body}" fill="{c["car"]}"/><path d="{window}" fill="{c["car_window"]}"/>{wheels}</g>')


CAR_FRONT_W, CAR_FRONT_H, CAR_FRONT_BODY = 300.0, 236.0, 164.0   # width, total height, height of the body (hood line)


def car_front_svg(tok: Mapping[str, Any]) -> str:
    """The same car seen from the front, centred on x=0 with its tyres on y=0 (rig px, 300 wide, 236 tall). Eight elements."""
    c = tok["colors"]
    wheels = "".join(f'<ellipse cx="{x}" cy="-66" rx="24" ry="56" fill="{c["tyre"]}"/>' for x in (-138, 138))
    return (wheels
            + f'<path d="M-150 -11L-150 -106Q-150 -150 -112 -164L112 -164Q150 -150 150 -106L150 -11Z" fill="{c["car"]}"/>'
            + f'<path d="M-98 -164L-66 -236L66 -236L98 -164Z" fill="{c["car_cabin"]}"/>'
            + f'<path d="M-84 -170L-56 -225L56 -225L84 -170Z" fill="{c["car_window"]}"/>'
            + f'<rect x="-132" y="-117" width="264" height="14" rx="7" fill="{c["headlight"]}"/>'
            + f'<rect x="-72" y="-64" width="144" height="30" rx="8" fill="{c["grille"]}"/>'
            + f'<rect x="-28" y="-58" width="56" height="19" rx="4" fill="{c["plate"]}"/>')


def ground_svg(width: float, y: float, tok: Mapping[str, Any], style: str = "line") -> str:
    """Ground line, or a runway deck (a lighter band under the line)."""
    line = (f'<path d="M0 {_f(y)}L{_f(width)} {_f(y)}" stroke="{tok["colors"]["ground"]}" '
            f'stroke-width="{tok["stroke"]["ground"]}"/>')
    if style != "runway":
        return line
    return (f'<rect x="0" y="{_f(y)}" width="{_f(width)}" height="{tok["stroke"]["deck"]}" '
            f'fill="{tok["colors"]["runway"]}"/>' + line)


def doc(width: float, height: float, inner: str, background: str | None = None,
        viewbox: tuple[float, float, float, float] | None = None) -> str:
    x0, y0, w, h = viewbox or (0.0, 0.0, width, height)
    bg = f'<rect x="{_f(x0)}" y="{_f(y0)}" width="{_f(w)}" height="{_f(h)}" fill="{background}"/>' if background else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{_f(x0)} {_f(y0)} {_f(w)} {_f(h)}" '
            f'width="{_f(width)}" height="{_f(height)}">{bg}{inner}</svg>')
