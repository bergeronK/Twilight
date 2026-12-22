#!/usr/bin/env python3
"""Writes scripts/test/pro-plan-reference.json: darkness, moonless hours and
the Milky Way's centre through a spread of nights, from PyEphem and not from
the app, for pro-planners.test.js. Also planets' heights for Plan a night.

    pip install ephem && python3 scripts/pro-plan-reference.py
"""
import json, math, os
import ephem

PLACES = {'Boston': (42.36, -71.06), 'Grand Canyon': (36.05, -112.14), 'Atacama': (-22.91, -68.20),
          'London': (51.51, -0.13), 'Tromso': (69.65, 18.96), 'Wellington': (-41.29, 174.78)}
MIDS = ['2027-01-08', '2027-03-04', '2027-06-04', '2027-06-19', '2027-08-02', '2027-10-15', '2027-12-21']
# The same point the app uses: RA 17h45m40s, Dec -29.0078 (J2000).
CORE = ephem.readdb('Core,f,17:45:40,-29:00:28,1,2000')

def obs(lat, lon, ms):
    o = ephem.Observer()
    o.lat, o.lon, o.pressure, o.elevation = str(lat), str(lon), 0, 0
    o.date = ephem.Date(ephem.Date('1970/1/1') + ms / 86400000.0)
    return o

def alt(body, o):
    body.compute(o)
    return math.degrees(body.alt)

rows = []
for name, (lat, lon) in PLACES.items():
    for day in MIDS:
        y, m, d = map(int, day.split('-'))
        mid = round((ephem.Date((y, m, d)) - ephem.Date('1970/1/1')) * 86400000) - round(lon / 15) * 3600000
        n = {'dark': 0, 'moonless': 0, 'milky': 0}
        for i in range(-720, 720):
            o = obs(lat, lon, mid + i * 60000)
            if alt(ephem.Sun(), o) >= -18: continue
            n['dark'] += 1
            if alt(ephem.Moon(), o) >= -0.833: continue
            n['moonless'] += 1
            if alt(CORE, o) >= 10: n['milky'] += 1
        o = obs(lat, lon, mid)
        mo = ephem.Moon(o)
        rows.append({'place': name, 'lat': lat, 'lon': lon, 'mid': mid, 'illum': round(mo.phase / 100, 4),
                     **{k: round(v / 60, 3) for k, v in n.items()}})
json.dump(rows, open(os.path.join(os.path.dirname(__file__), 'test', 'pro-plan-reference.json'), 'w'), indent=0)
print(len(rows), 'nights')
