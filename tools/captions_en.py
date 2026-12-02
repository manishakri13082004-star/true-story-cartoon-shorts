# English captions (Archivo Black). Per video: edit the number/acronym substitutions, HL keyword set and the top hook lines.
import json, re
W = json.load(open('work/words.json'))  # [word, start, end]
txt = open('script_en.txt').read().replace('"', '').split()
disp = []; i = 0
while i < len(txt):
    t = txt[i]
    low = t.lower().strip('".,…?!:')
    if low == 'nineteen' and i + 1 < len(txt) and txt[i + 1].lower().startswith('sixty-nine'): disp.append(('1969.', 3)); i += 2; continue
    if low == 'thirty-six': disp.append(('36', 2)); i += 1; continue
    if low == 'sixteen': disp.append(('16', 1)); i += 1; continue
    if low == 'twelve' or low == 'twelve.': disp.append((t.lower().replace('twelve', '12'), 1)); i += 1; continue
    if low == 's' and i + 2 < len(txt) and txt[i + 1].startswith('C') and txt[i + 2].startswith('E'): disp.append(('SCE', 3)); i += 3; continue
    if low == 'aux': disp.append(('AUX!', 1)); i += 1; continue
    if not re.search(r'[A-Za-z0-9]', t):
        if disp: disp[-1] = (disp[-1][0] + t, disp[-1][1])
        i += 1; continue
    disp.append((t, 1)); i += 1
HL = {'lightning', 'twice', '1969', 'rain', 'president', '36', 'bolt', 'warning', 'crazy', '16', 'again', 'garbage', 'abort', 'calm', 'practice', 'sce', 'aux', 'nobody', 'repeat', 'switch', 'flip', 'life', 'moon', 'legend'}
toks = []; k = 0
for d, n in disp:
    ws = W[k:k + n]; k += n
    toks.append({'t': d.replace('?...', '?').replace('...', '…'), 's': ws[0][1], 'e': ws[-1][2]})
assert k == len(W), (k, len(W))
chunks = []; cur = []
for j, tk in enumerate(toks):
    if cur:
        prev = cur[-1]; gap = tk['s'] - prev['e']; text = ' '.join(x['t'] for x in cur + [tk])
        if len(text) > 17 or re.search(r'[.,?!…:]$', prev['t']) or gap > 0.3: chunks.append(cur); cur = []
    cur.append(tk)
chunks.append(cur)
def ts(t): t = max(0, t); return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
lines = []
for i, c in enumerate(chunks):
    a = c[0]['s'] - 0.04; b = c[-1]['e'] + 0.3
    if i + 1 < len(chunks): b = min(b, chunks[i + 1][0]['s'] - 0.04)
    words = []
    for x in c:
        core = re.sub(r'[^\w]', '', x['t']).lower()
        hl = core in HL
        w = x['t']
        words.append(r'{\c&H3BD8FF&}' + w + r'{\c&HFFFFFF&}' if hl else w)
    lines.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fscx78\\fscy78\\t(0,90,\\fscx106\\fscy106)\\t(90,150,\\fscx100\\fscy100)}}{' '.join(words)}")
hdr = """[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Archivo Black,56,&H00FFFFFF,&H00FFFFFF,&H00141014,&H96000000,0,0,0,0,100,100,1,0,1,5.5,3,2,40,40,330,1
Style: Hook,Archivo Black,74,&H003BD8FF,&H003BD8FF,&H00141014,&H96000000,0,0,0,0,100,100,1,0,1,6.5,3,8,30,30,150,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
hook = [r'Dialogue: 1,0:00:00.00,0:00:02.75,Hook,,0,0,0,,{\fscx80\fscy80\t(0,120,\fscx104\fscy104)\t(120,200,\fscx100\fscy100)}HIT BY LIGHTNING', r'Dialogue: 1,0:00:01.58,0:00:02.75,Hook,,0,0,240,,{\c&HFFFFFF&\fscx70\fscy70\t(0,110,\fscx118\fscy118)\t(110,190,\fscx108\fscy108)}TWICE!']
open('work/captions.ass', 'w').write(hdr + '\n'.join(hook + lines) + '\n')
for c in chunks: print(f"{c[0]['s']:6.2f} {' '.join(x['t'] for x in c)}")
