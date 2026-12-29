#!/usr/bin/env python3
"""Edge-TTS voice, one clip per line -> _tmp/audio/voice.wav + timeline.json (word times)."""
import asyncio, json, os, re, subprocess
from pathlib import Path
import edge_tts
import numpy as np

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / "_tmp" / "audio"
RATE = 48000
# scene id, sentence, pause after it (seconds), speed
LINES = [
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
AI = {"ai", "done"}  # second voice
VOICE = os.environ.get("REEL_VOICE", "en-US-AndrewNeural")
SLOTS = asyncio.Semaphore(4)


async def say(name, text, rate, voice):
    f, words = AUDIO / f"{name}.mp3", []
    for attempt in range(9):
        try:
            words, data = [], b""
            async with SLOTS, asyncio.timeout(12):  # the service sometimes hangs; give up quickly and retry
                async for c in edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary").stream():
                    if c["type"] == "audio":
                        data += c["data"]
                    elif c["type"] == "WordBoundary":
                        words.append((c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7))
            f.write_bytes(data)
            break
        except Exception:
            if attempt == 8:
                raise
            await asyncio.sleep(1 + attempt)
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-"],
                                       capture_output=True, check=True).stdout, np.float32)
    loud = np.flatnonzero(np.abs(pcm) > .012)
    a, b = max(0, loud[0] - 960), min(len(pcm), loud[-1] + 4800)
    pcm = pcm * (.085 / np.sqrt(np.mean(pcm[a:b][np.abs(pcm[a:b]) > .012] ** 2)))  # same loudness for every line
    return pcm[a:b], [(w, s - a / RATE, e - a / RATE) for w, s, e in words]


async def main():
    lines, parts, t = [], [], 0.0
    clips = await asyncio.gather(*(say(f"s{n:02}", x[1], x[3], "en-US-AvaNeural" if x[0] in AI else VOICE) for n, x in enumerate(LINES)))
    for (name, text, gap, _), (pcm, got) in zip(LINES, clips):
        tokens = text.split()
        assert [re.sub(r"\W", "", x) for x in tokens] == [re.sub(r"\W", "", x[0]) for x in got], (tokens, got)
        lines.append({"id": name, "start": round(t + max(0, got[0][1]), 3), "end": round(t + got[-1][2], 3),
                      "words": [{"w": tok, "t": round(t + max(0, a), 3)} for tok, (_, a, _) in zip(tokens, got)]})
        parts += [pcm, np.zeros(round(gap * RATE), np.float32)]
        t += len(pcm) / RATE + round(gap * RATE) / RATE
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", AUDIO / "voice.wav"],
                   input=np.concatenate(parts).tobytes(), check=True)
    (ROOT / "timeline.json").write_text(json.dumps({"fps": 30, "duration": round(t * 30) / 30, "lines": lines}, indent=1))
    print("duration", round(t, 2))


asyncio.run(main())
