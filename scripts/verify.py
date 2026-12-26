#!/usr/bin/env python3
# Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only
"""Zero-dependency verification gate for zistgah/santa.

Checks:
1. config/santa-config.json and embedded zistgah-config JSON validity & sync.
2. Exact 1-line disclaimer text and collapsed-by-default UI structure.
3. Zero Carto (cartocdn.com) references and zero auto-loaded Google Translate script.
4. Correct upstream Chakra export alignment (window.Chakra) and 2D Orrery fallback.
5. All local CSS/JS/vendor references in index.html exist on disk.
6. Zero raw email addresses in authored source files (excluding vendor/ & LICENSE).
7. SHA256SUMS verification when present.
"""
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []

def check(cond, msg):
    if not cond:
        errors.append(msg)

# 1. JSON config checks
cfg_path = os.path.join(ROOT, 'config', 'santa-config.json')
cfg = json.load(open(cfg_path, encoding='utf-8'))
check(cfg.get('auto_load_satellite') is False, 'auto_load_satellite must be false by default')
check(len(cfg.get('worlds', [])) >= 3, 'config must define AZ, Mah, and ZB worlds')

html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
m = re.search(r'<script id="zistgah-config" type="application/json">(.*?)</script>', html, re.S)
check(m is not None, 'index.html missing embedded zistgah-config')
if m:
    emb = json.loads(m.group(1))
    check(emb.get('version') == cfg.get('version'), 'embedded zistgah-config version out of sync with config/santa-config.json')

# 2. Disclaimer & collapsed UI invariants
check('Disclaimer: Contains AI. Under adult supervision only' in html, 'missing exact 1-line disclaimer')
check('class="side-panel collapsed"' in html, 'sidePanel must start collapsed by default')
check('id="intentionModal"' in html, 'missing intentionModal')
check('id="dockSatBtn"' in html, 'missing dockSatBtn')
check('id="santaOrrery"' in html, 'missing santaOrrery')
check('translate.google.com/translate_a/element.js' not in html, 'Google Translate must not auto-load in index.html')

# 3. Local asset existence
for ref in re.findall(r'(?:src|href)="((?:config|css|js|vendor)/[^"]+)"', html):
    p = os.path.join(ROOT, ref)
    check(os.path.isfile(p), f'missing local asset referenced in index.html: {ref}')

# 4. Chakra global export, 76-world Solar System catalog & zero Carto refs
chakra_src = open(os.path.join(ROOT, 'vendor', 'chakra-core.js'), encoding='utf-8').read()
check('root.Chakra = factory()' in chakra_src, 'vendor/chakra-core.js must export root.Chakra')
solar_src = open(os.path.join(ROOT, 'config', 'solar-system-data.js'), encoding='utf-8').read()
check('ZistgahSolarCatalog' in solar_src and '149597870.7' in solar_src, 'config/solar-system-data.js must export to-scale ZistgahSolarCatalog')
orrery_src = open(os.path.join(ROOT, 'js', 'orrery-chakra.js'), encoding='utf-8').read()
check('global.Chakra' in orrery_src, 'js/orrery-chakra.js must resolve global.Chakra')
check('logarithmicDepthBuffer' in orrery_src, 'js/orrery-chakra.js must enable logarithmicDepthBuffer for true 1:1 scale')
check('createCanvas2DOrrery' in orrery_src, 'js/orrery-chakra.js must keep 2D Canvas fallback')
check('id="orreryBodySelect"' in html and 'id="craftSpeedSlider"' in html and 'id="craftFlyBtn"' in html, 'index.html missing 3D Sky View body selector or user-view craft controls')

for dirpath, _, files in os.walk(ROOT):
    if '/.git' in dirpath or '\\.git' in dirpath or '/tmp' in dirpath or '/vendor' in dirpath:
        continue
    for fn in files:
        if not fn.endswith(('.html', '.css', '.js', '.json')) or fn == 'LICENSE':
            continue
        fp = os.path.join(dirpath, fn)
        txt = open(fp, encoding='utf-8').read()
        check('cartocdn.com' not in txt, f'forbidden cartocdn.com reference in {fp}')
        emails = re.findall(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', txt)
        check(not emails, f'raw email PII found in {fp}: {emails}')

# 5. SHA256SUMS check
sums_path = os.path.join(ROOT, 'SHA256SUMS')
if os.path.isfile(sums_path):
    for line in open(sums_path, encoding='utf-8'):
        line = line.strip()
        if not line:
            continue
        expected, rel = line.split(None, 1)
        fp = os.path.join(ROOT, rel)
        if not os.path.isfile(fp):
            errors.append(f'SHA256SUMS missing file: {rel}')
            continue
        actual = hashlib.sha256(open(fp, 'rb').read()).hexdigest()
        check(actual == expected, f'SHA256 mismatch for {rel}: expected {expected}, got {actual}')

if errors:
    for e in errors:
        print('FAIL:', e)
    sys.exit(1)

print('OK: all zistgah/santa verification checks passed (' + cfg.get('version', '?') + ')')
