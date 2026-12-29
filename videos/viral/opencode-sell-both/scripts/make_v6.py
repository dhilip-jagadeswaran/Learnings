#!/usr/bin/env python3
"""One-off: turn the copied V5 voice.py and scene.js into V6 (shared drawing helpers kept, new lines and scenes)."""
import re
from pathlib import Path
R = Path(__file__).resolve().parent

v = (R / "voice.py").read_text()
lines = '''LINES = [
    ("hook", "Forty five minutes gone. Your AI did nothing!", .25, "+6%"),
    ("prob", "It had one question, and you were at lunch.", .3, "+5%"),
    ("name", "So developers use this. It's called OpenCode.", .35, "+4%"),
    ("what", "It's an AI that writes code, on your own laptop. Free, and open source.", .3, "+5%"),
    ("git", "Look at its GitHub. Over two hundred thousand stars.", .4, "+4%"),
    ("best", "Now the fun part. It fits in your pocket.", .35, "+4%"),
    ("link", "Run one command, scan the code, and your phone is linked.", .3, "+5%"),
    ("allow", "Now it asks, and you just tap allow.", .35, "+4%"),
    ("call", "Hands full of pizza? Just call it.", .55, "+4%"),
    ("ai", "I want to change one file. Okay?", .25, "+4%"),
    ("yes", "Yes. Allow it once.", .5, "+3%"),
    ("done", "Done. All fifteen tests pass.", .5, "+4%"),
    ("risk", "But can a stranger get in? The code works once, and dies in five minutes.", .35, "+5%"),
    ("catch", "One catch. Your laptop must stay awake.", .35, "+4%"),
    ("cta", "Comment pocket, and I'll send you the GitHub link and the setup.", .25, "+5%"),
    ("send", "Send this to a friend who codes with AI.", .6, "+4%"),
]
AI = {"ai", "done"}  # second voice'''
v = re.sub(r"LINES = \[.*?\n\]", lambda _: lines, v, flags=re.S)
v = v.replace("async def say(name, text, rate):", "async def say(name, text, rate, voice):").replace("Communicate(text, VOICE,", "Communicate(text, voice,")
v = v.replace('say(f"s{n:02}", x[1], x[3])', 'say(f"s{n:02}", x[1], x[3], "en-US-AvaNeural" if x[0] in AI else VOICE)')
(R / "voice.py").write_text(v)

s = (R / "scene.js").read_text()
head, rest = s.split("// ---------- scenes\n")
hook = re.search(r"function hook\(t\) \{.*?\n\}\n", rest, re.S).group(0)
head = head.replace("// Dark or light: one unanswered question.", "// OpenCode, the answer: the problem first, then the product.")
head = head.replace('label = "Your website"', 'label = "Your AI\'s work"')
head = head.replace('const w = (id, n) => S[id][n];', 'const w = (id, n) => S[id][n], env = await (await fetch("/env.json")).json(), amp = t => env[clamp(Math.round(t * 16000 / 266), 0, env.length - 1)] || 0;\nconst pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [wordmark, github] = await Promise.all(["/media/wordmark.png", "/media/github.png"].map(pic));')
cuts = '''const T = { zero: w("hook", 6) - .05, prob: w("prob", 0) - .1, one: w("prob", 2) - .05, note: w("prob", 8) - .05, name: w("name", 0) - .12, logo: w("name", 6) - .06, what: w("what", 0) - .1, code: w("what", 4) - .05, free: w("what", 10) - .06, open: w("what", 12) - .06,
  git: w("git", 0) - .1, stars: w("git", 4) - .06, best: w("best", 0) - .12, fly: w("best", 3) + .1, pocket: w("best", 8) - .12, link: w("link", 0) - .1, scan: w("link", 3) - .05, linked: w("link", 10) - .05, allow: w("allow", 0) - .1, tap: w("allow", 6) + .02,
  call: w("call", 0) - .1, ring: w("call", 4) - .08, ai: w("ai", 0) - .3, yes: w("yes", 0) - .08, done: w("done", 0) - .1, risk: w("risk", 0) - .12, code2: w("risk", 6) - .08, dies: w("risk", 11) - .04, catch: w("catch", 0) - .1, sleep: w("catch", 6) + .35, cta: w("cta", 0) - .1, key: w("cta", 1) - .05, dm: w("cta", 3) - .06, send: w("send", 0) - .1, wait: w("send", 5) - .05, loop: END - .3 };
const CUTS = [T.prob, T.name, T.what, T.git, T.best, T.link, T.allow, T.call, T.ring, T.ai, T.yes, T.done, T.risk, T.code2, T.catch, T.cta, T.send, T.loop];'''
i = head.index("const T = {"); j = head.index("CUTS = ["); j = head.index("\n", j)
head = head[:i] + cuts + head[j:]
(R / "scene.js").write_text(head + "// ---------- scenes\n" + hook + (R / "scenes-v6.js").read_text())
print("ok")
