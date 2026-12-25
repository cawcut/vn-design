import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
# usage: make_compare.py <themes dir holding <id>/composites/png/<shot>.png> <out.jpg> [<font file>]
S = Path(sys.argv[1]); out = Path(sys.argv[2])
rows = [("A1-light", "A1 light"), ("A1-dark", "A1 dark"), ("B1", "B1 hand-drawn"), ("A2.1", "A2.1 minimal tech"),
        ("B3", "B3 retro TV"), ("BP", "BP blueprint"), ("CB", "CB chalkboard"), ("IT", "IT pictogram")]
shots = ["1.1", "2.3", "2.5", "3.4"]
W, H, G, L = 480, 270, 6, 250
FONTS = ["/System/Library/Fonts/STHeiti Medium.ttc", "C:/Windows/Fonts/msyh.ttc"]      # macOS, Windows (Microsoft YaHei)
font_file = sys.argv[3] if len(sys.argv) > 3 else next((f for f in FONTS if Path(f).exists()), None)
if font_file is None:
    sys.exit("no font found: pass a font file as the third argument")
font = ImageFont.truetype(font_file, 22)
img = Image.new("RGB", (L + 4 * (W + G), len(rows) * (H + G)), "white")
d = ImageDraw.Draw(img)
for r, (sid, label) in enumerate(rows):
    y = r * (H + G)
    d.text((10, y + H // 2 - 14), label, fill="#222", font=font)
    for c, sh in enumerate(shots):
        im = Image.open(S / sid / "composites" / "png" / f"{sh}.png").convert("RGB").resize((W, H), Image.LANCZOS)
        img.paste(im, (L + c * (W + G), y))
img.save(out, quality=90)
print(img.size)
