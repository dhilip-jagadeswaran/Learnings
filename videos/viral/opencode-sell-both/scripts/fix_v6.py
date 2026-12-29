#!/usr/bin/env python3
"""Second pass on scenes and the V6 sound cues. Safe to run once; it checks every edit."""
from pathlib import Path
R = Path(__file__).resolve().parent
p = R / "scene.js"; s = p.read_text()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
# the call shows the question while the AI asks it, then the answer while you give it
sub('await frame("mobile-portrait", Math.round(you ? lerp(80, 84, clamp((t - T.yes) / (T.done - T.yes))) : lerp(74, 80, clamp((t - T.ai) / (T.yes - T.ai)))))', 'await frame("mobile-portrait", 90)')
sub('card(img, [40, 440, 980, 600], 540, 610, 920, k, 0);', 'card(img, you ? [70, 600, 950, 230] : [70, 600, 950, 140], 540, you ? 640 : 620, 960, k, 0);')
sub('const h = 18 + 135 * a', 'const h = 18 + 210 * a'); sub('540 + (i - 8) * 50 - 14, 1010 - h / 2', '540 + (i - 8) * 50 - 14, 930 - h / 2')
sub('sticker(you ? 850 : 260, 330,', 'sticker(you ? 850 : 270, 420,')
# room for two caption lines
sub('[T.risk, () => risk(t)]', '[T.risk, () => risk(t), t >= T.code2]'); sub('[T.link, () => link(t)]', '[T.link, () => link(t), 1]')
sub('sticker(540, 1025, pop(t, T.code2 + .1)', 'sticker(540, 1010, pop(t, T.code2 + .1)')
sub('c.font = "700 62px Mono"', 'c.font = "700 57px Mono"'); sub('900, p, { back: PINE });\n  if (t > T.done', '900, p, { back: PINE });\n  if (t > T.done'); sub('bar(540, 1050, 900, p, { back: PINE });', 'bar(540, 1030, 900, p, { back: PINE });')
p.write_text(s)

m = R / "mix.py"; s = m.read_text()
a, b = s.index("NOTHING, BUILD, STOP"), s.index("bed *= 10 ** ((-26")
s = s[:a] + '''NOTHING, LOGO, SLEEP = w("hook", 7) - .05, w("name", 6) - .06, w("catch", 6) + .35
ticks(0, NOTHING - .1, .11); ticks(w("prob", 0), w("name", 0) - .1, .3)
marimba(LOGO, w("call", 4) - .1); marimba(w("done", 0) - .05, w("risk", 0) - .12)
ticks(w("risk", 0), w("risk", 6) - .1, .3); ticks(w("risk", 6), w("risk", 11) - .1, .13); marimba(w("catch", 0) - .1, SLEEP); marimba(w("cta", 0) - .1, END - .3)
''' + s[b:]
a, b = s.index("x = np.arange(round(.3 * RATE))"), s.index("I, SOFT, D =")
s = s[:a] + '''# the AI is heard through a phone line
line = decode(AUDIO / "voice.wav", "highpass=f=300,lowpass=f=4200,equalizer=f=1700:width_type=h:width=1500:g=3,acompressor=threshold=-20dB:ratio=3")[:N]
for i in ("ai", "done"):
    a, b = round((L[i]["start"] - .06) * RATE), round((L[i]["end"] + .2) * RATE); r = lambda x: np.sqrt(np.mean(x[a:b] ** 2))
    mix[a:b] += line[a:b] * r(voice) / r(line) - voice[a:b]
x = np.arange(round(.42 * RATE)) / RATE   # ringing
burr = (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)) * .08 * np.minimum(1, np.minimum(x, x[-1] - x) / .02)
add(w("call", 6) + .3, burr, 0, mix)
for i, f in enumerate((392, 523, 659)): add(w("link", 10) - .05 + i * .07, tone(f, .45, 8, [(1, .16), (2, .04)]), 0, mix)   # linked
for i, f in enumerate((523, 659, 784, 1047)): add(LOGO + i * .06, tone(f, .8, 5, [(1, .15), (2, .05)]), 0, mix)            # the name
for i in range(12): add(w("git", 4) + i * .06, tone(523 * 1.06 ** i, .2, 14, [(1, .11), (2, .03)]), .3 * (-1) ** i, mix)       # stars counting
for i, f in enumerate((523, 392, 294, 196)): add(SLEEP + i * .09, tone(f, .4, 7, [(1, .2), (2, .05)]), 0, mix)               # falls asleep

''' + s[b:]
a, b = s.index("cues = ["), s.index("for t, name, db in cues:")
s = s[:a] + '''cues = [
    (w("hook", 1) + .25, SOFT, -11), (NOTHING, I, -6), (w("prob", 0) - .1, W, -13), (w("prob", 2) - .05, Q, -9), (w("prob", 8) - .05, SOFT, -7), (w("name", 0) - .12, W, -11), *[(w("name", 0) + i * .07, T, -16) for i in range(14)], (LOGO, I, -5),
    (w("what", 0) - .1, W, -13), *[(w("what", 4) + i * .07, T, -16) for i in range(16)], (w("what", 10) - .06, P, -8), (w("what", 12) - .06, P, -8), (w("git", 0) - .1, W, -12), (w("git", 4) - .06, SOFT, -8), (w("git", 8), D, -8),
    (w("best", 0) - .12, W, -12), (w("best", 3) + .1, W, -8), (w("best", 8) - .12, SOFT, -6), (w("link", 0) - .1, P, -12), *[(w("link", 0) + i * .055, T, -14) for i in range(14)], (w("link", 3) - .05, P, -11), (w("link", 10) - .05, D, -9),
    (w("allow", 0) - .1, W, -12), (w("allow", 2) - .06, P, -10), (w("allow", 6) + .02, K, -5), (w("call", 0) - .1, SOFT, -9), (w("call", 4) - .08, W, -10), (w("call", 5), K, -6), (w("ai", 0) - .3, P, -8),
    (w("yes", 0) - .08, P, -10), (w("done", 0) - .1, W, -11), (w("done", 0) + .65, D, -6), (w("risk", 0) - .12, I, -7), (w("risk", 6) - .08, W, -11), (w("risk", 9) - .05, P, -10), (w("risk", 11) - .04, I, -6),
    (w("catch", 0) - .1, W, -12), (w("catch", 3) - .05, P, -11), (SLEEP + .1, I, -10), (w("cta", 0) - .1, W, -12), *[(w("cta", 1) - .05 + i * .065, K, -12) for i in range(6)], (w("cta", 1) + .42, P, -9), (w("cta", 7) - .06, D, -11), (w("cta", 11) - .06, D, -11),
    (w("send", 0) - .1, W, -12), (w("send", 3) - .1, P, -11), *[(w("send", 5) - .05 + i * .14, P, -12) for i in range(3)], (END - .3, SOFT, -10),
]
''' + s[b:]
m.write_text(s); print("ok")
