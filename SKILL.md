---
name: true-story-cartoon-shorts
description: Make this channel's vertical 3D cartoon Shorts of weird true (mostly NASA/space) stories: hook script, AI Studio voiceover, finished video, title/description, analytics. Use instead of cartoon-audio-short.
---

# True-story 3D cartoon Shorts (channel playbook)

## 1. The channel (know this before anything)
- YouTube Shorts channel: vertical (9:16) 3D cartoon videos that tell one weird but TRUE story, mostly NASA / space history.
- Videos made so far:
  - **Sandwich in Space:** an astronaut smuggled a sandwich onto Gemini 3.
  - **Constellation Urion:** frozen urine dumps looked like stars.
  - **Apollo 12 Lightning Twice:** "Try SCE to AUX".
  - **NASA's $400 littering fine:** Skylab fell on Esperance (Hindi).
  - **Mars Climate Orbiter:** NASA lost a $125 million probe to a pounds-vs-metric mix-up (English).
  - **The Crooked Pillar:** the owner's own moral story, used word for word at their request (fiction, so the title/description never call it a true story). Long pauses in the voice were trimmed on request (66 s -> 54 s).
  - **The Pink Jail Cell (Baker-Miller pink, 1979):** a jail painted a cell bubblegum pink to calm angry prisoners. Fact-checked from another creator's outline: the Barbie joke, the repaint, the 2-second arm-wrestle and the bench-ripping prisoner were not in the records and were dropped. True twists kept: San Jose found the calm lasted ~15 min and turned to anger after 20 min (TIME, 1981), and a 2015 controlled Swiss study found no difference. Made as a **one-take video (no hard cuts)** at the owner's request; pauses trimmed (55 s -> 46.7 s).
  - **Hwacha (Korea, 1593):** a wooden cart that fired 100 rocket arrows at once, Battle of Haengju (English). Fact-checked from a viral script: the "82 holes / one soldier / human umbrella" parts were not historical and were dropped.
- **The channel is USA-based: the audience is mainly in the US.** Write scripts, voiceovers and metadata in English by default, in plain American English (miles/feet alongside km where it helps). Hindi only when the owner asks for it.
- The owner writes in Hinglish (Roman Hindi). Reply in short, simple Hinglish. Put anything the owner will paste somewhere (scripts, AI Studio instructions, title, description, tags) in separate code blocks, so each has a copy button.
- The owner records the voiceover in **Google AI Studio** (text-to-speech) and uploads a WAV. You cannot hear audio, so all timing comes from the script text plus the audio file (see 4.2).
- Characters: by default, flat bean-head cartoon cards drawn in code.
  - The owner has said they want anime-style characters and may generate the character images themselves from prompts you give.
  - If they send character images, use them as the character cards: a front view, full body, and a transparent PNG for each pose.
  - Ask for exactly the poses the shot plan needs.
- If you need the channel name or handle (for an end card or description), ask. Never invent it.

## 2. What the owner usually asks, in this order
1. **Script** ("next script do", "hook ke sath script do"). See section 3.
2. **Language switch** ("Hindi me likho" / "English me likho"). Rewrite as natural spoken language, not a word-for-word translation. Keep the hook, the facts and the loop ending.
3. **Voiceover upload** (a WAV). Build the full video without stopping. See section 4.
4. **"Tital aur discripson do".** See section 5. If they then say "copy paste ker sku" or name a language, give clean code blocks in that language.
5. **Analytics screenshots** (YouTube Studio, often sent with no text). Read them out and give advice. See section 6.
6. **Fixes after delivery**, e.g. "background sound bhut jyada hai". Change only what was asked:
   - Sound only: remux with `-c:v copy`.
   - A few shots: re-render just those frames, then re-encode.

## 3. Script (the hook formula that works)
What the channel's own numbers taught us:
- **Constellation Urion: 49% stayed, views stopped at about 60.**
  - The first words were filler ("There was a…").
  - The twist came only at 3.8 s.
  - Frame 0 was dark, and there was no text hook.
- **Apollo 12: 72% stayed and views kept climbing (836 in 8 h).**
  - The twist was in the first line.
  - Frame 0 showed the most dramatic picture.
  - A big text hook sat at the top.
  - It had a loop ending.

Rules:
- **Line 1 is the most absurd fact, stated plainly, in 10 words or fewer, with no setup.** Examples: "Lightning hit this rocket. Twice. With three astronauts inside." / "NASA once got a ticket… for littering."
- Structure:
  1. Hook line.
  2. When and where: one concrete detail (date, place, who was watching).
  3. Escalation in 2-4 beats.
  4. The turn: one calm person or a weird fix.
  5. Payoff.
  6. A **loop line** that runs back into line 1 ("All because…", "Because yes…").
- **Length:** AI Studio reads slowly, at about 2.6 words/s including pauses. That means 110-120 words for about 45 s; 153 words came out at 58 s. Aim for 35-45 s.
- Short spoken sentences. Write numbers as words ("nineteen sixty-nine"). Never describe what the viewer already sees.
- **Hindi scripts:**
  - Use Devanagari and simple spoken Hindi.
  - Write English names in Devanagari (नासा, not NASA) so the voice doesn't spell out letters.
  - Write numbers as Hindi words (उन्नीस सौ उनासी).
- **Facts:**
  - Web-search and verify every key fact before writing.
  - Give the owner 2-3 checked facts, with sources, under the script.
  - Never present a legend as true; if one is used, say "legend says".
- **People:**
  - No real living person as a named character. Dead historical figures are fine.
  - Describe a living person by role ("a young engineer", "a radio host").
  - Never draw a real person's likeness, and no logos.

**Reply format for a script:**
1. One line on why the hook works.
2. The script in a code block, with the word count and an estimated length.
3. AI Studio style instructions in a code block (template below), plus a suggested voice: Fenrir (excited), Puck (upbeat) or Kore.
4. A 2-3 line video plan: what frame 0 shows, the top text hook, and the loop.
5. "Voiceover upload kar dijiye, main poora video bana dunga."

**AI Studio style instruction template** (adapt the quoted lines to the script):
```
Read this like a gripping YouTube Shorts storyteller. Speak a little faster than normal and keep pauses short. Start the very first line immediately, punchy and surprised, with no slow intro. Short dramatic pause after "<beat>". Build tension on "<climax line>". Say "<joke line>" flatly, deadpan. Spell acronyms letter by letter: "S-C-E". Pronounce "<name>" as "<phonetic>". End softly and mysteriously on "<loop line>".
```

## 4. Building the video (after the voiceover arrives)

### 4.1 Output spec
- **Picture:** 1080x1920 at 25 fps, exactly as long as the voice.
- **How to make it:** render frames at 720x1280, then upscale with lanczos in the encode.
- **Encode:** H.264 CRF 18, `-pix_fmt yuv420p`, AAC 192k, `-movflags +faststart`.
- **Voice:** never edit, cut or re-time it.
- **Visual beats:** each one lands 0-3 frames before its word.
- **Engine:** use the GitHub repo `true-story-cartoon-shorts` (engine, tools and every finished video). See "Using the repo" below.

### Using the repo (fastest way to an identical video)
The repo has this whole pipeline as code. `AGENTS.md` has the exact commands, and `docs/ENGINE.md` has the `story.js` API, the world map of sets, characters, poses, props and world flags.
1. **New folder:** `cp -r videos/_template videos/<slug>`.
2. **Inputs:**
   - Put the voiceover in the folder and set `"voice"` in `video.json`.
   - Put the exact spoken text in `script.txt`. Hindi also needs `script_rom.txt`.
   - Fill in `video.json`: `lang`, `hook`, `highlight`, `display`, and `oov` for English.
3. **Prep:** `python3 tools/make_video.py videos/<slug> prep`. It aligns the words, builds the captions, and prints `TOTAL` plus a word/frame table in `work/timing.txt`.
4. **Story:** write `story.js`, using the closest finished video as the model. Reuse its sets and characters.
5. **Look:** run `stills "<frames>"`, look at the sheet, fix, repeat.
6. **Render:** run `render` in the background. While it runs, write `audio.py` (the cue table from `work/timing.txt`).
7. **Finish:** run `sound` (level lock and −14 LUFS), then `final` (encode with captions, plus QA and a QA sheet).

### 4.2 Timing
**English:** use pocketsphinx forced alignment against the script.
- Call `Decoder(bestpath=False)` then `set_align_text(...)` and read `seg()` with `start_frame`/`end_frame` (at 100 frames/s).
- Add out-of-dictionary words with `add_word(word, 'ARPABET PHONES', True)` and strip the "(2)" variants.
- Write numbers as words in the alignment text so they match the speech.

**Hindi:** pocketsphinx cannot align Hindi, so time it from pauses:
1. Detect speech segments with ffmpeg `silencedetect=noise=-42dB:d=0.12`.
2. Romanize each word (`naasaa ko ek baar…`) and count syllables (vowel groups).
3. Assign words to segments with a dynamic program:
   - Fit each segment's syllables to an estimate: half from duration × the global syllable rate (about 7.3/s), half from syllable peaks in a 300-2500 Hz energy envelope.
   - Keep each segment between 3.2 and 10.5 syllables/s.
   - A pause at "।" or "…" costs 0. A pause in the middle of a phrase costs 2.5. Punctuation with no pause costs "।" 4, "…" 2.5, "," 0.7.
4. Optional check: pocketsphinx keyword spotting of English loanwords (NASA, dollar, California, station) gives anchor times.
5. Spread the words inside each segment by syllables. Tell the owner the timing is accurate to the phrase, ±0.3 s.

### 4.3 Shot plan (write it before coding)
- **Shots:** one per phrase, about 2-4 s each. That is 18-22 shots for a 45-60 s video.
- **Frame 0 is the hook image:** the single most striking picture of the story (bolt hitting the rocket; officer handing NASA a $400 ticket). It must be bright and moving, never a dark or empty frame.
- **Top text hook** (ASS style "Hook", Alignment 8):
  - Big, yellow, from 0 s to about 2.8 s.
  - It can be two lines, with the second popping on the twist word: "HIT BY LIGHTNING" then "TWICE!".
  - Hindi example: "नासा पर $400 का चालान!".
- **Loop:** the last shot recreates frame 0's camera and setup, so the jump from the end back to the start is seamless.
- **Variety:** mix wide establishing shots, two-shots, insert close-ups of key props (tickets, switches, gauges, screens with readable text), reaction close-ups, and POVs (telescope or window).
- **Readable story props on screen:** a ticket reading "$400", screens reading "DATA ???" then "DATA OK", a "PAID IN FULL" stamp, a calendar flipping years, a big cheque.
- **Running gags:** question marks over confused people, cobwebs for "never paid", a dizzy face, a sad trombone, a whistling walk-away.
- **Something always moves.** Any 0.4 s with a still frame fails QA, even in POV shots, so add drift or camera creep. Characters always idle-bob and blink.

### 4.4 Engine and look
The engine is three.js (ES modules), rendered headless by Playwright Chromium.
- **Chromium flags:** `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
- **Serving:** the page comes from `python3 -m http.server`, and three.js must be reachable at the server root.
- **Frame capture:** `window.renderFrame(f)`, then `canvas.toDataURL('image/jpeg', 0.93)`, saved as `frames/fNNNN.jpg`.
- **Speed:** about 0.5-1 s per frame. Render with `RESUME`-able batches in the background, and don't run heavy Python at the same time.

The look:
- **Materials:** MeshToonMaterial with a 3-step gradient.
- **Ink outlines:** inverted-hull meshes.
- **Textures:** canvas-painted.
- **Characters:** flat cards (they turn on yaw only, with an alpha-tested shadow).
  - To show someone "watching" something, use the card's back view.
- **Post:** half-float MSAA render target, then a 48-tap depth-aware DOF, motion blur, saturation 1.12 and a vignette.

`story.js` is made of pure functions of the frame: `camAt, envAt, worldAt, actorsAt, propsAt, fxAt, dofAt, mbAt, flashAt, tintAt, satAt`.

Traps found on this channel (check for them on the stills sheet):
- **Narrow frame:** at 6 m the visible half-width is only about 1.4 m. Keep two characters within ±0.7 m of centre.
- **Blocked faces:** a camera behind consoles or screens sees only the backs of the screens. Move it up or around.
- **Sideways shots:** cards always face the camera, so a sideways "looking at" shot needs a back view or a cheat.
- **Flashes:** post-flash is applied in linear light, so even 0.07 turns black skies grey. Prefer flashing the sky and hemisphere light, and keep post-flash at 0.07 or less.
- **Sprites:**
  - Additive glow sprites (sun, re-entry, fire) wash out the frame if they are large.
  - Billboard clouds the same colour as the sky are invisible. Give them light tops and darker bottoms.
- **Text:** text on props must read upright and unmirrored from the actual camera.
- **Props attached to hands:**
  - Size them for the shot (a ticket at about 0.6 × 0.9 m reads in a medium shot).
  - Re-aim the close-up camera after scaling.

**One-take videos (no hard cuts), when the owner asks "hard cut mat rakhna":** build every beat inside one connected set (a corridor, a street) and move the camera between beats. See `videos/pink-cell/story.js`: the `CAM` key list (frame, position, look point, fov), turned into yaw/pitch with the yaw unwrapped so turns go the short way. Keys marked `'via'` are passed through without stopping (Catmull-Rom); other keys ease in and out. Use whip pans with motion blur (`mbAt`) for big turns, and fast dollies for time jumps ("decades later"). Places and dates go on signs and floating labels instead of cuts. Check the stills between keys too: the camera must never pass through a wall or a character.

Always render a stills contact sheet of about 25 frames (mid-shot plus key beats) and fix what you see before the full render. Show it to the owner only if a choice is needed.

### 4.5 Sound
- **Generate everything in code.**
  - Music and SFX are synthesized with numpy: Karplus-Strong plucks, kicks, ticks, bells, whooshes, thunder, rain, alarms, glitches, clicks, coins, a cash register, a sad trombone, crickets, a didgeridoo, and so on.
  - Build a cue table from the word frames. Music changes with the story beats and stops or stings on the twist.
- **Levels (the owner complained the background was too loud, so these are fixed):**
  - Music at −16 dB and SFX at −13 dB, both relative to the voice's gated RMS.
  - SFX peaks no more than 0.4× the voice peak.
  - Then one linear gain plus a limiter, to about −14 LUFS with true peak −1 dBTP or lower.
  - No ducking or compression beyond that.

### 4.6 Captions (burned in with ffmpeg `ass`)
Shared rules:
- **Layout:** PlayRes 720x1280, white text with a dark outline of 5.5, MarginV 330.
- **Highlight:** 3-6 keywords per sentence in yellow `{\c&H3BD8FF&}`.
- **Animation:** each chunk pops in with a scale `\t()` animation.
- **Numbers:** shown as digits (1969, $400, 77, 30).

English:
- **Font:** Archivo Black at 56.
- **Chunks:** 17 characters or fewer, broken at punctuation or pauses of 0.3 s or more.

Hindi:
- **Font:** Poppins Bold at 60, which has Devanagari. Set `fontsdir` to the folder with the Poppins files.
- **Chunks:** 19 characters or fewer.
- **No orphans:** don't leave a single short word ("दिया।") alone on a line.

### 4.7 QA and delivery
- **Checks to run:**
  - `ebur128` for loudness and peak.
  - `freezedetect=n=0.002:d=0.4` and `blackdetect`.
  - A contact sheet of about 25 frames grabbed from the final MP4.
- **Fixing:** re-render only the affected frame range, then re-encode.
- **Delivering:** send the MP4 with a short Hinglish summary:
  - what the hook is (frame 0, text, loop);
  - 4-6 bullets on what the shots show;
  - the sound and levels;
  - one line about anything the owner should know (for example, the voiceover ran long).
- Then offer the title and description.

## 5. Title, description and tags
Give three code blocks, Title, Description and Tags, ready to paste.
- **Language:** English by default; Hindi only if asked. A Hindi video can still get English metadata: add #Hindi and "hindi facts".
- **Title:** the hook in 70 characters or fewer, plus one emoji, with the topic or keyword in brackets. Examples: "Lightning Hit This Rocket… Twice ⚡ (Apollo 12)", "NASA Got a $400 Fine for Littering! 😂 (Skylab True Story)".
- **Description:**
  - The hook line, then the story retold in 4-6 short paragraphs with the real dates and places.
  - Then a subscribe line ("Subscribe for more crazy true space stories!").
  - Then 6-8 hashtags, starting with #Shorts.
- **Tags:** 12-16 comma-separated, mixing the specific ("sce to aux") with the broad ("space facts").
- Suggest a series in the title ("NASA's Craziest Moments #3") to turn viewers into subscribers.

## 6. Reading analytics screenshots
- **Stayed to watch** (Engagement tab):
  - Under 55% means the hook failed.
  - 65% or more is good.
  - 70% or more is what let Apollo 12 keep growing.
- **Views curve:** if it goes flat after the first hour, the Shorts feed stopped testing the video (a weak hook). A line still rising means it is still being pushed.
- **Average view duration ÷ length:** about 60-75% is healthy. An early average longer than the video means people are looping it.
- **Ignore:** traffic from tiny search terms (a handful of views).
- **Data timing:** retention graphs appear after 1-2 days, so ask for them to find the exact drop-off second.
- **Channel benchmarks:**

| Video | Stayed | Avg view / length | Views |
|---|---|---|---|
| Sandwich in Space | 65% | 0:39 / 1:05 | — |
| Constellation Urion | 49% | 0:29 / 0:48 | stalled at ~60 |
| Apollo 12 Lightning | 72.4% | 0:43 / 0:59 | 836 in 8 h, +1 sub |
| NASA $400 Fine (Skylab, Hindi) | 58.2% | 0:46 / 0:48 | 895 in 11 h, 0 subs, "nasa stories" search |
| The Crooked Pillar (moral story) | 64.5% | 0:47 / 0:54 (85.5%) | 1,415 in 23 h, 46 likes, 0 comments, 0 shares, +2 subs |

- **Lesson from the Crooked Pillar (channel best so far):** a conflict in the first line ("tear it down right now!") plus the "mocked, then proven right by physics" shape held 85% of the video. It got 0 comments and 0 shares, so pin a yes/no question comment on every upload (e.g. "Would YOU have torn it down? YES or NO"). Don't add a spoken question at the end: it breaks the loop line.
- **Lesson from Skylab:** viewers who stayed watched about 96% of it, so the story held; the loss is in the first second. That video's frame 0 was a calm handover with no action. Open on motion or impact instead (fireball, crash, bolt).
- **Advice to give:**
  - Keep the hook formula and the loop.
  - Aim for 35-45 s.
  - Make the frame-0 visual the strongest image.
  - Run a numbered series and a pinned "part 2 coming" comment for subscribers.
  - Don't delete or re-upload a weak Short.
