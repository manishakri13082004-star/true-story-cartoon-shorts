# AGENTS.md: operating manual for any AI working in this repo

You are making vertical 3D cartoon YouTube Shorts about weird **true** (mostly NASA/space) stories for the owner's channel, in English and Hindi. The look, sound, captions and pacing must match the videos in `videos/`. Reproduce the house style; don't invent a new one.

## Read first (in this order)
1. `SKILL.md`: the channel, how the owner talks to you, the hook formula, script rules, shot planning, sound levels, captions, QA, title/description and analytics. **This is the playbook.**
2. `docs/ENGINE.md`: the `story.js` API, the world map of ready-made sets, characters, poses, props, world flags and light presets.
3. One finished example, end to end:
   - `videos/apollo12-lightning/` for English (best performer, 72% stayed to watch).
   - `videos/skylab/` for Hindi.

   Read its `script.txt`, then `video.json`, then `story.js`, then `audio.py`.

## Talking to the owner
- **Language and length:** they write short Hinglish. Reply in short, simple Hinglish (Roman script), plus the words they asked for, in clean code blocks they can copy and paste.
- **Requests usually come in this order:**
  1. "next script do": write a hook script plus AI Studio voice instructions.
  2. They upload the voiceover (WAV from Google AI Studio). Make the full video without stopping to ask questions.
  3. "Tital aur discripson do": three copy-paste code blocks (title, description, tags), in English unless asked otherwise.
  4. Analytics screenshots: read them and give a short verdict plus the next action (`SKILL.md` §6).
- **Delivery:** send the finished MP4 as a file with a 4-6 line Hinglish summary. Don't send a long technical report.

## Setup (once per machine)
```bash
# Ubuntu/Debian. Node 18+ and Python 3.10+.
sudo apt-get install -y ffmpeg
pip install numpy scipy soundfile pillow pocketsphinx
cd engine && npm install && npx playwright install --with-deps chromium && cd ..
```
- No GPU is needed: Chromium renders with SwiftShader (CPU WebGL), at about 0.5-1 s per frame at 720x1280.
- Fonts for captions are bundled in `engine/web/fonts/`: Archivo Black for English, Poppins Bold for Hindi/Devanagari.

## Making a video: the exact workflow
```bash
cp -r videos/_template videos/<slug>          # slug like moon-golf or skylab
# put the voiceover in videos/<slug>/ and the exact spoken text in script.txt
# edit video.json (lang, hook text, highlight words, digits to display)
python3 tools/make_video.py videos/<slug> prep      # timing + captions; prints TOTAL; writes work/timing.txt
#  -> write story.js from work/timing.txt (one shot per phrase, beats land 0-3 frames before their word)
python3 tools/make_video.py videos/<slug> stills "0,30,75,120,..."   # mid-shot + key beats, ~20-25 frames
#  -> LOOK at videos/<slug>/stills/sheet_a.jpg, fix framing, repeat (tag b, c...: add a 4th arg)
python3 tools/make_video.py videos/<slug> render    # full render, resumable; run in the background
#  -> write audio.py cue table from work/timing.txt while it renders (light work only)
python3 tools/make_video.py videos/<slug> sound     # stems -> level lock -> -14 LUFS
python3 tools/make_video.py videos/<slug> final     # encode with captions + QA -> out/<slug>.mp4
```
- `all` runs prep, render, sound and final in one go. Use it only once `story.js` and `audio.py` are written.
- **Hindi:** also write `script_rom.txt`: one romanized word for every Hindi word in `script.txt` (the counts must match; a hyphenated Hindi word counts as two). Timing then comes from pauses plus syllable counts (±0.3 s). Check `work/timing.txt` against the audio waveform if a beat feels off.
- **Bad timing:** if automatic timing is wrong for a few words, write a corrected `words.json` in the video folder (`[[word, start, end], ...]`, same count as the script). `prep` uses it in place of the aligner.

## Rules that are never broken
1. **Voice:** never edit, cut, speed up or re-time the owner's voiceover. The picture is timed to it. The one exception is when the owner asks for the silent parts to be cut ("silent parts cut kar do"): run `python3 tools/trim_pauses.py voice_raw.wav voice.wav` first, which shortens pauses only and never touches the words, then time everything to the trimmed file.
2. **Audio levels** (the owner complained once that the background was too loud):
   - Music at −16 dB and SFX at −13 dB under the voice, with SFX peaks no more than 0.4× the voice peak (`tools/mix.py`).
   - Final mix at about −14 LUFS, true peak ≤ −1 dB.
   - Never mix by hand.
3. **Frame 0 is the hook image:** bright, moving, the most striking picture of the story. It also has the yellow top text hook for the first ~2.8 s.
4. **Loop:** the last shot returns to frame 0's camera and setup.
5. **Something always moves:** any 0.4 s with a still frame fails QA (`freezedetect`). Every hold gets camera creep, and characters idle and blink.
6. **True stories only:**
   - Verify dates, names, numbers and places with a web search before writing the script.
   - No legends presented as fact.
   - No real living people as jokes.
   - No brand logos or other creators' characters.
7. **Always look at a stills contact sheet before the full render, and at `work/qa_sheet.jpg` after `final`.** Fix anything blocked, cut off, mirrored, too dark or washed out.
8. **QA must be clean:** loudness near −14 LUFS and no frozen or black spans. If it fails, fix the cause (usually camera drift), re-render only those frames (`node engine/render.cjs videos/<slug>/frames "a-b"`), then run `final` again.

## Writing story.js well (short version, details in docs/ENGINE.md)
- **Shots:** 18-22 shots for 45-60 s, varying wide, two-shot, insert close-up of the key prop, reaction close-up and POV.
- **Reuse before you build:** the existing sets (launch pad, Saturn V pad, capsule, Mission Control, space and Earth, Skylab, Moon, outback town, office, radio studio, museum) and characters. New sets go in `engine/web/main.js` at new far-away coordinates. Keep old videos rendering: new world flags must default to off.
- **Readable story props carry the jokes:** a ticket reading "$400", screens reading "DATA ???" then "DATA OK", a calendar flipping years, a "PAID IN FULL" stamp. Text must read upright and unmirrored from the camera.
- **The 9:16 frame is narrow:** keep two characters within ±0.7 m of centre at 6 m, and stage people in depth.
- **Flashes:** keep `flashAt` ≤ 0.07. For lightning, brighten `envAt().flash` instead of the post flash.

## Engine changes
- `engine/web/main.js` holds every set. If you change shared code, re-render a few stills of `videos/skylab` and `videos/apollo12-lightning` to make sure they still work.
- `make_video.py` copies `videos/<slug>/story.js` into `engine/web/story.js` before rendering. Always edit the copy in `videos/<slug>/`, never the engine copy.
- `videos/sandwich-in-space` was made with an older engine version and shows small leftovers from newer sets. Use it only as a reference for the diner, hearing room and crumbs.

## Finishing a video
- Send `videos/<slug>/out/<slug>.mp4` to the owner.
- Commit the video folder: `story.js`, `audio.py`, `script.txt`, `video.json`, `words.json` if you curated one, and the voice as a small MP3 (`ffmpeg -i voice.wav -b:a 96k voice.mp3`, and set `"voice"` to it).
- `frames/`, `stills/`, `work/` and `out/` are gitignored. Never commit secrets or tokens.
- After the owner shares analytics, add the numbers to the benchmark table in `SKILL.md` §6.
