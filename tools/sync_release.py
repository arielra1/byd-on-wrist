#!/usr/bin/env python3
"""Synchronize current-version labels from a separately verified public release.

Update release.json only after actual public Connect IQ publication is confirmed.
This deliberately leaves historical screenshots, privacy disclosures, feature
claims, profiles and country eligibility unchanged pending evidence.
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
META = ROOT / "release.json"
VERSION = r"[0-9]+\.[0-9]+\.[0-9]+"
parser = argparse.ArgumentParser()
parser.add_argument("--check", action="store_true", help="Check labels without changes")
args = parser.parse_args()
release = json.loads(META.read_text(encoding="utf-8"))
version = release["currentVersion"]
if not re.fullmatch(VERSION, version):
    raise SystemExit("Invalid public version")
pending = {}
for p in sorted(ROOT.glob("**/index.html")):
    if any(x.startswith(".") for x in p.relative_to(ROOT).parts):
        continue
    source = p.read_text(encoding="utf-8")
    text, count = re.subn(r"(<title>[^<]*?BYD on Wrist )" + VERSION + r"(</title>)",
                          lambda m: m[1]+version+m[2], source)
    if count != 1:
        raise SystemExit(f"Missing version title: {p}")
    text = re.sub(r'(BYD on Wrist &nbsp; / &nbsp; )'+VERSION,
                  lambda m: m[1]+version, text, count=1)
    text = re.sub(r'(<p class="live">(?:Version |גרסה ))'+VERSION,
                  lambda m: m[1]+version, text, count=1)
    if p.parent.name == "release-notes":
        text, count = re.subn(r'(<p class="lead">(?:Public version |גרסה ציבורית ))'+VERSION,
                              lambda m: m[1]+version, text, count=1)
        if count != 1:
            raise SystemExit(f"Missing public version label: {p}")
    if text != source:
        pending[p] = text
if args.check and pending:
    raise SystemExit("Out-of-sync version labels: "+", ".join(str(p.relative_to(ROOT)) for p in pending))
for p, text in pending.items():
    p.write_text(text, encoding="utf-8")
print("Current version:",version,"updated pages:",len(pending))
