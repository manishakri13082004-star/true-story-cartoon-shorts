# True-story 3D Cartoon Shorts

Is repo mein channel ke vertical 3D cartoon Shorts banane ka poora system hai. Kisi bhi AI ko pehle `AGENTS.md` padhne ko bolo, phir wo bilkul aise hi video bana sakta hai.

This repo holds everything needed to make the channel's vertical 3D cartoon Shorts about weird true (mostly NASA/space) stories, in English and Hindi. It covers the playbook, the 3D engine, the tools, and the full source of every finished video.

**For an AI:** start with [`AGENTS.md`](AGENTS.md).

## What's inside

| Path | What it is |
|---|---|
| `AGENTS.md` | The operating manual: read order, setup, exact commands, rules that are never broken. |
| `SKILL.md` | The channel playbook: owner, hook formula, script rules, shot planning, sound levels, captions, QA, title/description, analytics benchmarks. |
| `docs/ENGINE.md` | Engine reference: the `story.js` API, the world map of ready-made sets, characters, poses, props, world flags, light presets. |
| `engine/` | three.js r160 toon engine (`web/main.js` world and post, `web/chars.js` characters, painted textures), the headless renderer `render.cjs`, the contact sheet tool `sheet.py`, and the caption fonts. |
| `tools/make_video.py` | One command per stage: `prep`, `stills`, `render`, `sound`, `final`, `all`. |
| `tools/align_en.py` | English word timing (pocketsphinx forced alignment). |
| `tools/timing_hi.py` | Hindi word timing (pauses plus a syllable DP, no speech recognition needed). |
| `tools/captions.py` | Burned-in captions plus the top text hook (`.ass`), from `video.json`. |
| `tools/mix.py` | Level lock: music −16 dB and SFX −13 dB under the voice. |
| `videos/_template/` | Starter for a new video. It renders as-is. |
| `videos/<slug>/` | Finished videos, each with `script.txt`, `video.json`, `story.js`, `audio.py`, the voice (MP3) and curated `words.json`. |

## Finished videos

| Folder | Video | Lang | Notes |
|---|---|---|---|
| `apollo12-lightning` | Lightning Hit This Rocket… Twice (Apollo 12) | en | Best performer: 72.4% stayed to watch. Storm, Saturn V, Mission Control, Moon. |
| `skylab` | NASA Got a $400 Fine for Littering (Skylab) | hi | Outback town, Skylab breakup, office, radio, museum. |
| `constellation-urion` | Constellation Urion | en | Capsule, space, ice crystals. Hook was weak (49% stayed). |
| `sandwich-in-space` | He Smuggled a Sandwich Into Space | en | Legacy: made with an older engine version, so it shows small leftovers from newer sets. |

## Quick start
```bash
sudo apt-get install -y ffmpeg
pip install numpy scipy soundfile pillow pocketsphinx
cd engine && npm install && npx playwright install --with-deps chromium && cd ..

# re-make an existing video end to end (about 15-25 min on CPU)
python3 tools/make_video.py videos/skylab all

# a new video
cp -r videos/_template videos/my-story      # add voice + script.txt, edit video.json
python3 tools/make_video.py videos/my-story prep
python3 tools/make_video.py videos/my-story stills "0,40,120,300"
python3 tools/make_video.py videos/my-story render
python3 tools/make_video.py videos/my-story sound
python3 tools/make_video.py videos/my-story final   # -> videos/my-story/out/my-story.mp4 + QA
```
Output: 1080x1920, 25 fps, H.264 + AAC, captions burned in, about −14 LUFS. QA checks for frozen and black frames and measures loudness.

## Notes
- **Everything is generated in code:** the 3D look, characters, music and SFX. There are no stock assets apart from the open-licence fonts (see `engine/web/fonts/README.md`).
- **No GPU is needed:** Chromium renders WebGL on the CPU (SwiftShader).
- **One engine for every set:** the engine grew video by video, so one `main.js` holds them all. Story functions a video doesn't define default to "off".
