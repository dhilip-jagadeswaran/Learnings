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
    ("hook", "Why is your download stuck at ninety-nine percent?", .22, "+8%"),
    ("what", "It's a torrent. It lets you download big files from other people's computers.", .25, "+8%"),
    ("dl", "Watch. I want Ubuntu, so I click the torrent file.", .25, "+8%"),
    ("open", "It downloads in a second. I open it, my torrent app pops up, and I hit start.", .2, "+10%"),
    ("go", "And it's downloading! Six gigabytes. But no website is sending it. Strangers are!", .25, "+8%"),
    ("srv", "Normally, one server sends it to everyone. Too many people, and it slows down.", .3, "+8%"),
    ("cut", "A torrent cuts that file into over twenty-four thousand tiny pieces.", .3, "+7%"),
    ("list", "The torrent file you click has no Ubuntu inside. It's just a list of the pieces.", .3, "+8%"),
    ("ask", "So your app asks, who has these? And over a thousand strangers say, me!", .3, "+7%"),
    ("grab", "You grab one piece from him, one from her, and more from everyone, all at once.", .3, "+9%"),
    ("twist", "But here's the twist. You're sending pieces to other people too!", .3, "+7%"),
    ("leech", "Still downloading? You're a leecher. Got it all, and still sharing? You're a seeder.", .3, "+7%"),
    ("run", "And the guy who downloads and runs? Everybody hates him.", .3, "+8%"),
    ("fake", "What if a stranger sends junk? Every piece has a fingerprint. Wrong one? Trash!", .35, "+8%"),
    ("end", "So why ninety-nine percent? Usually, nobody online has your last piece.", .35, "+4%"),
    ("fix", "Then one seeder comes back, and boom! Done.", .4, "+6%"),
    ("cta", "So don't run. Seed! Comment torrent, and I'll send you the simple guide.", .6, "+7%"),
]
AI = set()
SAY = lambda s: s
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
    clips = await asyncio.gather(*(say(f"s{n:02}", SAY(x[1]), x[3], "en-US-AvaNeural" if x[0] in AI else VOICE) for n, x in enumerate(LINES)))
    for (name, text, gap, _), (pcm, got) in zip(LINES, clips):
        tokens = text.split()
        assert [re.sub(r"\W", "", SAY(x)) for x in tokens] == [re.sub(r"\W", "", x[0]) for x in got], (tokens, got)
        lines.append({"id": name, "start": round(t + max(0, got[0][1]), 3), "end": round(t + got[-1][2], 3),
                      "words": [{"w": tok, "t": round(t + max(0, a), 3)} for tok, (_, a, _) in zip(tokens, got)]})
        parts += [pcm, np.zeros(round(gap * RATE), np.float32)]
        t += len(pcm) / RATE + round(gap * RATE) / RATE
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", AUDIO / "voice.wav"],
                   input=np.concatenate(parts).tobytes(), check=True)
    (ROOT / "timeline.json").write_text(json.dumps({"fps": 30, "duration": round(t * 30) / 30, "lines": lines}, indent=1))
    print("duration", round(t, 2))


asyncio.run(main())
