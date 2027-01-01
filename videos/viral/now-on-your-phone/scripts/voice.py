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
    ("hook", "You can now use Antigravity and OpenCode on your phone!", .3, "+5%"),
    ("prob", "Before, you were stuck at your laptop.", .3, "+4%"),
    ("msg", "Now you type on the phone, and the laptop does the work.", .6, "+3%"),
    ("a1", "Let's set up Antigravity. First, install the app on your phone.", .35, "+3%"),
    ("a2", "On your laptop, open Antigravity and click Settings.", .4, "+2%"),
    ("a3", "Click Environments. In older versions, it's under Application.", .4, "+3%"),
    ("a4", "Turn on Remote Control, and a QR code shows up.", .45, "+2%"),
    ("a5", "On your phone, tap Connect a Computer, and scan the code.", .5, "+2%"),
    ("a6", "Done! Your laptop is now on your phone.", .5, "+4%"),
    ("o1", "Now OpenCode. Install the app on your phone.", .35, "+3%"),
    ("o2", "On your laptop, open OpenCode, go to Settings, then Pairing.", .4, "+2%"),
    ("o3", "A QR code shows up.", .35, "+2%"),
    ("o4", "On your phone, tap Scan Pairing Code, and scan it.", .5, "+2%"),
    ("o5", "Done! Your chats are now on your phone.", .5, "+4%"),
    ("catch", "Just keep the laptop on and awake.", .35, "+4%"),
    ("cloud", "Want to close your laptop? Antigravity can also run in the cloud. Just pick Cloud in the app, and it keeps working.", .45, "+4%"),
    ("cta", "Comment remote for more details, and I'll send you both setups.", .7, "+4%"),
]
AI = set()
SAY = lambda s: s.replace("Antigravity", "Antiegravity")  # voice says an-tee-gravity, captions keep the real spelling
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
