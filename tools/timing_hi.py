# Hindi timing without ASR: speech segments from silencedetect + DP that maps words (romanized in script_rom.txt) to segments by syllables.
# Run inside a video folder. Inputs: script.txt (Devanagari, punctuation kept; hyphenated words count as two), script_rom.txt (one romanized token per Hindi word), work/voice16.wav (16 kHz mono).
# Output: work/words.json = [[word, start_s, end_s], ...]
import re, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, find_peaks
hi_txt = re.sub(r'(?<=\S)-(?=\S)', ' ', open('script.txt').read())
ro = open('script_rom.txt').read().split(); toks = hi_txt.split(); assert len(toks) == len(ro)
def syl(w): return max(1, len(re.findall(r"aa|ai|au|ee|oo|[aeiou]", w)))
S = np.array([syl(w) for w in ro], float)
punct = [('।' if t.endswith('।') else '…' if t.endswith('…') else ',' if t.endswith(',') else ':' if t.endswith(':') else '') for t in toks]
import subprocess
_out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', 'work/voice16.wav', '-af', 'silencedetect=noise=-42dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
_st = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", _out)]; _en = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", _out)]
_dur = sf.info('work/voice16.wav').duration; _sil = []
for a, b in sorted(zip(_st, _en)):
    if _sil and a <= _sil[-1][1] + 0.02: _sil[-1] = (_sil[-1][0], max(b, _sil[-1][1]))
    else: _sil.append((a, b))
segs = []; _t = 0.0
for a, b in _sil:
    if a > _t + 0.05: segs.append((round(_t, 3), round(a, 3)))
    _t = b
if _dur > _t + 0.05: segs.append((round(_t, 3), round(_dur, 3)))
x, sr = sf.read('work/voice16.wav'); y = sosfilt(butter(4, [300, 2500], btype='band', fs=sr, output='sos'), x)
hop = 160; e = np.array([np.sqrt(np.mean(y[i*hop:(i+1)*hop]**2)) + 1e-9 for i in range(len(y)//hop)]); db = np.convolve(20*np.log10(e), np.hanning(7)/np.hanning(7).sum(), mode='same')
pk, _ = find_peaks(db, distance=9, prominence=3.0, height=db.max() - 32)
nuc = np.array([((pk/100 >= a) & (pk/100 < b)).sum() for a, b in segs], float); dur = np.array([b - a for a, b in segs])
rate = S.sum() / dur.sum(); nf = S.sum() / nuc.sum()
est = 0.5 * dur * rate + 0.5 * nuc * nf
END = {'।': 0.0, '…': 0.0, ',': 0.4, ':': 0.4, '': 2.5}
MISS = {'।': 4.0, '…': 2.5, ',': 0.7, ':': 1.0, '': 0.0}
K, W = len(segs), len(ro); cs = np.concatenate([[0], np.cumsum(S)])
INF = 1e18; D = np.full((K + 1, W + 1), INF); BK = {}; D[0, 0] = 0
for k in range(K):
    for w in range(W):
        if D[k, w] >= INF: continue
        for w2 in range(w + 1, W + 1):
            st = cs[w2] - cs[w]
            if st > est[k] * 2.2 + 4: break
            fit = ((st - est[k]) / (1.5 + 0.15 * est[k])) ** 2
            r_ = st / dur[k]; fit += 12 * max(0, r_ - 10.5) + 6 * max(0, 3.2 - r_)
            inner = sum(MISS[punct[i]] for i in range(w, w2 - 1))
            endp = END[punct[w2 - 1]] if w2 < W else 0.0
            c = D[k, w] + fit + inner + endp
            if c < D[k + 1, w2]: D[k + 1, w2] = c; BK[(k + 1, w2)] = w
k, w = K, W; cuts = []
while k > 0: w0 = BK[(k, w)]; cuts.append((k - 1, w0, w)); k, w = k - 1, w0
cuts.reverse()
# Optional manual fix: if keyword spotting (pocketsphinx kws on English loanwords like NASA/dollar) shows a phrase landed in
# the wrong segment, override the word ranges here, e.g. d = {k: [a, b] for k, a, b in cuts}; d[14] = [...]; cuts = [...]
words = []
print('cost', round(D[K, W], 2), 'rate', round(rate, 2))
for k, a, b in cuts:
    t0, t1 = segs[k]; tot = cs[b] - cs[a]
    for i in range(a, b):
        s0 = t0 + (t1 - t0) * (cs[i] - cs[a]) / tot; s1 = t0 + (t1 - t0) * (cs[i + 1] - cs[a]) / tot
        words.append([toks[i].strip('।,…:'), round(s0, 3), round(s1, 3)])
    print(chr(65 + k), f"{t0:5.2f}-{t1:5.2f} est {est[k]:4.1f} got {tot:4.0f}", ' '.join(toks[a:b]))
json.dump(words, open('work/words.json', 'w'), ensure_ascii=False)
