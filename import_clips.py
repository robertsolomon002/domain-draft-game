#!/usr/bin/env python3
"""Copy voice-tool downloads into audio/ with the right file names.

Record the lines in the order of voice-order.json, download every clip into one
folder, then run:  python3 import_clips.py ~/Downloads/kogane
Files are matched by download time (oldest = first line). Pass --start N to begin
at line N (1-based) if you are adding a later batch. Nothing is deleted.
"""
import json, shutil, sys, pathlib

args = sys.argv[1:]
start = 1
if "--start" in args:
    i = args.index("--start"); start = int(args[i + 1]); del args[i:i + 2]
if not args:
    sys.exit(__doc__)
here = pathlib.Path(__file__).parent
lines = json.loads((here / "voice-order.json").read_text())["lines"][start - 1:]
clips = sorted([p for p in pathlib.Path(args[0]).expanduser().iterdir() if p.suffix.lower() == ".mp3"], key=lambda p: p.stat().st_mtime)
(here / "audio").mkdir(exist_ok=True)
for clip, line in zip(clips, lines):
    dest = here / "audio" / f"{line['id']}.mp3"
    shutil.copy2(clip, dest)
    print(f"{clip.name} -> {dest.name}  ({line['text'][:60]})")
print(f"{min(len(clips), len(lines))} clips imported; {len(lines) - len(clips)} lines still need clips." if len(lines) >= len(clips) else f"Warning: {len(clips) - len(lines)} extra clips ignored.")
