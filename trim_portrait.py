"""Trim transparent padding from the hero cut-out and shrink it for the web.

Usage:  python trim_portrait.py public/img/Hero_photo.png
Writes: public/img/Hero_photo_trimmed.png  and prints the width/height for Hero.jsx
"""
import sys
from pathlib import Path
from PIL import Image

src = Path(sys.argv[1])
im = Image.open(src).convert("RGBA")
alpha = im.getchannel("A").point(lambda a: 255 if a > 8 else 0)
box = alpha.getbbox()
if not box:
    sys.exit("Image has no transparent cut-out (alpha is empty). Needs a transparent PNG.")

im = im.crop(box)
MAX_H = 1800  # plenty for a ~740px-tall hero, keeps the file light
if im.height > MAX_H:
    im = im.resize((round(im.width * MAX_H / im.height), MAX_H), Image.LANCZOS)

out = src.with_name(src.stem + "_trimmed.png")
im.save(out, optimize=True)
print(f"saved {out}")
print(f"portrait={{{{ src: '/img/{out.name}', width: {im.width}, height: {im.height}, alt: 'Rashedul Alam' }}}}")