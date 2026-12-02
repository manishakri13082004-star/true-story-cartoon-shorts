# Burned-in captions + top text hook for one video. Run inside a video folder.
# Inputs: script.txt, work/words.json (from align_en.py or timing_hi.py), video.json:
#   "lang": "en" | "hi"
#   "hook": [{"text": "HIT BY LIGHTNING", "start": 0, "end": 2.75}, {"text": "TWICE!", "start": 1.58, "end": 2.75, "color": "white", "marginV": 240}]
#   "highlight": ["lightning", "twice", "1969", ...]          (yellow words, compared without punctuation, case-insensitive)
#   "display": [[["nineteen", "sixty-nine"], "1969"], [["s", "c", "e"], "SCE"]]   (spoken tokens -> shown text; trailing punctuation kept)
#   "max_chars": 17 (en) / 19 (hi)
# Output: work/captions.ass  (style Cap = bottom captions, style Hook = big yellow top text)
import json, re
cfg = json.load(open('video.json')); lang = cfg.get('lang', 'en')
W = json.load(open('work/words.json'))
raw = open('script.txt').read().replace('"', '').replace('“', '').replace('”', '')
if lang == 'hi': raw = re.sub(r'(?<=\S)-(?=\S)', ' ', raw)
toks = raw.split()
PUN = '.,…?!:;।'
def core(t): return t.strip(PUN + "'").lower()
def nwords(t):  # how many aligned words this script token covers
    if lang == 'hi': return 0 if not core(t) else 1
    return len(re.findall(r"[a-zA-Z']+", t))
display = [([core(x) for x in a], b) for a, b in cfg.get('display', [])]
disp = []; i = 0
while i < len(toks):
    hit = None
    for seq, shown in display:
        if [core(x) for x in toks[i:i + len(seq)]] == seq: hit = (seq, shown); break
    if hit:
        seq, shown = hit; last = toks[i + len(seq) - 1]; tail = last[len(last.rstrip(PUN)):]
        disp.append((shown + tail, sum(nwords(x) for x in toks[i:i + len(seq)]))); i += len(seq); continue
    t = toks[i]; n = nwords(t)
    if n == 0:
        if disp: disp[-1] = (disp[-1][0] + t, disp[-1][1])
        i += 1; continue
    disp.append((t, n)); i += 1
words = []; k = 0
for d, n in disp:
    ws = W[k:k + n]; k += n
    words.append({'t': d.replace('...', '…').replace('?…', '?'), 's': ws[0][1], 'e': ws[-1][2]})
assert k == len(W), f'script covers {k} words but words.json has {len(W)}: check script.txt matches the timing input'
HL = {h.strip(PUN).lower() for h in cfg.get('highlight', [])}
MAXC = cfg.get('max_chars', 19 if lang == 'hi' else 17)
chunks = []; cur = []
for tk in words:
    if cur:
        prev = cur[-1]; gap = tk['s'] - prev['e']; text = ' '.join(x['t'] for x in cur + [tk])
        tail = re.search(r'[' + PUN + r']$', tk['t']) and len(tk['t']) <= 7 and len(text) <= MAXC + 6
        if (len(text) > MAXC and not tail) or re.search(r'[' + PUN + r']$', prev['t']) or gap > 0.28: chunks.append(cur); cur = []
    cur.append(tk)
if cur: chunks.append(cur)
def ts(t): t = max(0, t); return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
YEL, WHT = r'{\c&H3BD8FF&}', r'{\c&HFFFFFF&}'
POP = r'{\fscx78\fscy78\t(0,90,\fscx106\fscy106)\t(90,150,\fscx100\fscy100)}'
lines = []
for i, c in enumerate(chunks):
    a = c[0]['s'] - 0.05; b = c[-1]['e'] + 0.3
    if i + 1 < len(chunks): b = min(b, chunks[i + 1][0]['s'] - 0.05)
    lines.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{POP}" + ' '.join(YEL + x['t'] + WHT if core(x['t']) in HL else x['t'] for x in c))
for h in cfg.get('hook', []):
    col = WHT if h.get('color') == 'white' else ''
    lines.insert(0, f"Dialogue: 1,{ts(h['start'])},{ts(h['end'])},Hook,,0,0,{h.get('marginV', 0)},,{col}" + r'{\fscx80\fscy80\t(0,120,\fscx104\fscy104)\t(120,200,\fscx100\fscy100)}' + h['text'])
font, size, bold = ('Poppins', 60, 1) if lang == 'hi' else ('Archivo Black', 56, 0)
hsize = 72 if lang == 'hi' else 74
hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font},{size},&H00FFFFFF,&H00FFFFFF,&H00141014,&H96000000,{bold},0,0,0,100,100,{0 if lang == 'hi' else 1},0,1,5.5,3,2,40,40,330,1
Style: Hook,{font},{hsize},&H003BD8FF,&H003BD8FF,&H00141014,&H96000000,{bold},0,0,0,100,100,{0 if lang == 'hi' else 1},0,1,6.5,3,8,30,30,150,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open('work/captions.ass', 'w').write(hdr + '\n'.join(lines) + '\n')
for c in chunks: print(f"{c[0]['s']:6.2f}  {' '.join(x['t'] for x in c)}")
