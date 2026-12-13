"""Original cues for the Atlas. Render at 48 kHz directly into the audio encoder."""

import numpy as np
import sys
from pathlib import Path
import subprocess as sp

sr = 48000
pi = np.pi
for idx, (film, length) in enumerate(
    [
        ("investments", 24),
        ("industries", 22),
        ("cities", 24),
        ("poland", 22),
        ("ai", 134),
    ]
):
    if len(sys.argv) > 1 and film != sys.argv[1]:
        continue
    r = np.random.default_rng(116 + idx)
    buf = np.zeros((sr * length, 2), np.float64)

    def place(at, x, pan=0):
        a = int(sr * at)
        b = min(a + len(x), len(buf))
        if a >= b:
            return
        buf[a:b] += x[: b - a, None] * np.sqrt([0.5 - 0.46 * pan, 0.5 + 0.46 * pan])

    def note(at, key, vol, kind, pan=0):
        t = np.arange(int(sr * (4 if kind == "pad" else 2.8))) / sr
        f = 440 * 2 ** ((key - 69) / 12)
        phase = 2 * pi * f * t
        if kind == "pad":
            env = np.minimum(t / 0.43, 1) ** 1.5 * np.maximum(0, (4 - t) / 4) ** 1.45
            x = env * (
                np.sin(phase)
                + 0.45 * np.sin(phase * 1.003)
                + 0.21 * np.sin(phase * 2.002)
            )
        else:
            x = np.zeros(len(t))
            for n, (part, v) in enumerate(
                [(1, 1), (2.003, 0.43), (3.005, 0.19), (4.008, 0.08), (5.014, 0.06)]
            ):
                x += (
                    np.sin(phase * part + (idx == 1) * np.exp(-22 * t) * 0.65)
                    * v
                    * np.exp(-(1.8 + n * 1.6) * t)
                )
            x *= 1 - np.exp(-140 * t)
            if kind == "bell":
                x += np.sin(phase * 2.77) * np.exp(-5 * t) * 0.26
        place(at, x * vol, pan)

    def noise(at, level, d, pan=0):
        x = r.normal(size=int(sr * d))
        x = np.convolve(x, np.hanning(12) / 6, "same")
        x = x - np.roll(x, 22)
        place(at, level * x * np.sin(np.linspace(0, pi, len(x))) ** 2, pan)

    def hit(at, vol):
        t = np.arange(sr // 2) / sr
        place(
            at,
            vol
            * np.sin(2 * pi * (51 * t + 1.6 * (1 - np.exp(-35 * t))))
            * np.exp(-10 * t)
            * (1 - np.exp(-200 * t)),
        )

    root = [38, 41, 43, 36, 38][idx]
    progression = [
        [0, -2, -5, -7, -5, -2, 0, 3, -5, -2, 0, 0],
        [0, 5, 0, -2, 5, 0, -3, 5, -2, 0, 0],
        [0, 5, 7, 0, -2, 5, 7, 9, 5, 7, 0, 0],
        [0, -3, 5, 0, -3, -5, 0, 5, -5, 0, 0],
        [0, 0, -5, -5, 3, 3, -2, -2, 0, -5, 3, -2, -5, -2, 0, 3, -5, -2, 3, -2, 0, 0],
    ][idx]
    motif = [
        [24, 31, 34, 38, 36, 31],
        [36, 31, 26, 24, 19, 26],
        [28, 31, 38, 36, 31, 28],
        [31, 34, 38, 41, 36, 31],
        [24, 31, 38, 34, 41, 38],
    ][idx]
    if film == "ai":
        progression = [
            0,
            0,
            -5,
            -5,
            3,
            -2,
            0,
            0,
            3,
            -2,
            -5,
            -5,
            0,
            3,
            7,
            5,
            -2,
            -2,
            0,
            3,
            -5,
            -2,
            3,
            -2,
            0,
            0,
            -5,
            3,
            7,
            5,
            0,
            -2,
            -5,
            3,
            -2,
            0,
            0,
            3,
            -2,
            -5,
            0,
            3,
            -5,
            -2,
            0,
            -5,
            3,
            -2,
            -5,
            -2,
            0,
            0,
        ]
        progression.extend([3, -2, -5, -5, 0, 3, -2, -5, 3, -2, 7, 5, -2, 0, 0])
    for j, bass in enumerate(progression):
        a = j * 2
        if a >= length - 1:
            break
        k = root + bass
        for off, pan, v in [
            (0, 0, 0.128),
            (12, -0.2, 0.056),
            (19, 0.48, 0.055),
            (26, -0.66, 0.034),
        ]:
            note(a, k + off, v, "pad", pan)
        if film == "ai" and 12 <= a < 36:
            for n, pitch in enumerate([24, 31, 38]):
                note(
                    a + 0.5 * n,
                    k + pitch,
                    0.066,
                    "bell" if a < 24 else "key",
                    0.45 * n - 0.5,
                )
            if a < 16:
                for n in range(8):
                    noise(a + n * 0.25, 0.072, 0.044, 0.46 * n / 8)
            continue
        if idx != 1 and a < length - 3:
            hit(a, 0.212)
            hit(a + 1.25, 0.092)
            for beat in [0.25, 0.75, 1, 1.75]:
                noise(
                    a + beat,
                    0.025 if beat != 1 else 0.043,
                    0.061 if beat != 1 else 0.105,
                    0.44,
                )
        if a < length - 3:
            for n, off in enumerate([0.0, 0.375, 0.75, 1, 1.5, 1.75]):
                if (idx == 1 and n in (1, 3, 5)) or (n % 3 and (j + n) % 4 == 2):
                    continue
                pitch = k + motif[(n + (j % 3) * 2) % 6]
                note(
                    a + off,
                    pitch,
                    0.095 if n == 0 else 0.058,
                    "bell" if idx == 1 else "key",
                    (-1) ** n * 0.44,
                )
        if j % 2 == 0 and a < length - 3:
            note(a, k + 12, 0.13, "key")
    for mark in [
        [4.5, 9.5, 14.5, 20.5],
        [4, 8, 12, 16, 19],
        [4, 8.8, 12.8, 16, 21],
        [4, 8.8, 12.8, 15.5, 19],
        [
            0.65,
            4,
            12,
            16,
            20,
            24,
            28,
            32,
            36,
            40,
            44,
            48,
            56,
            60,
            64,
            70,
            77,
            80,
            88,
            94,
            101,
            107,
            113,
            121,
            131,
        ],
    ][idx]:
        noise(mark - 0.52, 0.075, 0.73, -0.28)
        note(mark, root + 43, 0.068, "bell", 0.18)
        hit(mark, 0.195)
        if idx >= 2 and mark in (8.8, 12.8):
            noise(mark - 0.13, 0.14, 0.037)
            note(mark - 0.1, root + 36, 0.07, "key")
    for delay, v in [(0.181, 0.14), (0.38, 0.09), (0.51, 0.058), (0.72, 0.04)]:
        m = int(delay * sr)
        buf[m:] += buf[:-m, ::-1] * v
    end = length - 3
    for i, n in enumerate([12, 19, 26, 36]):
        note(end + i * 0.085, root + n, 0.105, "key", i * 0.26 - 0.4)
    buf *= np.clip((length - np.arange(len(buf)) / sr) / 1.07, 0, 1)[:, None]
    target = "Films/" + film + "/assets/score.wav"
    Path(target).parent.mkdir(parents=True,exist_ok=True)
    sp.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "f32le",
            "-ar",
            str(sr),
            "-ac",
            "2",
            "-i",
            "-",
            "-af",
            "loudnorm=I=-17:TP=-1.8:LRA=8",
            "-ar",
            str(sr),
            "-c:a",
            "pcm_s16le",
            target,
        ],
        input=buf.astype("<f4").tobytes(),
        check=True,
    )
