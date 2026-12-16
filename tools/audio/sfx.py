# Synthesises every SFX and the music loop. Original sounds, no samples.
import numpy as np, subprocess, sys, os, wave
SR = 44100
OUT = sys.argv[1]
rng = np.random.default_rng(3)

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: e *= np.exp(-np.arange(n) / (r * SR))
    return e
def bell(f, d=0.6, r=0.25, amp=0.5):
    x = t(d); s = np.sin(2*np.pi*f*x) + 0.35*np.sin(2*np.pi*2*f*x) + 0.12*np.sin(2*np.pi*3.01*f*x)
    return amp * s * env(len(x), 0.003, r)
def sweep(f0, f1, d, amp=0.5, shape='sin'):
    x = t(d); f = np.geomspace(f0, f1, len(x)); ph = 2*np.pi*np.cumsum(f)/SR
    s = np.sin(ph) if shape == 'sin' else 2/np.pi*np.arcsin(np.sin(ph))
    return amp * s
def noise(d, amp=0.3): return amp * rng.uniform(-1, 1, int(SR*d))
def lowpass(s, k=8): return np.convolve(s, np.ones(k)/k, mode='same')
def mix(*parts):
    n = max(off_len for off_len in (int(o*SR)+len(p) for o, p in parts))
    out = np.zeros(n)
    for o, p in parts: i = int(o*SR); out[i:i+len(p)] += p
    return out
def note(name):
    names = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
    n, octv = name[:-1], int(name[-1]); return 440 * 2 ** ((names[n] + 12*(octv-4) - 9) / 12)

def write(name, s, peak=0.85):
    s = s / (np.max(np.abs(s)) + 1e-9) * peak
    fade = min(len(s), int(0.004*SR)); s[-fade:] *= np.linspace(1, 0, fade)
    wav = f'/tmp/_{name}.wav'
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((s * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '96k', f'{OUT}/{name}.mp3'], check=True)
    os.remove(wav)

sfx = {
  'tap':     bell(1320, 0.12, 0.03, 0.6),
  'pop':     sweep(500, 1600, 0.07, 0.7) * env(int(0.07*SR), 0.002, 0.03) + lowpass(noise(0.07, 0.25)) * env(int(0.07*SR), 0.001, 0.01),
  'flip':    lowpass(noise(0.14, 0.6), 30) * np.sin(np.linspace(0, np.pi, int(0.14*SR))),
  'match':   mix((0, bell(note('C6'), 0.5)), (0.1, bell(note('E6'), 0.6)), (0.2, bell(note('G6'), 0.7))),
  'wrong':   mix((0, sweep(392, 370, 0.16, 0.4, 'tri') * env(int(0.16*SR), 0.01, 0.08)), (0.16, sweep(330, 300, 0.22, 0.4, 'tri') * env(int(0.22*SR), 0.01, 0.1))),
  'snap':    bell(note('G6'), 0.35, 0.09, 0.7) + bell(note('D7'), 0.35, 0.05, 0.25),
  'success': mix(*[(i*0.11, bell(note(n), 0.9, 0.35)) for i, n in enumerate(['C5','E5','G5','C6','E6','G6'])], (0.7, bell(note('C7'), 1.2, 0.5, 0.4))),
  'jump':    sweep(260, 820, 0.22, 0.6) * env(int(0.22*SR), 0.005, 0.15) * (1 + 0.3*np.sin(2*np.pi*28*t(0.22))),
  'star':    mix(*[(i*0.05, bell(f, 0.3, 0.07, 0.4)) for i, f in enumerate([2093, 2637, 3136, 4186])]),
  'click':   lowpass(noise(0.03, 0.9), 3) * env(int(0.03*SR), 0.0005, 0.006),
  'shutter': mix((0, lowpass(noise(0.05, 0.9), 4) * env(int(0.05*SR), 0.001, 0.012)), (0.09, lowpass(noise(0.06, 0.7), 6) * env(int(0.06*SR), 0.001, 0.02))),
  'splash':  mix(*[(rng.uniform(0, 0.5), sweep(rng.uniform(400, 900), rng.uniform(1200, 2200), 0.05, 0.35) * env(int(0.05*SR), 0.002, 0.02)) for _ in range(14)]),
  'scrub':   np.concatenate([lowpass(noise(0.09, 0.5), 3) * np.sin(np.linspace(0, np.pi, int(0.09*SR))) for _ in range(5)]),
  'whoosh':  lowpass(noise(0.35, 0.7), 60) * np.sin(np.linspace(0, np.pi, int(0.35*SR))) ** 2,
}
for k, v in sfx.items(): write(k, v)

# Music: gentle music-box loop, 16 bars at 96 bpm, C major pentatonic. Seamless: total length is exact bars.
bpm = 96; beat = 60 / bpm; bars = 16; L = bars * 4 * beat
music = np.zeros(int(L * SR) + SR)
melody = ['E5','G5','A5','G5','E5','D5','C5','D5', 'E5','G5','C6','A5','G5','E5','D5','E5',
          'G5','A5','C6','A5','G5','E5','G5','A5', 'G5','E5','D5','C5','D5','E5','C5','C5']
chords = [['C3','G3'], ['A2','E3'], ['F2','C3'], ['G2','D3']]
for i, n in enumerate(melody * 2):  # 64 half-beats = 16 bars of 2 notes per bar? -> 8th-like at 2 per beat
    s = bell(note(n), 1.2, 0.35, 0.28); o = int(i * 2 * beat * SR / 2)
    music[o:o+len(s)] += s
for b in range(bars):
    for n in chords[b % 4]:
        x = t(4 * beat); s = 0.12 * np.sin(2*np.pi*note(n)*x) * env(len(x), 0.08, 1.6)
        o = int(b * 4 * beat * SR); music[o:o+len(s)] += s
n = int(L * SR); tail = music[n:]; music = music[:n]; music[:len(tail)] += tail  # wrap the ring-out into the start
write('music', music, 0.6)
print('ok', len(sfx) + 1, 'files')
