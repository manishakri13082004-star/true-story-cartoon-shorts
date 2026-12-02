# True-story 3D Cartoon Shorts

Is repo mein channel ke vertical 3D cartoon Shorts banane ka poora system hai: AI ke liye skill (`SKILL.md`), 3D engine, timing/captions/audio tools, aur ab tak bane 4 videos ki story files.

This repo holds everything needed to make the channel's vertical 3D cartoon Shorts about weird true (mostly NASA/space) stories.

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | The playbook for an AI. It covers the channel, hook formula, script rules, shot planning, sound levels, captions, QA, metadata and analytics. **Give this file to any AI first.** |
| `engine/web/` | three.js toon engine (`main.js` world + post, `chars.js` characters, `paint.js`/`tex.js` painted textures). `story.js` holds one video's timeline (Skylab by default). |
| `engine/render.cjs` | Headless Playwright renderer: writes `frames/fNNNN.jpg`. |
| `engine/sheet.py` | Contact sheet from rendered stills. |
| `tools/align_en.py` | English word timing (pocketsphinx forced alignment). |
| `tools/timing_hi.py` | Hindi word timing (pauses + syllable dynamic program, no speech recognition needed). |
| `tools/captions_en.py`, `tools/captions_hi.py` | Burned-in caption files (`.ass`), plus the top text hook. |
| `tools/mix.py` | Level lock: music −16 dB and SFX −13 dB under the voice. |
| `examples/<video>/` | `story.js` (timeline), `script.txt`, and `audio.py` (synth music + SFX cue table) for each finished video: `sandwich`, `urion`, `lightning` (Apollo 12), `skylab` (Hindi). |

## Requirements
- Node 18+, Python 3 with `numpy scipy soundfile pillow pocketsphinx`, ffmpeg.
- Playwright Chromium (`npx playwright install chromium`). The renderer uses CPU WebGL (SwiftShader), so no GPU is needed.
- Fonts: Archivo Black (included, OFL) for English captions. Poppins Bold (Devanagari) for Hindi captions.

## Make a video (short version)
```bash
cd engine && npm install
# 1. put the new timeline in engine/web/story.js (copy an example and edit shots)
python3 -m http.server 8770 --bind 127.0.0.1 &
node render.cjs stills/a "0,40,120,300"     # check stills first
python3 sheet.py stills/a sheet.jpg 7
node render.cjs frames "0-<TOTAL-1>"        # full render (RESUME=1 to continue)
```
Then, in a work folder next to the voiceover:
```bash
ffmpeg -i voice.wav -ar 16000 -ac 1 work/voice16.wav
ffmpeg -i voice.wav -ar 48000 -ac 1 work/voice48.wav
python3 tools/align_en.py        # English  (or tools/timing_hi.py for Hindi)
python3 tools/captions_en.py     # or captions_hi.py
python3 audio.py                 # writes work/music.wav + work/sfx.wav
python3 tools/mix.py             # writes work/mix.wav at locked levels
# loudness ≈ −14 LUFS, then encode with burned captions:
ffmpeg -i work/mix.wav -af "volume=<gain>dB,alimiter=limit=0.74:level=false" work/final_audio.wav
ffmpeg -framerate 25 -i engine/frames/f%04d.jpg -i work/final_audio.wav \
  -vf "scale=1080:1920:flags=lanczos,ass=work/captions.ass:fontsdir=<fonts dir>" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out.mp4
```
QA: `freezedetect=n=0.002:d=0.4`, `blackdetect` and `ebur128` on the final MP4. See `SKILL.md` section 4.7.

## Notes
- The engine grew video by video, so one `main.js` holds every set: launch pad and Saturn V, capsule interior, Mission Control, space and Earth, Moon, outback town, Skylab, office, radio studio and museum. Story functions a video doesn't define default to "off".
- The 3D look, characters and sounds are all generated in code. There are no stock assets apart from the open-licence font.
