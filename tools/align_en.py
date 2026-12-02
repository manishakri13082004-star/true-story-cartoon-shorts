# English forced alignment with pocketsphinx. Run inside a video folder. Inputs: script.txt, work/voice16.wav, video.json ("oov": {word: ARPABET}).
# Output: work/words.json = [[word, start_s, end_s], ...]. Words not in the dictionary are printed as OOV: add them to video.json "oov".
import re, json, wave
from pocketsphinx import Decoder
txt = open('script.txt').read()
cfg = json.load(open('video.json')) if __import__('os').path.exists('video.json') else {}
words = [w.strip("'") for w in re.findall(r"[a-zA-Z']+", txt.lower())]
d = Decoder(samprate=16000, bestpath=False)
for w_, p_ in {'aux': 'AO K S', 'urion': 'Y UH R IY AH N', **cfg.get('oov', {})}.items():
    if d.lookup_word(w_) is None: d.add_word(w_, p_, True)
for w in words:
    if d.lookup_word(w) is None: print('OOV', w)
w = wave.open('work/voice16.wav'); data = w.readframes(w.getnframes())
d.set_align_text(' '.join(words))
d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
segs = [(re.sub(r"\(\d+\)", "", s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg()]
segs = [s for s in segs if s[0] not in ('<s>', '</s>', '<sil>')]
print(len(segs), len(words)); json.dump(segs, open('work/words.json', 'w'))
print(' | '.join(f"{s[1]:.2f} {s[0]}" for s in segs))
