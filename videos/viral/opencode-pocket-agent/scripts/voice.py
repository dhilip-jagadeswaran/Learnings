#!/usr/bin/env python3
"""Edge-TTS voice, one clip per sentence -> _tmp/audio/voice.wav + timeline.json (word times)."""
import asyncio, json, os, re, subprocess
from pathlib import Path
import edge_tts
import numpy as np

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / "_tmp" / "audio"
RATE = 48000
# scene id, sentence, pause after it (seconds). Hook quick and slightly lifted, then one calm voice, as in education/linux-boot; no other pitch shifts
LINES = [
    ("hook", "Your AI just wasted two hours, stuck on one question!", .30),
    ("ask", "It needed one yes. You were not at your desk.", .40),
    ("turn", "So put that yes button in your pocket.", .40),
    ("cmd", "On your computer, run one command. A code appears. Scan it.", .45),
    ("live", "There it is. The same session, live on your phone.", .45),
    ("risk", "But wait. Can a stranger read your code now?", .40),
    ("lock", "The connection is encrypted. The relay in the middle only sees scrambled data.", .45),
    ("call", "Now the strange part. You can call your AI, and it talks back.", .45),
    ("limit", "One catch: your computer must stay on.", .40),
    ("name", "It's free, and open source. So what is it?", .50),
    ("cta", "Comment pocket, and I'll send you the setup.", .40),
    ("cta", "Send this to a friend who codes with AI, and follow the Linux dev.", 1.1),
]
VOICE = os.environ.get("REEL_VOICE", "en-US-AndrewNeural")
SPEED = {"hook": "+6%", "ask": "+2%"}

SLOTS = asyncio.Semaphore(4)


async def say(name, text, rate, pitch):
    f, words = AUDIO / f"{name}.mp3", []
    for attempt in range(9):
        try:
            words, data = [], b""
            async with SLOTS, asyncio.timeout(12):  # the service sometimes hangs; give up quickly and retry
                async for c in edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch, boundary="WordBoundary").stream():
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
    pcm = pcm * (.085 / np.sqrt(np.mean(pcm[a:b][np.abs(pcm[a:b]) > .012] ** 2)))  # same loudness for every sentence
    return pcm[a:b], [(w, s - a / RATE, e - a / RATE) for w, s, e in words]


async def main():
    lines, parts, t = [], [], 0.0
    clips = await asyncio.gather(*(say(f"s{n:02}", text, SPEED.get(name, "+0%"), "+0Hz") for n, (name, text, _) in enumerate(LINES)))
    for (name, text, gap), (pcm, got) in zip(LINES, clips):
        tokens = text.split()
        assert [re.sub(r"\W", "", x) for x in tokens] == [re.sub(r"\W", "", x[0]) for x in got], (tokens, got)
        if not lines or lines[-1]["id"] != name:
            lines.append({"id": name, "start": round(t + max(0, got[0][1]), 3), "words": []})
        lines[-1]["words"] += [{"w": tok, "t": round(t + max(0, a), 3)} for tok, (_, a, _) in zip(tokens, got)]
        lines[-1]["end"] = round(t + got[-1][2], 3)
        parts += [pcm, np.zeros(round(gap * RATE), np.float32)]
        t += len(pcm) / RATE + round(gap * RATE) / RATE
    voice = np.concatenate(parts)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", AUDIO / "voice.wav"], input=voice.tobytes(), check=True)
    (ROOT / "timeline.json").write_text(json.dumps({"fps": 30, "duration": round(t * 30) / 30, "lines": lines}, indent=1))
    print("duration", t)
    for x in lines:
        print(x["id"], x["start"], x["end"], [(w["w"], w["t"]) for w in x["words"]])


asyncio.run(main())
