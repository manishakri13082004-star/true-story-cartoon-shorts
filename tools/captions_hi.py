# Hindi captions (Poppins Bold, Devanagari). Per video: edit the number substitutions, HL keyword set and the top hook text.
import json, re
W = json.load(open('work/words.json'))
txt = open('script_hi.txt').read().replace('भारी-भरकम', 'भारी भरकम').split()
assert len(txt) == len(W)
disp = []; i = 0
while i < len(txt):
    t = txt[i]; core = t.strip('।,…:')
    if core == 'उन्नीस' and txt[i + 2].startswith('उनासी'): disp.append(('1979।', 3)); i += 3; continue
    if core == 'चार' and txt[i + 2].startswith('डॉलर'): disp.append(('$400।', 3)); i += 3; continue
    if core == 'सतहत्तर': disp.append(('77', 1)); i += 1; continue
    if core == 'तीस': disp.append(('30', 1)); i += 1; continue
    disp.append((t, 1)); i += 1
HL = {'नासा', 'कचरा', 'चालान', 'ऑस्ट्रेलिया', 'स्काईलैब', '1979', '77', 'गिरेगा', 'टूट', 'चमक', 'एस्पेरेंस', 'चोट', '$400', 'भरा', '30', 'रेडियो', 'जुर्माना', 'म्यूज़ियम', 'पेड', 'इन', 'फुल'}
toks = []; k = 0
for d, n in disp:
    ws = W[k:k + n]; k += n; toks.append({'t': d.replace('…', '…'), 's': ws[0][1], 'e': ws[-1][2]})
chunks = []; cur = []
for tk in toks:
    if cur:
        prev = cur[-1]; gap = tk['s'] - prev['e']; text = ' '.join(x['t'] for x in cur + [tk])
        tail = re.search(r'[।,…:?!]$', tk['t']) and len(tk['t']) <= 7 and len(text) <= 25
        if (len(text) > 19 and not tail) or re.search(r'[।,…:?!]$', prev['t']) or gap > 0.25: chunks.append(cur); cur = []
    cur.append(tk)
chunks.append(cur)
def ts(t): t = max(0, t); return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
lines = []
for i, c in enumerate(chunks):
    a = c[0]['s'] - 0.05; b = c[-1]['e'] + 0.3
    if i + 1 < len(chunks): b = min(b, chunks[i + 1][0]['s'] - 0.05)
    ws = []
    for x in c:
        core = x['t'].strip('।,…:')
        ws.append(r'{\c&H3BD8FF&}' + x['t'] + r'{\c&HFFFFFF&}' if core in HL else x['t'])
    lines.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fscx78\\fscy78\\t(0,90,\\fscx106\\fscy106)\\t(90,150,\\fscx100\\fscy100)}}{' '.join(ws)}")
hook = ['Dialogue: 1,0:00:00.00,0:00:02.95,Hook,,0,0,0,,{\\fscx80\\fscy80\\t(0,120,\\fscx104\\fscy104)\\t(120,200,\\fscx100\\fscy100)}नासा पर {\\c&HFFFFFF&}$400{\\c&H3BD8FF&} का चालान!']
hdr = """[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Poppins,60,&H00FFFFFF,&H00FFFFFF,&H00141014,&H96000000,1,0,0,0,100,100,0,0,1,5.5,3,2,40,40,330,1
Style: Hook,Poppins,72,&H003BD8FF,&H003BD8FF,&H00141014,&H96000000,1,0,0,0,100,100,0,0,1,6.5,3,8,30,30,150,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open('work/captions.ass', 'w').write(hdr + '\n'.join(hook + lines) + '\n')
for c in chunks: print(f"{c[0]['s']:6.2f} {' '.join(x['t'] for x in c)}")
