# Stems for "NASA Burned Up Its Own Spacecraft" (Mars Climate Orbiter, English): work/music.wav + work/sfx.wav, 48 kHz mono, exactly as long as the voice.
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
# upbeat pluck theme (story) -> minor half-time (the unit mistake) -> heartbeat suspense (approach) -> STOP + low hit on "It hit the Martian air"
# -> drone + deadpan trombone (fireworks) -> theme back, soft, into the loop
music = np.zeros(N); tt = np.arange(N) / SR; DUR = N / SR
R = 196.0; e8 = 60 / 120 / 2
maj = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2]; mnr = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2]
mel = [0, 2, 4, 2, 0, 4, 5, 4, 2, 0, 1, 2, 4, 7, 4, 2]
def theme(t0, t1, g=1.0, oct_=1, sc=maj, bass=(0, 4, 3, 4)):
    t = t0; k = 0
    while t < t1:
        if k % 2 == 0: place(music, ks(R / 2 * sc[bass[(k // 8) % 4]], 0.35, 0.99, 0.7), t, 0.7 * g)
        place(music, ks(R * oct_ * sc[mel[k % 16]], 0.3, 0.993, 0.5), t, 0.45 * g)
        if k % 4 == 2: place(music, tick(), t, 0.5 * g)
        if k % 8 == 0: place(music, kick(), t, 0.4 * g)
        t += e8; k += 1
place(music, hit() * 0.5, 0.0, 0.6)
theme(0.35, F(551) - 0.1, 0.9)
# the mistake: minor, half-time, a little wobbly
t = F(551); k = 0
while t < F(709) - 0.1:
    place(music, ks(R / 2 * mnr[[0, 0, 5, 4][(k // 4) % 4]], 0.5, 0.992, 0.7), t, 0.75)
    if k % 2 == 1: place(music, ks(R * mnr[[2, 4, 3, 2][(k // 2) % 4]] * (1 + 0.01 * np.sin(k)), 0.4, 0.993, 0.5), t, 0.4)
    if k % 4 == 0: place(music, kick(), t, 0.5)
    t += e8 * 2; k += 1
# approach: heartbeat + rising pad
pad = np.sin(2 * np.pi * R / 2 * tt) * 0.4 + np.sin(2 * np.pi * R * 0.6 * tt + 1) * 0.3 + np.sin(2 * np.pi * R * 0.75 * (1 + 0.15 * np.clip((tt - F(709)) / 7, 0, 1)) * tt) * 0.2
music += pad * lp(np.where((tt > F(709)) & (tt < F(898)), 0.22 + 0.25 * np.clip((tt - F(709)) / 7.5, 0, 1), 0.0), 0.0005)
t = F(712)
while t < F(896): place(music, heartbeat(), t, 0.9); place(music, heartbeat(), t + 0.22, 0.6); t += max(0.48, 0.85 - (t - F(712)) * 0.05)
# twist: everything stops, low hit, then a quiet drone
place(music, hit(), F(898), 1.0)
drone = np.sin(2 * np.pi * 55 * tt) * 0.5 + np.sin(2 * np.pi * 82.5 * tt) * 0.25
music += drone * lp(np.where((tt > F(905)) & (tt < F(1084)), 0.3, 0.0), 0.0004)
theme(F(1088), DUR - 0.25, 0.65)
place(music, ks(R, 1.0, 0.997, 0.6), DUR - 0.9, 0.4)
music *= env(N, 0.005, 0.15)
sf.write('work/music.wav', music.astype(np.float32), SR)

# ---------------- sfx (cue table, frames from work/timing.txt) ----------------
sfx = np.zeros(N)
def burn(t0, d, g=1.0): place(sfx, roar(d), t0, 0.55 * g); place(sfx, crackle(d, int(36 * d)), t0, 0.45 * g)
burn(0.0, 3.0)                                                     # hook: the probe burning
place(sfx, whoosh(0.4), F(74), 0.6)
place(sfx, whoosh(0.5), F(78), 0.5); place(sfx, whoosh(0.5, False), F(84), 0.5)   # rulers fly in
place(sfx, thunk(240, 0.3) * 1.2, F(108)); place(sfx, hit() * 0.5, F(108), 0.6); place(sfx, sparkles(1.0, 9), F(110), 0.5)
place(sfx, whoosh(0.35), F(134), 0.5)
place(sfx, pop(), F(151), 0.6); place(sfx, kaching(), F(181), 0.9); place(sfx, coins(1.2), F(186), 0.5)
place(sfx, whoosh(0.5), F(224), 0.6); place(sfx, hiss(2.2, 0.3), F(232), 0.5)
for i in range(3): place(sfx, tick() * 2, F(250 + i * 14), 0.6)   # panel unfolding clicks
place(sfx, tick() * 2.5, F(292), 0.8)
place(sfx, whoosh(0.4), F(316), 0.5); place(sfx, ting(1568, 0.9), F(342), 0.4)
place(sfx, whoosh(0.8, False), F(381), 0.6); place(sfx, pop(), F(398), 0.5); place(sfx, pop(), F(412), 0.5)
place(sfx, whoosh(0.3), F(433), 0.45); place(sfx, paper(), F(448), 0.6); place(sfx, pop(), F(458), 0.4)
place(sfx, whoosh(0.3), F(489), 0.45); place(sfx, blip(1200), F(518), 0.5); place(sfx, ting(2093, 0.6), F(521), 0.3)
place(sfx, whoosh(0.4), F(549), 0.5)
for i in range(8): place(sfx, blip(900 + i * 60), F(556 + i * 3), 0.25)   # planned path appears
for a in (578, 588, 600): place(sfx, hiss(0.25, 0.5), F(a), 0.7)      # tiny thruster pushes
place(sfx, sweep(520, 260, 1.6) * 0.5, F(594), 0.5)                   # actual path drifts away
place(sfx, pop(), F(624), 0.6); place(sfx, thunk(160, 0.3), F(625), 0.8); place(sfx, beep(180, 0.45), F(628), 0.35)
place(sfx, whoosh(0.3), F(661), 0.45); place(sfx, whistle([784, 988, 1175, 988, 784, 0, 880, 1047, 880, 784]), F(667), 0.75)
place(sfx, whoosh(0.6), F(706), 0.6); place(sfx, sweep(120, 220, 2.4) * 0.4, F(712), 0.4)
place(sfx, whoosh(0.4), F(770), 0.5); place(sfx, blip(1400), F(781), 0.4); place(sfx, pop(), F(793), 0.5)
place(sfx, blip(700), F(839), 0.45); place(sfx, pop(), F(850), 0.6)
for i in range(7): place(sfx, beep(880 if i % 2 == 0 else 660, 0.12), F(852) + i * 0.24, 0.35)   # altitude alarm
place(sfx, thunk(90, 0.4) * 1.1, F(864))
burn(F(898), 2.2, 1.2); place(sfx, thunder(1.8, 0.8), F(900), 0.6)
place(sfx, glitch(0.3), F(953), 0.5); place(sfx, tone(1000, 1.3) * 0.25, F(956), 0.45)        # flatline
place(sfx, whoosh(0.5), F(988), 0.55)
for i in range(9): place(sfx, whoosh(0.9, False) * 0.6, F(994 + i * 5.5), 0.45)              # pieces streaking
place(sfx, pop(), F(1054), 0.9); place(sfx, crackle(1.2, 70), F(1055), 0.7); place(sfx, sparkles(1.6, 10), F(1056), 0.6)
place(sfx, pop(), F(1061), 0.6); place(sfx, pop(), F(1068), 0.5)
place(sfx, trombone(), F(1064), 0.6)                                                           # deadpan
place(sfx, whoosh(0.4), F(1084), 0.5); place(sfx, bell(1760, 0.8), F(1100), 0.3); place(sfx, tick() * 2, F(1094), 0.5)
place(sfx, whoosh(0.4), F(1150), 0.5); burn(F(1152), DUR - F(1152) + 0.05, 0.9)              # loop: burning again, runs into frame 0
sf.write('work/sfx.wav', sfx.astype(np.float32), SR)
print('stems ok', round(DUR, 2), 's')
