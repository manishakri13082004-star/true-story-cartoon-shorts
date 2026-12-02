# Stems for "Constellation Urion": music.wav + sfx.wav, 48 kHz mono, 47.44 s.
import numpy as np, soundfile as sf
from scipy.signal import lfilter
SR = 48000; FPS = 25; N = int(47.44 * SR)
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

# ---------------- music ----------------
music = np.zeros(N); tt = np.arange(N) / SR
BPM = 100; e8 = 60 / BPM / 2
R = 196.0  # G3
mn = {'G': 1, 'A': 9 / 8, 'Bb': 6 / 5, 'C': 4 / 3, 'D': 3 / 2, 'Eb': 8 / 5, 'F': 16 / 9, "G'": 2}
arp = ['G', 'Bb', 'D', "G'", 'D', 'Bb', 'Eb', 'G', 'C', 'Eb', "G'", 'Eb', 'D', 'F', 'A', 'D']
cache = {}
def pl(note, mult, d=0.45, damp=0.996, br=0.55):
    key = (note, mult, d)
    if key not in cache: cache[key] = ks(R * mult * mn[note], d, damp, br)
    return cache[key]
# A) curious arpeggio 0 -> 21.9 s ("The problem?")
STOP1 = F(546); t = 0.02; k = 0
while t < STOP1 - 0.05:
    place(music, pl(arp[k % 16], 2), t, 0.42)
    if k % 4 == 0 and t > F(66): place(music, kick(), t, 0.45)
    if k % 2 == 1 and t > F(130): place(music, tick(), t, 0.35)
    if k % 8 == 0: place(music, pl(arp[k % 16], 0.5, 0.9, 0.998, 0.5), t, 0.6)
    t += e8; k += 1
pad = (np.sin(2 * np.pi * R / 2 * tt) * 0.5 + np.sin(2 * np.pi * R * 0.75 * tt + 1) * 0.3) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.2 * tt))
pg = np.where((tt > F(380)) & (tt < STOP1), 0.35, 0.0); music += pad * lp(pg, 0.0005)
# B) tense pulse 22.5 -> 39.2 s (problem / push / mission control)
t = F(560); k = 0
while t < F(980):
    place(music, pl('G', 0.5, 0.3, 0.99, 0.6), t, 0.7)
    if k % 2 == 0: place(music, kick(), t, 0.5)
    place(music, tick(), t + e8 / 2, 0.3)
    if k % 8 == 4: place(music, pl('Eb' if (k // 8) % 2 else 'D', 1, 0.5), t, 0.35)
    t += e8; k += 1
# C) debris drone 39.2 -> 42.4 s
drone = (np.sin(2 * np.pi * 49 * tt) * 0.6 + np.sin(2 * np.pi * 73.4 * tt + 1) * 0.35 + np.sin(2 * np.pi * 98.2 * tt) * 0.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.5 * tt))
dg = np.where((tt > F(978)) & (tt < F(1062)), 0.55, 0.0); music += drone * lp(dg, 0.0006)
# D) wonder bells -> ta-da on "Urion"
Gmaj = [1, 5 / 4, 3 / 2, 2, 5 / 2, 3]
for i, fr in enumerate(range(1062, 1160, 9)): place(music, bell(R * 2 * Gmaj[i % 6] * (2 if i >= 6 else 1)), F(fr), 0.32)
for i, mul in enumerate([1, 5 / 4, 3 / 2, 2, 5 / 2]): place(music, ks(R * 2 * mul, 2.2, 0.9985, 0.8), F(1166) + i * 0.035, 0.6)
place(music, bell(R * 4, 2.0), F(1166), 0.4)
music *= env(N, 0.01, 0.25)
sf.write('work/music.wav', music.astype(np.float32), SR)

# ---------------- sfx ----------------
sfx = np.zeros(N)
hum = lambda d: lp(noise(d), 0.004) * 3 * env(int(d * SR), 0.3, 0.3)
place(sfx, hum(5.2), 0.0, 0.45); place(sfx, sparkles(2.6, 5), 0.0, 0.8); place(sfx, ting(2637), F(10), 0.35)
place(sfx, whoosh(1.2, False), F(68), 0.45)
place(sfx, flush(1.1), F(93), 0.9)
place(sfx, whoosh(0.25), F(129), 0.6)
place(sfx, pop(), F(160), 0.6); place(sfx, ting(1568, 0.6), F(174), 0.3)
place(sfx, whoosh(0.3), F(189), 0.55); place(sfx, pop(), F(196), 0.5)
place(sfx, whoosh(0.2), F(199), 0.6)
place(sfx, thunk(95, 0.35), F(211), 1.0); place(sfx, hiss(1.6), F(213), 0.9)
place(sfx, lp(hiss(1.9, 0.5), 0.3) * 1.6, F(228), 0.8); place(sfx, sparkles(1.8, 6), F(232), 0.6)
place(sfx, whoosh(0.25), F(274), 0.6)
place(sfx, thunk(55, 0.6) * 0.8, F(299))
for i in range(22): place(sfx, blip(rng.uniform(350, 900)), F(321) + i * 0.045 + rng.uniform(0, 0.03), 0.5)
place(sfx, crackle(0.6, 30), F(344), 1.0); place(sfx, ting(3136, 0.8), F(352), 0.35)
place(sfx, whoosh(0.5), F(364), 0.7); place(sfx, sparkles(0.9, 12), F(366), 0.7)
place(sfx, whoosh(0.25), F(379), 0.5)
sw = lp(noise(1.4), 0.05) * env(int(1.4 * SR), 0.9, 0.3) * 1.4; place(sfx, sw, F(420), 0.6); place(sfx, ting(1760), F(434), 0.45)
place(sfx, sparkles(3.4, 8), F(452), 0.9)
place(sfx, whoosh(0.25), F(454), 0.5)
place(sfx, hit(), F(546), 0.9)
place(sfx, thunk(160, 0.15) * 0.5, F(551)); place(sfx, tick() * 2, F(594), 0.8)
place(sfx, whoosh(0.4), F(599), 0.6); place(sfx, ting(1318, 0.9), F(624), 0.45)
place(sfx, sparkles(2.1, 14), F(652), 0.9)
place(sfx, whoosh(0.25), F(704), 0.6)
for i in range(4): place(sfx, ting(880 + 110 * i, 0.4), F(706) + i * 0.09, 0.2)
place(sfx, pop(), F(712), 0.6)
place(sfx, whoosh(0.25), F(739), 0.5)
place(sfx, hiss(0.4), F(749), 0.7); place(sfx, thunk(70, 0.3) * 0.7, F(751))
place(sfx, hiss(0.45), F(789), 0.8); place(sfx, thunk(60, 0.4), F(791)); place(sfx, whoosh(0.5, False), F(792), 0.5)
place(sfx, hiss(0.6), F(814), 0.9); place(sfx, thunk(50, 0.5) * 1.2, F(816)); place(sfx, whoosh(0.7, False), F(817), 0.7)
place(sfx, whoosh(0.25), F(849), 0.6)
room = lp(noise(5.4), 0.01) * 1.2 * env(int(5.4 * SR), 0.2, 0.2); place(sfx, room, F(850), 0.5)
for fr in (858, 866, 874): place(sfx, tone(1320, 0.07) * 0.6, F(fr))
place(sfx, tone(2525, 0.25) * 0.55, F(902))
place(sfx, thunk(150, 0.2) * 0.5, F(916))
place(sfx, tone(2475, 0.25) * 0.55, F(966))
place(sfx, whoosh(0.25), F(979), 0.5)
dc = crackle(3.0, 70) * env(int(3.0 * SR), 0.8, 0.8); place(sfx, dc, F(982), 0.7); place(sfx, sparkles(3.0, 6, 1200, 2600), F(985), 0.5)
place(sfx, whoosh(0.9, False), F(1018), 0.5)
place(sfx, whoosh(0.25), F(1059), 0.6)
place(sfx, whoosh(0.2), F(1091), 0.5); place(sfx, ting(2093, 0.9), F(1094), 0.45)
place(sfx, whoosh(0.4), F(1124), 0.6)
for i in range(12): place(sfx, ting(1046 * 2 ** (i / 12 * 1.0) * 1.5, 0.5), F(1128) + i * (32 / 12) / FPS, 0.28)
place(sfx, thunk(90, 0.4), F(1165), 0.8); place(sfx, sparkles(1.5, 14), F(1166), 0.9)
sf.write('work/sfx.wav', sfx.astype(np.float32), SR)
print('ok')
