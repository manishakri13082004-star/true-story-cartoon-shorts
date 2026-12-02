# Stems for "Lightning Twice" (Apollo 12): music.wav + sfx.wav, 48 kHz mono, 58.52 s.
import numpy as np, soundfile as sf
from scipy.signal import lfilter
SR = 48000; FPS = 25; N = int(58.52 * SR)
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

# ---------------- music ----------------
music = np.zeros(N); tt = np.arange(N) / SR
R = 146.83  # D3
BPM = 112; e8 = 60 / BPM / 2
# A) storm drive 4.4 s -> 23.6 s
t = F(112); k = 0
while t < F(590):
    place(music, ks(R / 2, 0.35, 0.99, 0.7), t, 0.8 if k % 2 == 0 else 0.45)
    if k % 4 == 0: place(music, kick(), t, 0.7)
    if k % 8 == 6: place(music, ks(R * (6 / 5), 0.5, 0.995), t, 0.35)
    if k % 16 == 12: place(music, ks(R * 4 / 3, 0.6, 0.995), t, 0.35)
    t += e8; k += 1
drn = (np.sin(2 * np.pi * 36.7 * tt) * 0.6 + np.sin(2 * np.pi * 55 * tt) * 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * tt))
dg = np.where((tt < F(112)) | ((tt > F(1435))), 0.6, 0.0); music += drn * lp(dg, 0.0006)
# B) mission control: clock ticks + heartbeat 23.6 -> 36.2 s
t = F(600); k = 0
while t < F(905):
    place(music, tick(), t, 0.8)
    if k % 4 == 0 and t > F(660): place(music, heartbeat(), t, 0.9)
    if k % 8 == 0: place(music, ks(R / 2, 0.8, 0.997, 0.5), t, 0.5)
    t += 0.25; k += 1
pad = (np.sin(2 * np.pi * R * tt) * 0.4 + np.sin(2 * np.pi * R * 1.2 * tt + 1) * 0.3)
pg = np.where((tt > F(600)) & (tt < F(905)), 0.25, 0.0); music += pad * lp(pg, 0.0005)
# C) build: rising plucks 36.2 -> 48.6 s (stops for "Flip")
t = F(905); k = 0; scale = [1, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 16 / 9, 2]
while t < F(1214):
    g = 0.3 + 0.5 * (t - F(905)) / (F(1214) - F(905))
    place(music, ks(R * scale[k % 7] * (1 + (k // 7) % 2), 0.4, 0.995, 0.6), t, g)
    if k % 2 == 0: place(music, kick(), t, 0.35 * g * 2)
    t += e8; k += 1
# D) triumph 49.6 s -> 57.4 s
Dmaj = [1, 5 / 4, 3 / 2, 2]
for i, mul in enumerate(Dmaj + [5 / 2]): place(music, ks(R * mul, 2.5, 0.9985, 0.8), F(1243) + i * 0.03, 0.7)
t = F(1250); k = 0
while t < F(1430):
    place(music, ks(R * Dmaj[k % 4] * (2 if (k // 4) % 2 else 1), 0.45, 0.996, 0.6), t, 0.5)
    if k % 4 == 0: place(music, kick(), t, 0.5)
    if k % 8 == 0: place(music, bell(R * 4 * Dmaj[(k // 8) % 4], 1.5), t, 0.25)
    t += e8; k += 1
for i, mul in enumerate([1, 5 / 4, 3 / 2, 2]): place(music, bell(R * 4 * mul, 2.4), F(1393) + i * 0.05, 0.3)
music *= env(N, 0.01, 0.2)
sf.write('work/music.wav', music.astype(np.float32), SR)

# ---------------- sfx ----------------
sfx = np.zeros(N)
for a, b in [(0, 68), (112, 385), (490, 590), (1435, 1463)]: place(sfx, rainbed(F(b) - F(a) + 0.3), F(a), 0.55)
for fr, k in [(0, 1.0), (12, 0.6), (40, 1.0), (353, 1.0), (548, 1.0)]: place(sfx, thunder(3.2, 1.2), F(fr), 0.9 * k)
place(sfx, thunder(2.0, 0.3) * 0.5, F(1440))
place(sfx, lp(noise(1.8), 0.03) * 4 * env(int(1.8 * SR), 0.05, 0.6), F(68), 0.7)
place(sfx, roar(6.2), F(158), 0.8); place(sfx, roar(3.4), F(305), 0.45); place(sfx, roar(4.0), F(490), 0.45)
place(sfx, whoosh(0.6), F(210), 0.6)
place(sfx, whoosh(0.3), F(384), 0.5)
for i in range(10): place(sfx, beep(750 if i % 2 == 0 else 1000, 0.18), F(388) + i * 0.22, 0.55)
place(sfx, lp(noise(2.0), 0.04) * 3 * env(int(2.0 * SR), 0.05, 0.5), F(386), 0.6)
place(sfx, glitch(1.9), F(440), 0.6)
for i in range(6): place(sfx, sweep(2400, 600 + i * 120, 0.12), F(444) + i * 0.3, 0.25)
place(sfx, whoosh(0.3), F(589), 0.5)
place(sfx, glitch(1.4), F(617), 0.75); place(sfx, thunk(70, 0.4), F(617), 0.6)
place(sfx, whoosh(0.25), F(659), 0.5); place(sfx, hit(), F(697), 0.6)
place(sfx, whoosh(0.25), F(734), 0.5); place(sfx, ting(1568, 1.2), F(784), 0.4)
place(sfx, whoosh(0.8, False), F(797), 0.7); place(sfx, sweep(900, 220, 0.7) * 0.6, F(800), 0.5)
place(sfx, whoosh(0.6), F(900), 0.6)
for fr in (973, 979, 986): place(sfx, tick() * 2.4, F(fr), 0.8)
place(sfx, ting(2093, 1.4), F(1005), 0.55)
for i in range(3): place(sfx, pop(), F(1026 + i * 5), 0.6)
place(sfx, pop(), F(1066), 0.6)
for i in range(6): place(sfx, beep(750 if i % 2 == 0 else 1000, 0.16), F(1122) + i * 0.24, 0.25)
place(sfx, whoosh(0.3), F(1209), 0.55)
click = hp(noise(0.02), 0.6) * np.exp(-np.arange(int(0.02 * SR)) / SR * 300) * 2.5; place(sfx, click, F(1217), 1.0); place(sfx, thunk(160, 0.15) * 0.6, F(1217))
place(sfx, sweep(200, 1400, 0.8) * 0.7, F(1239), 0.6)
for i, f0 in enumerate([880, 1175, 1568]): place(sfx, beep(f0, 0.1), F(1243) + i * 0.1, 0.5)
place(sfx, applause(2.2), F(1250), 0.7)
place(sfx, whoosh(0.3), F(1294), 0.5)
place(sfx, hiss(2.3, 0.3), F(1295), 0.8); place(sfx, thunk(48, 0.7) * 1.2, F(1349)); place(sfx, lp(noise(1.2), 0.08) * env(int(1.2 * SR), 0.01, 0.8) * 2, F(1349), 0.5)
place(sfx, whoosh(0.3), F(1369), 0.5); place(sfx, sparkles(2.4, 7), F(1372), 0.8)
place(sfx, whoosh(0.4), F(1434), 0.5)
sf.write('work/sfx.wav', sfx.astype(np.float32), SR)
print('ok')
