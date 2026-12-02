# Starter for a new video

Copy this folder: `cp -r videos/_template videos/<new-name>`. Then:

1. **`script.txt`**: the exact words of the voiceover. Write numbers as words, the way they are spoken.
   - For Hindi, also add `script_rom.txt`: one romanized word for every Hindi word, so the counts match (see `videos/skylab`).
2. **The voiceover** (WAV/MP3 from Google AI Studio): put it in this folder and set `"voice"` in `video.json`.
3. **`video.json`**:

   | Key | What it does |
   |---|---|
   | `lang` | `en` or `hi`. |
   | `oov` | English words the aligner doesn't know, as ARPAbet phones (`"aux": "AO K S"`). |
   | `hook` | The top text hook. One or two lines with start/end seconds. A second line can pop on the twist word, with `color` and `marginV`. Use `[]` for none. |
   | `highlight` | Words shown in yellow (lower case for English, exact Devanagari for Hindi). |
   | `display` | Spoken tokens shown as digits or symbols: `[["four","hundred","dollars"], "$400"]`. |
   | `max_chars` | Caption chunk size: 17 for English, 19 for Hindi. |

4. Run `python3 tools/make_video.py videos/<new-name> prep`. It prints `TOTAL` and writes `work/timing.txt` (word number, frame, seconds, word).
5. **`story.js`**: set `TOTAL`, then write the shots from the frame numbers in `timing.txt`. This starter renders as-is.
6. **`audio.py`**: set `TWIST` and the cue table from `W(i)` / `find('word')` / `F(frame)`.
7. Run `stills`, look at the sheet, fix, then run `render`, `sound` and `final` (see `AGENTS.md`).

The `"oov"` and `"display"` values above are examples. Delete what you don't need.
