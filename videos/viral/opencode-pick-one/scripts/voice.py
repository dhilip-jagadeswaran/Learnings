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
    ("hook", "Forty five minutes gone. Your AI did nothing!", .3, "+6%"),
    ("said", "You said, make my website. Then you went to lunch.", .25, "+5%"),
    ("ask", "But it had one question. Dark, or light?", .55, "+3%"),
    ("build", "See, this AI doesn't just chat. It builds, on your laptop.", .35, "+4%"),
    ("again", "Now, same lunch. But your phone is linked.", .3, "+4%"),
    ("buzz", "It buzzes. Dark, or light? You tap dark.", .45, "+3%"),
    ("eat", "You eat. It builds.", .7, "+0%"),
    ("back", "You walk back, and your website is ready to check.", .4, "+4%"),
    ("real", "This is the real app. You can even call it, and talk.", .4, "+4%"),
    ("awake", "Just keep your laptop awake, or it stops.", .45, "+4%"),
    ("cta", "So what's it called? Comment pocket, and I'll send you the setup.", .25, "+4%"),
    ("send", "Send this to a friend who only chats with AI.", .6, "+4%"),
]
VOICE = os.environ.get("REEL_VOICE", "en-US-AndrewNeural")
SLOTS = asyncio.Semaphore(4)


async def say(name, text, rate):
    f, words = AUDIO / f"{name}.mp3", []
    for attempt in range(9):
        try:
            words, data = [], b""
            async with SLOTS, asyncio.timeout(12):  # the service sometimes hangs; give up quickly and retry
                async for c in edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary").stream():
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
    clips = await asyncio.gather(*(say(f"s{n:02}", x[1], x[3]) for n, x in enumerate(LINES)))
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
