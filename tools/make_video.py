#!/usr/bin/env python3
"""One command per stage for a video folder (videos/<name>/).

  python3 tools/make_video.py videos/<name> prep            # voice -> work/voice16/48.wav, word timing, captions, timing table
  python3 tools/make_video.py videos/<name> stills 0,40,120  # render a few frames + contact sheet (videos/<name>/stills/sheet.jpg)
  python3 tools/make_video.py videos/<name> render          # all frames (resumable) -> videos/<name>/frames/
  python3 tools/make_video.py videos/<name> sound           # audio.py -> music/sfx, mix.py level lock, loudness -> work/final_audio.wav
  python3 tools/make_video.py videos/<name> final           # encode out/<name>.mp4 with captions + QA (freeze/black/loudness + qa sheet)
  python3 tools/make_video.py videos/<name> all             # prep, render, sound, final

A video folder holds: video.json, script.txt (spoken text, exactly as recorded), script_rom.txt (Hindi only),
the voiceover (video.json "voice"), story.js (timeline), audio.py (music + SFX cue table).
"""
import json, os, re, shutil, subprocess, sys, time, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.path.join(ROOT, 'engine'); TOOLS = os.path.join(ROOT, 'tools'); FONTS = os.path.join(ENGINE, 'web', 'fonts')
PORT = int(os.environ.get('PORT', 8770))

def run(cmd, cwd=None, check=True, quiet=False):
    print('$', ' '.join(cmd) if isinstance(cmd, list) else cmd, flush=True)
    r = subprocess.run(cmd, cwd=cwd, capture_output=quiet, text=True)
    if check and r.returncode: sys.exit(f'failed: {cmd}\n{r.stderr if quiet else ""}')
    return r

def cfg(vd): return json.load(open(os.path.join(vd, 'video.json')))

def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return float(out.strip())

def total_frames(vd):
    c = cfg(vd); return round(duration(os.path.join(vd, 'work', 'voice48.wav')) * c.get('fps', 25))

def prep(vd):
    c = cfg(vd); os.makedirs(os.path.join(vd, 'work'), exist_ok=True); voice = os.path.join(vd, c['voice'])
    run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', os.path.join(vd, 'work', 'voice16.wav')])
    run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ar', '48000', '-ac', '1', os.path.join(vd, 'work', 'voice48.wav')])
    if os.path.exists(os.path.join(vd, 'words.json')):
        shutil.copy(os.path.join(vd, 'words.json'), os.path.join(vd, 'work', 'words.json')); print('using curated words.json')
    else:
        run([sys.executable, os.path.join(TOOLS, 'timing_hi.py' if c.get('lang') == 'hi' else 'align_en.py')], cwd=vd)
    run([sys.executable, os.path.join(TOOLS, 'captions.py')], cwd=vd)
    W = json.load(open(os.path.join(vd, 'work', 'words.json'))); fps = c.get('fps', 25)
    with open(os.path.join(vd, 'work', 'timing.txt'), 'w') as fh:
        for i, (w, a, b) in enumerate(W): fh.write(f'{i:4d}  f{round(a * fps):5d}  {a:6.2f}s  {w}\n')
    print(f'\nTOTAL = {total_frames(vd)} frames at {fps} fps  (set export const TOTAL in story.js)\nword timing table: {vd}/work/timing.txt')

def server_up():
    try: urllib.request.urlopen(f'http://127.0.0.1:{PORT}/web/index.html', timeout=2); return True
    except Exception: return False

def ensure_engine(vd):
    shutil.copy(os.path.join(vd, 'story.js'), os.path.join(ENGINE, 'web', 'story.js'))
    if not os.path.exists(os.path.join(ENGINE, 'node_modules', 'three')): run(['npm', 'install'], cwd=ENGINE)
    if not server_up():
        subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ENGINE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(20):
            if server_up(): break
            time.sleep(0.5)

def stills(vd, spec, tag='a'):
    ensure_engine(vd); out = os.path.join(vd, 'stills', tag)
    shutil.rmtree(out, ignore_errors=True)
    run(['node', os.path.join(ENGINE, 'render.cjs'), out, spec], cwd=ENGINE)
    run([sys.executable, os.path.join(ENGINE, 'sheet.py'), out, os.path.join(vd, 'stills', f'sheet_{tag}.jpg'), '7'])
    print(f'look at {vd}/stills/sheet_{tag}.jpg before the full render')

def render(vd):
    ensure_engine(vd); n = total_frames(vd)
    env = dict(os.environ, RESUME='1', PORT=str(PORT))
    r = subprocess.run(['node', os.path.join(ENGINE, 'render.cjs'), os.path.join(vd, 'frames'), f'0-{n - 1}'], cwd=ENGINE, env=env)
    if r.returncode: sys.exit('render failed')

def lufs(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', out)[-1]); return I, P

def sound(vd):
    run([sys.executable, 'audio.py'], cwd=vd)
    run([sys.executable, os.path.join(TOOLS, 'mix.py')], cwd=vd)
    mix = os.path.join(vd, 'work', 'mix.wav'); fin = os.path.join(vd, 'work', 'final_audio.wav')
    I0, _ = lufs(mix); g = -14 - I0 + 0.8
    for _ in range(6):
        run(['ffmpeg', '-v', 'error', '-y', '-i', mix, '-af', f'volume={g:.2f}dB,alimiter=limit=0.74:level=false:attack=0.5:release=50,aresample=48000', '-c:a', 'pcm_s16le', fin])
        I, P = lufs(fin); print(f'gain {g:+.2f} dB -> {I} LUFS, true peak {P} dBFS')
        if abs(I + 14) <= 0.4: break
        g += 1.8 * (-14 - I)
    print('final audio:', fin)

def final(vd):
    name = os.path.basename(os.path.normpath(vd)); os.makedirs(os.path.join(vd, 'out'), exist_ok=True)
    out = os.path.join(vd, 'out', f'{name}.mp4'); tmp = out[:-4] + '_tmp.mp4'
    ass = os.path.join(vd, 'work', 'captions.ass').replace(':', r'\:')
    vf = f"scale=1080:1920:flags=lanczos,ass={ass}:fontsdir={FONTS}"
    run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(cfg(vd).get('fps', 25)), '-i', os.path.join(vd, 'frames', 'f%04d.jpg'), '-i', os.path.join(vd, 'work', 'final_audio.wav'),
         '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp])
    os.replace(tmp, out)
    qa = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out, '-vf', 'freezedetect=n=0.002:d=0.4,blackdetect=d=0.1:pix_th=0.05', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    bad = re.findall(r'(freeze_start: [\d.]+|black_start:[\d.]+)', qa)
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', qa); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', qa)
    print(f'\nQA  loudness {I[-1] if I else "?"} LUFS, true peak {P[-1] if P else "?"} dBFS')
    print('QA  frozen/black spans:', bad or 'none')
    d = duration(out); qd = os.path.join(vd, 'work', 'qa'); shutil.rmtree(qd, ignore_errors=True); os.makedirs(qd)
    for i in range(24):
        t = 0.2 + i * (d - 0.4) / 23
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', out, '-frames:v', '1', '-vf', 'scale=270:480', os.path.join(qd, f'q{i:02d}.jpg')])
    run([sys.executable, os.path.join(ENGINE, 'sheet.py'), qd, os.path.join(vd, 'work', 'qa_sheet.jpg'), '8'])
    print('video:', out, f'({d:.2f} s)\nQA sheet:', os.path.join(vd, 'work', 'qa_sheet.jpg'))
    if bad: print('FIX: give the frozen spans camera drift / motion, re-render those frames, run final again')

if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    vd, step = os.path.abspath(sys.argv[1]), sys.argv[2]
    if step == 'prep': prep(vd)
    elif step == 'stills': stills(vd, sys.argv[3] if len(sys.argv) > 3 else '0', sys.argv[4] if len(sys.argv) > 4 else 'a')
    elif step == 'render': render(vd)
    elif step == 'sound': sound(vd)
    elif step == 'final': final(vd)
    elif step == 'all': prep(vd); render(vd); sound(vd); final(vd)
    else: sys.exit(__doc__)
