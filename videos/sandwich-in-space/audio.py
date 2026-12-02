# Stems for "Sandwich in Space": music.wav (sneaky pizzicato loop -> stops at the twist -> drone + bells -> ta-da) and sfx.wav. 48 kHz mono.
import numpy as np, soundfile as sf
SR = 48000; FPS = 25; N = int(64.16 * SR)
rng = np.random.default_rng(11)
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr) ** 2; return e
def place(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[: j - i] * g
def lp(x, a):
    from scipy.signal import lfilter
    return lfilter([a], [1, a - 1], x)
def hp(x, a): return x - lp(x, a)
def ks(freq, d, damp=0.996, bright=0.6):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * bright; out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, 0.001, 0.04)
def bell(freq, d=1.2): t = t_(d); return (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 3)) * np.exp(-t * 3.2)
def kick(): t = t_(0.25); f = 50 + 110 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
def snap(): t = t_(0.12); return hp(rng.uniform(-1, 1, len(t)), 0.4) * np.exp(-t * 45) * 0.6
F = lambda fr: fr / FPS
music = np.zeros(N)
BPM = 116; e8 = 60 / BPM / 2; TWIST = F(1199)
A = 220.0; minor = {'A': 1, 'B': 9 / 8, 'C': 6 / 5, 'D': 4 / 3, 'E': 3 / 2, 'F': 8 / 5, 'G#': 15 / 8, "A'": 2}
mel = ['A', '-', 'C', '-', 'E', 'D', 'C', '-', 'B', '-', 'G#', '-', 'A', '-', '-', '-', 'A', '-', 'C', 'E', "A'", '-', 'G#', 'F', 'E', '-', 'D', 'C', 'B', '-', '-', '-']
bass = ['A', 'E', 'A', 'E', 'D', 'A', 'E', 'B']
cache = {}
def pl(note, mult, d=0.35, damp=0.994, br=0.7):
    key = (note, mult, d)
    if key not in cache: cache[key] = ks(A * mult * minor[note], d, damp, br)
    return cache[key]
t = 0.05; k = 0
while t < TWIST - 0.1:
    if k % 4 == 0: place(music, kick(), t, 0.55)
    if k % 4 == 2: place(music, snap(), t, 0.5)
    place(music, snap() * 0.4, t + e8 * 0.5, 0.25)
    if k % 2 == 0: place(music, pl(bass[(k // 2) % 8], 0.5, 0.4, 0.99, 0.5), t, 0.8)
    n = mel[k % 32]
    if n != '-' and t > 1.5: place(music, pl(n, 2, 0.3), t, 0.45)
    t += e8; k += 1
tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * tt) * 0.6 + np.sin(2 * np.pi * 82.4 * tt + 1) * 0.35 + np.sin(2 * np.pi * 110.3 * tt) * 0.25) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * tt))
dg = np.where(tt < TWIST, 0.0, 0.5); dg = lp(dg, 0.0004); music += drone * dg
# after the twist: slow major bells (moon / shuttle wonder), then a ta-da on "permission"
C5 = 261.63 * 2
for i, (fr, mul) in enumerate([(1240, 1), (1262, 5 / 4), (1284, 3 / 2), (1306, 2), (1330, 3 / 2), (1352, 5 / 4), (1376, 1), (1400, 9 / 8), (1424, 5 / 4), (1448, 3 / 2), (1472, 2)]):
    place(music, bell(C5 * mul * 0.5), F(fr), 0.35)
for i, mul in enumerate([1, 5 / 4, 3 / 2, 2]): place(music, ks(261.63 * mul, 1.8, 0.998, 0.8), F(1520) + i * 0.05, 0.6)
t = F(1524)
while t < 64.0:  # light happy outro pulse
    place(music, ks(261.63 * [1, 5 / 4, 3 / 2, 5 / 4][int((t - F(1524)) / e8) % 4], 0.3, 0.994, 0.7), t, 0.35); t += e8
music *= env(N, 0.01, 0.6)
sf.write('work/music.wav', music.astype(np.float32), SR)

sfx = np.zeros(N)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def whoosh(d=0.35, up=True):
    n = noise(d); e = np.sin(np.pi * np.arange(len(n)) / len(n)) ** 2; a0, a1 = (0.02, 0.25) if up else (0.25, 0.02)
    out = np.zeros_like(n); s = 0.0
    for i in range(len(n)): a = a0 + (a1 - a0) * i / len(n); s += a * (n[i] - s); out[i] = s
    return out * e * 2.2
def thunk(f0=110, d=0.3): t = t_(d); f = f0 + 80 * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + lp(noise(d), 0.15) * np.exp(-t * 30) * 0.8
def ting(f=2093): t = t_(1.2); return sum(np.sin(2 * np.pi * f * m * t) * a for m, a in [(1, 0.5), (1.5, 0.3), (2, 0.2)]) * np.exp(-t * 4)
def crunch(d=0.35):
    out = np.zeros(int(d * SR))
    for i in range(14): place(out, hp(noise(0.025), 0.3) * np.exp(-np.arange(int(0.025 * SR)) / SR * 120), rng.uniform(0, d - 0.03), 0.8)
    return out
def beep(f=880, d=0.12): t = t_(d); return np.sign(np.sin(2 * np.pi * f * t)) * 0.3 * env(len(t), 0.005, 0.02)
def zap(d=0.5):
    out = np.zeros(int(d * SR))
    for i in range(22): place(out, hp(noise(0.012), 0.6) * 0.9, rng.uniform(0, d - 0.02))
    t = t_(d); out += np.sin(2 * np.pi * (120 + 60 * np.sin(t * 90)) * t) * 0.25 * np.exp(-t * 4); return out
def poof(d=0.5): n = lp(noise(d), 0.05); return n * np.exp(-np.arange(len(n)) / SR * 7) * 2.5
def hit(): t = t_(2.0); return (np.sin(2 * np.pi * 45 * t) + lp(noise(2.0), 0.02) * 0.8) * np.exp(-t * 2.0)
def rumble(d): n = lp(noise(d), 0.008) * 4; return n * env(len(n), 0.25, 0.4)
def pop(): t = t_(0.15); f = 300 + 900 * t / 0.15; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)
def squish(): n = lp(noise(0.3), 0.06) * 2.0; return n * np.sin(np.pi * np.arange(len(n)) / len(n)) ** 2
def zip_(): t = t_(0.35); return hp(noise(0.35), 0.5) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (40 + 120 * t) * t))) * env(len(t), 0.02, 0.05) * 0.6
space_hum = lambda d: lp(noise(d), 0.004) * 3 * env(int(d * SR), 0.3, 0.3)
place(sfx, space_hum(1.6), 0.0, 0.5); place(sfx, hp(noise(0.5), 0.3) * env(int(0.5 * SR), 0.1, 0.3) * 0.4, F(48))
for fr in (101, 121, 138): place(sfx, thunk(150, 0.25), F(fr), 1.0)
place(sfx, ting(1318) * 0.6, F(152)); place(sfx, ting(1568) * 0.6, F(160))
place(sfx, pop(), F(193), 0.8); place(sfx, whoosh(0.3), F(192), 0.7); place(sfx, ting(), F(196), 0.6)
place(sfx, whoosh(0.9), F(262), 0.4)
place(sfx, squish(), F(340), 0.9); place(sfx, lp(noise(0.4), 0.1) * env(int(0.4 * SR), 0.02, 0.1) * 0.8, F(374))
place(sfx, whoosh(0.25), F(436), 0.5); place(sfx, zip_(), F(506), 0.8)
place(sfx, whoosh(0.3), F(531), 0.9); place(sfx, space_hum(1.7), F(532), 0.5)
place(sfx, crunch(), F(654), 1.0); place(sfx, crunch(0.25), F(664), 0.6)
place(sfx, poof(), F(683), 0.9); place(sfx, ting(2637) * 0.4, F(686))
for fr in range(763, 790, 9): place(sfx, beep(), F(fr), 0.9)
place(sfx, ting(988) * 0.5, F(800)); place(sfx, whoosh(1.2, False), F(860), 0.35)
place(sfx, zap(), F(905), 1.0); place(sfx, zap(0.4), F(918), 0.7)
for fr in range(906, 936, 9): place(sfx, beep(990), F(fr), 0.8)
place(sfx, ting(), F(980), 0.6)
place(sfx, whoosh(0.3), F(1011), 0.9)
place(sfx, lp(noise(4.5), 0.03) * env(int(4.5 * SR), 0.5, 0.6) * 0.8, F(1062))
place(sfx, thunk(90, 0.4), F(1131), 1.1); place(sfx, poof(0.3), F(1131), 0.5)
place(sfx, thunk(150, 0.25), F(1172), 0.8)
place(sfx, hit(), F(1199), 1.0); place(sfx, whoosh(1.4), F(1202), 0.6)
for fr in (1238, 1260, 1282, 1304): place(sfx, thunk(60, 0.3) * 0.6, F(fr))
place(sfx, rumble(3.0), F(1316), 1.2); place(sfx, poof(0.8), F(1318), 0.6)
place(sfx, ting(1760), F(1447), 0.6)
place(sfx, thunk(110, 0.35), F(1519), 1.0); place(sfx, ting(2093), F(1521), 0.5)
place(sfx, crunch(), F(1541), 0.9)
place(sfx, whoosh(0.3), F(1549), 0.9); place(sfx, space_hum(2.2), F(1550), 0.5)
sf.write('work/sfx.wav', sfx.astype(np.float32), SR)
print('ok')
