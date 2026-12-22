"""Writes a folder of small PNGs into a CI log, one base64 line each
(`PICTURE <name> <base64>`), for a session that can read a job's log but not
download its artifacts. Only pictures CI drew from the repo's own fixture."""
import base64
import pathlib
import sys

for f in sorted(pathlib.Path(sys.argv[1]).rglob('*.png')):
    data = f.read_bytes()
    if len(data) < 200_000:
        print('PICTURE', f.stem, base64.b64encode(data).decode())
