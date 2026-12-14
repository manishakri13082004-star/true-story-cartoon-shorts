#!/usr/bin/env python3
"""Shorten long pauses in a voiceover — ONLY when the owner asks ("silent parts cut kar do").
Words are never touched: every silence longer than 0.2 s (at -40 dB) is cut down to 0.14 s mid-sentence
or 0.22 s if it was a long (sentence-end) pause, with 8 ms crossfades so there are no clicks.
usage: python3 tools/trim_pauses.py in.wav out.wav"""
import re, subprocess, sys
import numpy as np, soundfile as sf
src, dst = sys.argv[1], sys.argv[2]
x, sr = sf.read(src); x = x.astype(np.float32); dur = len(x) / sr
log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-af', 'silencedetect=noise=-40dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
starts = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]; ends = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
if len(ends) < len(starts): ends.append(dur)
cuts = []
for s, e in zip(starts, ends):
    d = e - s
    if s < 0.01: cuts.append((0, int(max(0, e - 0.05) * sr))); continue                 # leading silence -> 0.05 s
    if e >= dur - 0.01: cuts.append((int((s + 0.35) * sr), len(x))) if d > 0.35 else None; continue   # trailing -> 0.35 s
    keep = 0.14 if d < 0.5 else 0.22
    if d > keep: cuts.append((int((s + keep / 2) * sr), int((e - keep / 2) * sr)))
fade = int(0.008 * sr); y = np.zeros(0, np.float32); pos = 0
for a, b in cuts + [(len(x), len(x))]:
    seg = x[pos:a].copy()
    if len(y) > fade and len(seg) > fade: r = np.linspace(0, 1, fade, dtype=np.float32); y[-fade:] = y[-fade:] * (1 - r) + seg[:fade] * r; seg = seg[fade:]
    y = np.concatenate([y, seg]); pos = b
sf.write(dst, y, sr)
print(f'{dur:.2f}s -> {len(y) / sr:.2f}s ({len(cuts)} pauses shortened)')
