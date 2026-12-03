# Level lock: music -16 dB and SFX -13 dB vs the voice gated RMS, SFX peaks <= 0.4x voice peak. Inputs: work/voice48.wav, work/music.wav, work/sfx.wav.
# Level lock: music = 50 % of the voice's gated RMS (-6 dB), SFX gated RMS <= 50 % with peaks <= 0.7x voice peak.
import numpy as np, soundfile as sf
SR = 48000
v, _ = sf.read('work/voice48.wav'); m, _ = sf.read('work/music.wav'); s, _ = sf.read('work/sfx.wav')
n = max(len(v), len(m), len(s)); pad = lambda x: np.pad(x, (0, n - len(x)))
v, m, s = pad(v), pad(m), pad(s)
def grms(x, th_db=-45):
    w = int(0.05 * SR); k = len(x) // w; r = np.sqrt(np.mean(x[: k * w].reshape(k, w) ** 2, axis=1) + 1e-12)
    g = r[20 * np.log10(r) > th_db]; return np.sqrt(np.mean(g ** 2)) if len(g) else 1e-6
vr = grms(v)
MK, SK = 10 ** (-16 / 20), 10 ** (-13 / 20)
for _ in range(12): m *= MK * vr / grms(m)   # gating shifts with gain, so iterate until it settles
for _ in range(4): s *= min(1.0, SK * vr / grms(s, -50)) if _ else SK * vr / grms(s, -50)
vp = np.max(np.abs(v)); sp = np.max(np.abs(s))
if sp > 0.4 * vp: s *= 0.4 * vp / sp
db = lambda a, b: 20 * np.log10(a / b)
print(f'music vs voice: {db(grms(m), vr):+.1f} dB | sfx vs voice: {db(grms(s, -50), vr):+.1f} dB | sfx peak/voice peak {np.max(np.abs(s)) / vp:.2f}')
mix = v + m + s
sf.write('work/mix.wav', mix.astype(np.float32), SR, subtype='FLOAT')
