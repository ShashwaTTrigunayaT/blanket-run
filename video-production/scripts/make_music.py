"""Synthesize a soft, original ambient music bed and subtle SFX (vectorized)."""
import os
import wave
import numpy as np

SR = 44100
OUT = os.path.join("public", "audio")
os.makedirs(OUT, exist_ok=True)


def write_wav(name, arr, stereo=False):
    path = os.path.join(OUT, name)
    arr = np.asarray(arr, dtype=np.float64)
    peak = max(1e-9, float(np.max(np.abs(arr))))
    if peak > 0.9:
        arr = arr * (0.9 / peak)
    data = (np.clip(arr, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2 if stereo else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        if stereo:
            w.writeframes(np.stack([data, data], axis=1).tobytes())
        else:
            w.writeframes(data.tobytes())
    print(name, round(len(arr) / SR, 2), "s")


def env(t, attack, release, dur):
    e = np.ones_like(t)
    e = np.minimum(e, np.clip(t / attack, 0, 1))
    e = np.minimum(e, np.clip((dur - t) / release, 0, 1))
    return e


def music_bed(duration=178.0):
    t = np.arange(int(SR * duration)) / SR
    # slow chord progression (D minor 9 -> Bb major -> F major -> C add9)
    chords = [
        [73.42, 146.83, 220.0, 261.63, 329.63],
        [58.27, 116.54, 174.61, 233.08, 293.66],
        [87.31, 174.61, 220.0, 261.63, 349.23],
        [65.41, 130.81, 196.0, 246.94, 293.66],
    ]
    seg = duration / len(chords)
    out = np.zeros_like(t)
    for idx, chord in enumerate(chords):
        start = idx * seg
        end = duration if idx == len(chords) - 1 else (idx + 1) * seg
        mask = (t >= start) & (t < end)
        tt = t[mask]
        local = tt - start
        swell = np.minimum(1.0, local / 5.0) * np.minimum(1.0, (seg - local) / 5.0)
        v = np.zeros_like(tt)
        for k, freq in enumerate(chord):
            amp = (0.11 if k == 0 else 0.055) * swell
            v += amp * np.sin(2 * np.pi * freq * tt + k * 0.7)
            v += amp * 0.35 * np.sin(2 * np.pi * freq * 1.003 * tt + k)
            v *= (0.92 + 0.08 * np.sin(2 * np.pi * (0.11 + k * 0.03) * tt))
        v += 0.012 * swell * np.sin(2 * np.pi * 880.0 * tt + np.sin(tt * 0.4))
        out[mask] = v
    out *= env(t, 3.0, 4.0, duration)
    return out


def ambience(duration=10.0):
    rng = np.random.default_rng(11)
    n = int(SR * duration)
    t = np.arange(n) / SR
    white = rng.uniform(-1, 1, n)
    # simple one-pole lowpass
    lp = np.empty(n)
    acc = 0.0
    for i in range(n):
        acc += 0.02 * (white[i] - acc)
        lp[i] = acc
    wind = lp * (0.5 + 0.5 * np.sin(2 * np.pi * 0.09 * t + 1.2)) * 0.55
    return wind * env(t, 2.5, 3.0, duration)


def chime(freq=1046.5, duration=1.4):
    t = np.arange(int(SR * duration)) / SR
    e = np.exp(-4.5 * t)
    return e * (0.4 * np.sin(2 * np.pi * freq * t) + 0.18 * np.sin(2 * np.pi * freq * 2.0 * t))


def whoosh(duration=0.9):
    rng = np.random.default_rng(5)
    n = int(SR * duration)
    t = np.arange(n) / SR
    x = t / duration
    white = rng.uniform(-1, 1, n)
    lp = np.empty(n)
    acc = 0.0
    for i in range(n):
        a = 0.008 + 0.06 * x[i]
        acc += a * (white[i] - acc)
        lp[i] = acc
    return lp * np.sin(np.pi * x) ** 2 * 0.7


if __name__ == "__main__":
    write_wav("music_bed.wav", music_bed(178.0), stereo=True)
    write_wav("ambience_winter.wav", ambience(10.0), stereo=True)
    write_wav("chime.wav", chime())
    write_wav("whoosh.wav", whoosh())
