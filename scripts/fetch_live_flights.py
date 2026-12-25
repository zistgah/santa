#!/usr/bin/env python3
# Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only
"""Fetch real live ADS-B aircraft snapshots from api.adsb.lol across major global hubs
into data/live-flights.json (same-origin, zero-CORS, zero-API-key feed for zistgah/santa)."""
import datetime
import json
import os
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'live-flights.json')

HUBS = [
    ('Delhi', 28.56, 77.10),
    ('Mumbai', 19.09, 72.87),
    ('Hyderabad', 17.24, 78.43),
    ('Bengaluru', 13.20, 77.71),
    ('Kolkata', 22.65, 88.45),
    ('Dubai', 25.25, 55.36),
    ('Singapore', 1.36, 103.99),
    ('Tokyo', 35.55, 139.78),
    ('London', 51.47, -0.45),
    ('Frankfurt', 50.03, 8.57),
    ('New York', 40.64, -73.78),
    ('Sydney', -33.95, 151.18),
]

seen = {}
for name, lat, lon in HUBS:
    url = f'https://api.adsb.lol/v2/point/{lat}/{lon}/250'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'ZistgahSantaTracker/6.2 (https://zistgah.org/santa/)'})
        data = json.loads(urllib.request.urlopen(req, timeout=12).read().decode('utf-8'))
        for ac in data.get('ac', []):
            hex_id = ac.get('hex')
            la = ac.get('lat')
            lo = ac.get('lon')
            if not hex_id or not isinstance(la, (int, float)) or not isinstance(lo, (int, float)):
                continue
            if hex_id in seen:
                continue
            alt = ac.get('alt_baro')
            alt_ft = alt if isinstance(alt, (int, float)) else 0
            gs = ac.get('gs')
            gs_kt = gs if isinstance(gs, (int, float)) else 0
            trk = ac.get('track')
            heading = trk if isinstance(trk, (int, float)) else 0
            seen[hex_id] = {
                'hex': hex_id,
                'callsign': str(ac.get('flight') or ac.get('r') or hex_id).strip(),
                'type': str(ac.get('t') or '').strip(),
                'lat': round(la, 4),
                'lng': round(lo, 4),
                'altM': round(alt_ft * 0.3048),
                'velMs': round(gs_kt * 0.514444, 1),
                'heading': round(heading, 1),
                'source': 'api.adsb.lol'
            }
    except Exception as e:
        print(f'WARN hub {name}: {e}')

flights = list(seen.values())[:300]
os.makedirs(os.path.dirname(OUT), exist_ok=True)
payload = {
    'updated_utc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
    'source': 'api.adsb.lol (real ADS-B)',
    'count': len(flights),
    'flights': flights
}
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(payload, f, separators=(',', ':'))
print(f'Wrote {len(flights)} real live ADS-B aircraft to {OUT}')
