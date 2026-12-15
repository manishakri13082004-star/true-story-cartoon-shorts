# Stems for "The Pink Jail Cell" (Baker-Miller pink, English): work/music.wav + work/sfx.wav, 48 kHz mono, exactly as long as the voice.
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


# ---------------- extra synths for this story ----------------
def clank(g=1.0):                                  # iron bars / cell door hit
    t = t_(0.9); x = sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in [(212, 0.6, 6), (523, 0.5, 9), (1377, 0.35, 12), (2391, 0.25, 16), (3310, 0.15, 22)])
    x[:int(0.02 * SR)] += hp(noise(0.02), 0.4) * 1.2; return x * g
def slidedoor(d=0.5):                              # cell door rolling on its rail
    n = lp(noise(d), 0.08) * 2.2; t = np.arange(len(n)) / SR; return n * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * t)) * env(len(n), 0.04, 0.12)
def glug(d=0.9):                                   # paint pouring
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.12: f0 = rng.uniform(180, 320); tt_ = t_(0.1); place(out, np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.2 * tt_ / 0.1)) / SR) * np.exp(-tt_ * 30), t, rng.uniform(0.5, 0.9)); t += rng.uniform(0.07, 0.13)
    return out + lp(noise(d), 0.06) * 0.6 * env(int(d * SR), 0.05, 0.2)
def roll(d):                                       # paint roller squish
    n = lp(noise(d), 0.12) * 1.6; t = np.arange(len(n)) / SR; return n * (0.5 + 0.5 * np.sin(2 * np.pi * 1.8 * t) ** 2) * env(len(n), 0.05, 0.2)
def scratch(d=0.25):
    n = hp(noise(d), 0.3); t = np.arange(len(n)) / SR; return n * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * env(len(n), 0.01, 0.06) * 0.9
def bosun():                                       # Navy boatswain's call: rising then held trill
    t = t_(0.9); fr = np.where(t < 0.25, 1500 + 1500 * t / 0.25, 3000 + 60 * np.sin(2 * np.pi * 26 * t)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.02, 0.12) * 0.5

# ---------------- music ----------------
music = np.zeros(N); tt = np.arange(N) / SR; DUR = N / SR
R = 146.83; dor = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 5 / 3, 9 / 5, 2]       # D dorian: sneaky jailhouse groove
mel = [0, 2, 4, 2, 0, 4, 5, 4, 2, 0, 1, 2, 4, 7, 4, 2]
def theme(t0, t1, g=1.0, step=0.22, oct_=2, drums=True, sc=dor, bass=(0, 3, 4, 3)):
    t = t0; k = 0
    while t < t1:
        if k % 2 == 0: place(music, ks(R / 2 * sc[bass[(k // 8) % 4]], 0.45, 0.992, 0.7), t, 0.65 * g)
        place(music, ks(R * oct_ * sc[mel[k % 16]], 0.32, 0.993, 0.5), t, 0.42 * g)
        if drums and k % 4 == 2: place(music, tick(), t, 0.45 * g)
        if drums and k % 8 == 0: place(music, kick(), t, 0.4 * g)
        t += step; k += 1
def padsec(t0, t1, g, f1=R / 2, f2=R * 0.75):
    m = (tt > t0) & (tt < t1); w = lp(np.where(m, g, 0.0), 0.0006)
    music[:] += (np.sin(2 * np.pi * f1 * tt) * 0.45 + np.sin(2 * np.pi * f2 * tt + 1) * 0.3) * w
theme(0.0, F(215), 0.9, 0.2)                                   # hook + Seattle
theme(F(215), F(364), 0.8, 0.22, 2, True)                      # the paint mix
theme(F(364), F(433), 0.8, 0.22)                               # the claim
theme(F(433), F(592), 0.75, 0.24)                              # paint the cell, the rule
theme(F(592), F(724), 1.0, 0.14)                               # months + all over America: time-lapse
padsec(F(724), F(789), 0.3, R / 2 * 0.94, R * 0.6)             # San Jose: tense
theme(F(789), F(828), 0.55, 0.36, 2, False)                    # calm: lullaby
padsec(F(828), F(874), 0.3, R / 2 * 0.94, R * 0.6)
drone = np.sin(2 * np.pi * 55 * tt) * 0.5 + np.sin(2 * np.pi * 73.4 * tt) * 0.3
music += drone * lp(np.where((tt > F(874)) & (tt < F(945)), 0.34, 0.0), 0.0004)
t = F(880)
while t < F(940): place(music, heartbeat(), t, 0.7); t += 0.5
padsec(F(945), F(999), 0.22)                                   # decades later
theme(F(999), F(1059), 0.5, 0.3, 1, False)                     # the careful study
theme(F(1059), DUR, 0.9, 0.2)                                  # back to the start (loops into frame 0)
music *= env(N, 0.004, 0.08)
sf.write('work/music.wav', music.astype(np.float32), SR)

# ---------------- sfx (cue table; frames from work/timing.txt) ----------------
sfx = np.zeros(N)
place(sfx, thunk(85, 0.4), F(0), 0.9); place(sfx, clank(), F(0), 0.5)                   # frame-0 hit: rage + bars
for a in [0, 22, 44, 66, 88]: place(sfx, hiss(0.4, 0.3), F(a + 2), 0.5)                 # anger steam
place(sfx, whoosh(0.45), F(99), 0.55)
for k in range(13): place(sfx, tick(), F(102) + k * 0.08, 0.8)                         # clock races to 15
place(sfx, ting(1568, 1.0), F(128), 0.45)
place(sfx, whoosh(0.35, False), F(140), 0.35); place(sfx, bosun(), F(186), 0.55)         # Navy whistle on "Navy"
place(sfx, whoosh(0.5), F(214), 0.5); place(sfx, tick(), F(262), 0.9)
place(sfx, pop(), F(268), 0.4); place(sfx, glug(0.95), F(278), 0.8); place(sfx, pop(), F(304), 0.4)
place(sfx, sparkles(1.3), F(329), 0.8); place(sfx, bell(1175, 1.4), F(331), 0.35); place(sfx, pop(), F(335), 0.4)
place(sfx, whoosh(0.4), F(356), 0.4); place(sfx, pop(), F(370), 0.45)
place(sfx, sweep(700, 140, 0.9), F(394), 0.5)                                            # strength drains
place(sfx, sparkles(0.7, 9, 2400, 4200), F(416), 0.6)                                    # dizzy stars
place(sfx, whoosh(0.5), F(432), 0.5); place(sfx, roll(1.8), F(444), 0.9)
place(sfx, thunk(160, 0.25), F(500), 0.6); place(sfx, pop(), F(501), 0.35)
place(sfx, steps(1.4, 3.0), F(512), 0.7); place(sfx, slidedoor(0.55), F(548), 0.8); place(sfx, clank(), F(561), 0.7)
for k in range(15): place(sfx, tick(), F(556) + k * 0.085, 0.8)
place(sfx, ting(1568, 1.0), F(588), 0.45)
place(sfx, whoosh(0.4), F(592), 0.45)
for k in range(9): place(sfx, paper(), F(600) + k * 0.248, 0.7)                          # calendar pages
place(sfx, kaching(), F(629), 0.45)
place(sfx, whoosh(0.6), F(657), 0.55)
for i in range(1, 7): place(sfx, pop(), F(662 + 7 * i), 0.4)                              # cells turn pink one by one
place(sfx, pop(), F(683), 0.4); place(sfx, whoosh(0.6), F(722), 0.5)
place(sfx, slidedoor(0.5), F(735), 0.8); place(sfx, clank(), F(747), 0.7)
place(sfx, steps(1.4, 2.6), F(752), 0.6); place(sfx, whistle([784, 988, 880, 784, 659, 784], 0.16), F(755), 0.5)
for k in range(9): place(sfx, tick(), F(789) + k * 0.075, 0.8)
place(sfx, ting(1568, 1.0), F(806), 0.4); place(sfx, pop(), F(793), 0.35)
for k in range(4): place(sfx, tick(), F(830) + k * 0.15, 0.8)
place(sfx, pop(), F(833), 0.35); place(sfx, thunk(120, 0.35), F(851), 0.8); place(sfx, hiss(0.5, 0.3), F(852), 0.6)
for k in range(24): place(sfx, tick(), F(874) + k * 0.03, 0.8)                           # clock spins to 3 hours
place(sfx, sweep(300, 1200, 0.7), F(874), 0.35); place(sfx, hit() * 0.5, F(879), 0.6)
for k in range(16): place(sfx, scratch(rng.uniform(0.15, 0.3)), F(896) + k * 0.15 + rng.uniform(0, 0.05), rng.uniform(0.5, 0.9))
place(sfx, crackle(1.2), F(905), 0.6)
place(sfx, whoosh(0.9), F(944), 0.6); place(sfx, whoosh(0.5), F(978), 0.6); place(sfx, pop(), F(983), 0.4)
place(sfx, pop(), F(1024), 0.45); place(sfx, trombone(), F(1030), 0.55)                    # "no difference at all"
place(sfx, whoosh(0.55), F(1058), 0.65); place(sfx, thunk(220, 0.2), F(1081), 0.6); place(sfx, pop(), F(1080), 0.35)
place(sfx, slidedoor(0.6), F(1100), 0.8); place(sfx, clank(), F(1119), 0.6)
place(sfx, thunk(85, 0.4), F(1126), 0.7)
for a in [1128, 1150]: place(sfx, hiss(0.4, 0.3), F(a), 0.5)
sf.write('work/sfx.wav', sfx.astype(np.float32), SR)
print('stems written', N / SR, 's')
