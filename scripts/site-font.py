#!/usr/bin/env python3
"""Make the website's Inter, fonts/inter-site.woff2, from the app's font.

Keeps the characters in RANGE (scripts/site/font.js), the OpenType features
the pages use, and weights 400 to 700 (the site's CSS asks for 400 to 650
and <strong>'s 700); the optical-size axis stays. Run from the repo root
after changing RANGE or fonts/inter-var.woff2:

    pip install fonttools brotli
    python3 scripts/site-font.py
"""
import os
import re
import subprocess
import sys
import tempfile

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = 'fonts/inter-var.woff2'
OUT = 'fonts/inter-site.woff2'
FEATURES = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'case']

js = open('scripts/site/font.js').read()
rng = re.search(r"const RANGE = '([^']+)'", js).group(1)
weights = [int(w) for w in re.search(r"const WEIGHTS = '([^']+)'", js).group(1).split()]

unicodes = []
for part in rng.split(','):
    a, _, b = part.strip()[2:].partition('-')
    unicodes += range(int(a, 16), int(b or a, 16) + 1)

opts = subset.Options()
opts.layout_features = FEATURES
opts.flavor = None
font = TTFont(SRC)
sub = subset.Subsetter(opts)
sub.populate(unicodes=unicodes)
sub.subset(font)
font = instancer.instantiateVariableFont(font, {'wght': (weights[0], weights[1])})
font.flavor = 'woff2'
font.save(OUT)
print(OUT, os.path.getsize(OUT), 'bytes,', len(font.getGlyphOrder()), 'glyphs')
