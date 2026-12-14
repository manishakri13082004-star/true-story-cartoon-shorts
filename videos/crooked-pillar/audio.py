# Stems for "The Crooked Pillar" (the owner's moral story, English): work/music.wav + work/sfx.wav, 48 kHz mono, exactly as long as the voice.
# Run from the video folder (make_video.py sound does this). Needs work/voice48.wav and work/words.json from "prep".
import json, numpy as np, soundfile as sf
from scipy.signal import lfilter
SR = 48000; FPS = 25
N = sf.info('work/voice48.wav').frames            # stems match the voice length exactly
WORDS = json.load(open('work/words.json'))         # [[word, start_s, end_s], ...] same order as work/timing.txt
def W(i): return WORDS[i][1]                       # start time (s) of word number i (see work/timing.txt)
def find(text, n=0):                               # start time of the n-th occurrence of a word
    hits = [a for w, a, b in WORDS if w.lower().strip('.,!?।…"\'') == text.lower()]
    return hits[n]
rng = np.random.default_rng(23)
F = lambda fr: fr / FPS
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr) ** 2; return e
def place(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[: j - i] * g
def lp(x, a): return lfilter([a], [1, a - 1], x)
def hp(x, a): return x - lp(x, a)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def ks(freq, d, damp=0.996, bright=0.6):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * bright; out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, 0.001, 0.04)
def bell(freq, d=1.4): t = t_(d); return (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 3)) * np.exp(-t * 2.6)
def kick(): t = t_(0.25); f = 48 + 100 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
def tick(): t = t_(0.05); return hp(noise(0.05), 0.5) * np.exp(-t * 90) * 0.5
def whoosh(d=0.35, up=True):
    n = noise(d); e = np.sin(np.pi * np.arange(len(n)) / len(n)) ** 2; a0, a1 = (0.02, 0.25) if up else (0.25, 0.02)
    a = a0 + (a1 - a0) * np.arange(len(n)) / len(n); out = np.zeros_like(n); s = 0.0
    for i in range(len(n)): s += a[i] * (n[i] - s); out[i] = s
    return out * e * 2.2
def thunk(f0=110, d=0.3): t = t_(d); f = f0 + 80 * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + lp(noise(d), 0.15) * np.exp(-t * 30) * 0.8
def ting(f=2093, d=1.2): t = t_(d); return sum(np.sin(2 * np.pi * f * m * t) * a for m, a in [(1, 0.5), (1.5, 0.3), (2, 0.2)]) * np.exp(-t * 4)
def crackle(d=0.5, n=26):
    out = np.zeros(int(d * SR))
    for i in range(n): place(out, hp(noise(0.012), 0.6) * np.exp(-np.arange(int(0.012 * SR)) / SR * 200), rng.uniform(0, d - 0.015), rng.uniform(0.4, 1.0))
    return out
def hiss(d, a=0.35): n = hp(noise(d), a); return n * env(len(n), 0.03, 0.25) * 0.5
def blip(f): t = t_(0.07); fr = f * (1 + 2.5 * t / 0.07); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def hit(): t = t_(2.0); return (np.sin(2 * np.pi * 45 * t) + lp(noise(2.0), 0.02) * 0.8) * np.exp(-t * 2.2)
def pop(): t = t_(0.15); f = 300 + 900 * t / 0.15; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)
def tone(f, d): t = t_(d); return np.sin(2 * np.pi * f * t) * env(len(t), 0.004, 0.01)
def flush(d=1.1):  # cartoon swirl: filtered noise sweeping down with a gurgle
    n = noise(d); t = np.arange(len(n)) / SR; a = 0.25 * np.exp(-t * 2.2) + 0.01
    out = np.zeros_like(n); s = 0.0
    for i in range(len(n)): s += a[i] * (n[i] - s); out[i] = s
    return out * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)) * env(len(n), 0.03, 0.4) * 2.6
def sparkles(d, rate=7, lo=1800, hi=4200):
    out = np.zeros(int(d * SR)); k = int(d * rate)
    for i in range(k): place(out, ting(rng.uniform(lo, hi), 0.6), rng.uniform(0, max(0.01, d - 0.3)), rng.uniform(0.15, 0.4))
    return out

def thunder(d=3.0, crack=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    cr = hp(noise(0.25), 0.35) * np.exp(-np.arange(int(0.25 * SR)) / SR * 18) * crack
    rum = lp(lp(noise(d), 0.01), 0.02) * 9 * (np.exp(-t * 1.3) * (1 - np.exp(-t * 12))) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t))
    out = rum.copy(); out[:len(cr)] += cr; return out
def rainbed(d): n = hp(noise(d), 0.2) * 0.35 + lp(noise(d), 0.05) * 0.5; return n * env(len(n), 0.4, 0.4)
def roar(d): t = t_(d); return lp(noise(d), 0.03) * 5 * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t)) * env(len(t), 0.6, 0.5)
def beep(f0, d): t = t_(d); return np.sign(np.sin(2 * np.pi * f0 * t)) * 0.35 * env(len(t), 0.003, 0.01)
def heartbeat(): return thunk(55, 0.18) * 0.9
def applause(d):
    out = np.zeros(int(d * SR))
    for i in range(int(d * 90)): place(out, hp(noise(0.03), 0.4) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120), rng.uniform(0, d - 0.04), rng.uniform(0.2, 0.6))
    return out * env(len(out), 0.2, 0.6)
def glitch(d):
    out = np.zeros(int(d * SR))
    for i in range(int(d * 40)): f0 = rng.uniform(300, 3000); place(out, beep(f0, rng.uniform(0.01, 0.05)), rng.uniform(0, d - 0.06), rng.uniform(0.3, 0.8))
    return out
def sweep(f0, f1, d):
    t = t_(d); fr = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.02, 0.15)

def slide(f0, f1, d, wave='saw'):
    t = t_(d); fr = f0 + (f1 - f0) * (t / d) ** 1.3; ph = 2 * np.pi * np.cumsum(fr) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) if wave == 'saw' else np.sin(ph)
    return lp(x, 0.12) * env(len(t), 0.02, 0.15) * (1 + 0.15 * np.sin(2 * np.pi * 6 * t))
def trombone():
    out = np.zeros(int(2.0 * SR))
    for i, (a, b, d) in enumerate([(311, 294, 0.32), (294, 277, 0.32), (277, 262, 0.32), (262, 196, 0.9)]): place(out, slide(a, b, d), i * 0.34, 0.8)
    return out
def whistle(notes, dur=0.18):
    out = np.zeros(int(len(notes) * dur * SR + SR * 0.3))
    for i, n in enumerate(notes):
        if n: t = t_(dur); place(out, np.sin(2 * np.pi * n * t + 0.4 * np.sin(2 * np.pi * 5.5 * t)) * env(len(t), 0.02, 0.05) * 0.6 + hp(noise(dur), 0.5) * 0.03, i * dur)
    return out
def didge(d):
    t = t_(d); f0 = 73.4; x = sum(np.sin(2 * np.pi * f0 * h * t) / h for h in range(1, 12)); x *= (0.7 + 0.3 * np.sin(2 * np.pi * 1.6 * t))
    a = 0.08 + 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t)); out = np.zeros_like(x); v = 0.0
    for i in range(len(x)): v += a[i] * (x[i] - v); out[i] = v
    return out * env(len(t), 0.2, 0.4) * 0.6
def chirp(f0=4200): t = t_(0.09); fr = f0 * (1 + 0.25 * np.sin(np.pi * t / 0.09)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.005, 0.03)
def crickets(d):
    out = np.zeros(int(d * SR))
    for i in range(int(d * 6)): s0 = rng.uniform(0, d - 0.2); [place(out, chirp(4800) * 0.25, s0 + k * 0.035) for k in range(4)]
    return out
def kaching():
    out = np.zeros(int(1.0 * SR)); place(out, hp(noise(0.08), 0.5) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40) * 1.2, 0)
    place(out, bell(2637, 0.9), 0.06, 0.6); place(out, bell(3520, 0.8), 0.09, 0.4); return out
def coins(d):
    out = np.zeros(int(d * SR))
    for i in range(int(d * 9)): place(out, ting(rng.uniform(2600, 5200), 0.25) * 0.5, rng.uniform(0, d - 0.3))
    return out
def paper(): n = hp(noise(0.18), 0.45); return n * np.exp(-np.linspace(0, 6, len(n))) * 0.8
def steps(d, rate=2.2):
    out = np.zeros(int(d * SR)); k = 0; t = 0.05
    while t < d - 0.1: place(out, lp(noise(0.08), 0.25) * np.exp(-np.arange(int(0.08 * SR)) / SR * 50) * 1.4, t); t += 1 / rate; k += 1
    return out


# ---------------- music ----------------
music = np.zeros(N); tt = np.arange(N) / SR; DUR = N / SR
R = 196.0; maj = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2]
mel = [0, 2, 4, 2, 0, 4, 5, 4, 2, 0, 1, 2, 4, 7, 4, 2]
def theme(t0, t1, g=1.0, step=0.26, oct_=1, drums=True, sc=maj, bass=(0, 4, 3, 4)):
    t = t0; k = 0
    while t < t1:
        if k % 2 == 0: place(music, ks(R / 2 * sc[bass[(k // 8) % 4]], 0.45, 0.992, 0.7), t, 0.65 * g)
        place(music, ks(R * oct_ * sc[mel[k % 16]], 0.35, 0.993, 0.5), t, 0.42 * g)
        if drums and k % 4 == 2: place(music, tick(), t, 0.45 * g)
        if drums and k % 8 == 0: place(music, kick(), t, 0.38 * g)
        t += step; k += 1
def padsec(t0, t1, g, f1=R / 2, f2=R * 0.75):
    m = (tt > t0) & (tt < t1); w = lp(np.where(m, g, 0.0), 0.0006)
    music[:] += (np.sin(2 * np.pi * f1 * tt) * 0.45 + np.sin(2 * np.pi * f2 * tt + 1) * 0.3) * w
theme(0.05, F(269), 0.8)                                       # the site
theme(F(269), F(372), 0.9, 0.18, 2)                            # bouncy: the workers laugh
padsec(F(372), F(514), 0.32, R / 2 * 0.94, R * 0.6)            # the engineer's warning: low and tense
padsec(F(514), F(630), 0.28); theme(F(514), F(630), 0.45, 0.42, 1, False)   # Ramu and the pillar: soft and warm
theme(F(630), F(690), 1.0, 0.14, 2)                            # months later: fast time-lapse
theme(F(690), F(793), 0.8, 0.18, 2)                            # people mock it
padsec(F(793), F(826), 0.2, 98, 147)                           # night
place(music, hit(), F(826), 0.9)                               # the quake: music drops
drone = np.sin(2 * np.pi * 55 * tt) * 0.5 + np.sin(2 * np.pi * 73.4 * tt) * 0.3
music += drone * lp(np.where((tt > F(830)) & (tt < F(1005)), 0.32, 0.0), 0.0004)
t = F(840)
while t < F(1000): place(music, heartbeat(), t, 0.7); t += 0.62
theme(F(1012), F(1239), 0.5, 0.3, 1, False)                    # the morning after
music += drone * lp(np.where((tt > F(1240)) & (tt < F(1296)), 0.3, 0.0), 0.0004)
place(music, bell(392, 2.5), F(1300), 0.6); place(music, bell(494, 2.5), F(1300), 0.4); place(music, bell(587, 2.5), F(1300), 0.35)
theme(F(1302), DUR - 0.2, 0.9, 0.22, 1)                        # saved: warm and proud
music *= env(N, 0.005, 0.2)
sf.write('work/music.wav', music.astype(np.float32), SR)

# ---------------- sfx (cue table, frames from work/timing.txt) ----------------
sfx = np.zeros(N)
for i, a in enumerate([4, 30, 52, 76, 112, 150, 176, 214]): place(sfx, thunk(260 + (i % 3) * 40, 0.12), F(a), 0.35)   # hammering on the site
place(sfx, hit() * 0.4, F(101), 0.5); place(sfx, whoosh(0.3), F(122), 0.45); place(sfx, thunk(150, 0.3), F(130), 0.6)
place(sfx, steps(1.4, 6.0), F(150), 0.45); place(sfx, tick() * 2, F(200), 0.5)
place(sfx, whoosh(0.3), F(226), 0.4); place(sfx, whoosh(0.35), F(267), 0.45)
place(sfx, sweep(300, 900, 0.35) * 0.4, F(306), 0.45); place(sfx, sweep(900, 300, 0.35) * 0.4, F(318), 0.4); place(sfx, pop(), F(342), 0.5)
place(sfx, whoosh(0.35), F(370), 0.45); place(sfx, thunk(110, 0.35), F(488), 0.6); place(sfx, hit() * 0.35, F(489), 0.45)
place(sfx, whoosh(0.3), F(512), 0.4); place(sfx, ting(1568, 1.2), F(566), 0.35); place(sfx, sparkles(1.0, 7), F(568), 0.35); place(sfx, steps(1.1, 5.0), F(602), 0.35)
place(sfx, whoosh(0.5), F(628), 0.5)
for i in range(10): place(sfx, thunk(200 + i * 20, 0.1), F(634 + i * 4), 0.3); place(sfx, tick() * 1.5, F(636 + i * 4), 0.3)
place(sfx, ting(2093, 1.0), F(672), 0.45)
place(sfx, whoosh(0.4), F(688), 0.45); place(sfx, trombone(), F(782), 0.5)
place(sfx, whoosh(0.6, False), F(791), 0.5); place(sfx, crickets(1.4), F(796), 0.45)
place(sfx, thunder(3.0, 0.6), F(826), 0.8); place(sfx, roar(5.5) * 0.6, F(828), 0.6); place(sfx, rainbed(5.0) * 0.4, F(830), 0.35)
for i in range(10): place(sfx, thunk(90 + i * 15, 0.25), F(868 + i * 5), 0.45); place(sfx, crackle(0.5, 18), F(866 + i * 5), 0.35)
place(sfx, glitch(0.2) * 0.4, F(872), 0.3)
place(sfx, ting(1318, 1.4), F(978), 0.4); place(sfx, sparkles(1.4, 8), F(980), 0.4)
place(sfx, whoosh(0.5), F(1007), 0.45); place(sfx, pop(), F(1050), 0.5)
place(sfx, whoosh(0.3), F(1095), 0.4); place(sfx, pop(), F(1165), 0.55); place(sfx, whoosh(0.4), F(1158), 0.4); place(sfx, pop(), F(1204), 0.55)
place(sfx, thunder(1.8, 0.5), F(1240), 0.6); place(sfx, roar(2.2) * 0.5, F(1240), 0.5)
place(sfx, whoosh(0.5), F(1295), 0.5); place(sfx, sparkles(1.6, 9), F(1326), 0.5)
sf.write('work/sfx.wav', sfx.astype(np.float32), SR)
print('stems ok', round(DUR, 2), 's')
