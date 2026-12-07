#!/usr/bin/env python3
"""Make the website's screenshots from the App Store set.

The About page shows the five 6.9-inch iPhone shots from store-assets/ios/
(the same words and order as the store listing), as WebP at two widths for
srcset. Run from the repo root after store-assets/generate.js has made new
store shots:

    python3 scripts/site-shots.py

Needs Pillow with WebP support. Writes assets/shots/<name>-<width>.webp.
"""
import os
from PIL import Image

SRC = 'store-assets/ios/iphone-6.9-{:02d}-{}.png'
NAMES = ['golden-hour', 'sky-view', 'tonight', 'ephemeris', 'whole-sky']
WIDTHS = [360, 640]
OUT = 'assets/shots'

os.makedirs(OUT, exist_ok=True)
for i, name in enumerate(NAMES, 1):
    im = Image.open(SRC.format(i, name)).convert('RGB')
    for w in WIDTHS:
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp', 'WEBP', quality=80, method=6)
        print(f'{OUT}/{name}-{w}.webp', w, h, os.path.getsize(f'{OUT}/{name}-{w}.webp'))
