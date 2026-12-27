"""Synth each line (Liam, fast hook then calm body), trim silence, join with gaps, write _tmp/audio/voice.wav + timeline.json.
Run from anywhere: ~/.venvs/reel/bin/python make_timeline.py [--cached]"""
import array, asyncio, json, subprocess, sys, wave
from pathlib import Path

import edge_tts

TMP = Path(__file__).resolve().parent / "_tmp"
AUDIO = TMP / "audio"
SR, LEAD_IN, TAIL = 24000, 0.03, 0.80  # tail: the picture finishes folding back to frame 0
# (rate, pitch): the hook is quick and lifted, line 3 eases down, the body stays calm but moving
BODY, VOICE = ("-6%", "+0Hz"), {"L01": ("+8%", "+6Hz"), "L02": ("+8%", "+6Hz"), "L03": ("+2%", "+0Hz"), "L23": ("+0%", "+0Hz")}

# id, station, speech, caps ("tok|n" = one caption token covering n spoken words; None = speech split), gap_after
LINES = [
    # the comma keeps the pause after "Stop" at 0.24 s; "Stop." or "Stop!" leaves about 0.9 s
    ("L01", "open", "Stop, your PC can't find Linux!", "Stop! Your PC can't find Linux.", 0.16),
    ("L02", "open", "So who gets you to this login screen?", None, 0.32),
    ("L03", "rewind", "Six steps, and one of them is a trap. You press power.", None, 0.45),
    ("L03b", "uefi", "First comes U E F I, the startup program built into your motherboard.",
     "First comes UEFI,|4 the startup program built into your motherboard.", 0.40),
    ("L04", "uefi", "It checks the basics, CPU, memory and disk.", "It checks the basics: CPU, memory and disk.", 0.40),
    ("L05", "uefi", "Then it reads its boot list, to see what to start.", None, 0.40),
    ("L06", "esp", "The list points to a boot file, on a small partition.", None, 0.70),
    ("L07", "grub", "That file starts the bootloader, a small program whose job is to load Linux.",
     "That file starts the bootloader. A small program whose job is to load Linux.", 0.40),
    ("L08", "grub", "On many Linux PCs, that's grub.", "On many Linux PCs, that's GRUB.", 0.45),
    ("L11", "grub", "grub loads the kernel into memory, plus a small box, init RAM F S.",
     "GRUB loads the kernel into memory, plus a small box: initramfs.|4", 0.75),
    ("L13", "kernel", "Now the kernel takes control of memory, CPU and drivers.", None, 0.40),
    ("L14", "kernel", "Now the trap, to read your disk, it needs the right driver.",
     "Now the trap: to read your disk, it needs the right driver.", 0.70),
    ("L15", "initramfs", "A driver is code that talks to hardware, and this one can be stored on that very disk.", None, 0.40),
    ("L15b", "initramfs", "It's like car keys, locked inside the car.", None, 0.50),
    ("L16", "initramfs", "Remember that small box, init RAM F S? It's the spare key, a temporary file system in memory, with that driver inside.",
     "Remember that small box, initramfs?|4 It's the spare key: a temporary file system in memory, with that driver inside.", 0.45),
    ("L17", "switchroot", "The kernel uses it to open your real disk, then switches over to it.", None, 0.75),
    ("L18", "systemd", "So who starts everything else?", None, 0.35),
    ("L19", "systemd", "Usually, a manager program called system D.", "Usually, a manager program called systemd.|2", 0.50),
    ("L19b", "systemd", "It starts your services, programs that run in the background, like network and sound.",
     "It starts your services: programs that run in the background, like network and sound.", 0.45),
    ("L19c", "systemd", "Many start side by side.", None, 0.45),
    ("L20", "systemd", "One of them brings up your login screen.", None, 0.75),
    ("L21", "login", "You type your password, Linux checks it, and your desktop opens.", None, 0.75),
    ("L22b", "recap", "So remember the order, U E F I, grub, kernel, init RAM F S, system D, login.",
     "So remember the order: UEFI,|4 GRUB, kernel, initramfs,|4 systemd,|2 login.", 0.45),
    ("L23", "login", "Comment boot for the detailed notes, and send this to a friend.",
     "Comment “BOOT” for the detailed notes, and send this to a friend.", 0.0),
]


async def synth(text, path, rate, pitch):
    words = []
    with open(path.with_suffix(".mp3"), "wb") as f:
        async for c in edge_tts.Communicate(text, "en-CA-LiamNeural", rate=rate, pitch=pitch,
                                            boundary="WordBoundary").stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":
                words.append([c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7])
    path.with_suffix(".json").write_text(json.dumps(words))


def pcm(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return array.array("h", raw)


def voiced(a, thr=180, pad=0.02):  # about -45 dBFS
    first = next(i for i, v in enumerate(a) if abs(v) > thr)
    last = next(i for i in range(len(a) - 1, -1, -1) if abs(a[i]) > thr)
    return max(0, first - int(pad * SR)), min(len(a), last + int(pad * SR))


def caption_words(words, caps):
    """Group WordBoundary words into caption tokens; fails loudly on a count mismatch."""
    out, i = [], 0
    for tok in caps.split():
        label, _, n = tok.partition("|")
        n = int(n or 1)
        out.append([label.replace("~", " "), words[i][1], words[i + n - 1][2]])
        i += n
    assert i == len(words), (caps, [w[0] for w in words])
    return out


def chunk(tokens, size=4):
    groups, cur = [], []
    for t in tokens:
        cur.append(t)
        if len(cur) == size or t[0][-1] in ".?!:" or (t[0][-1] == "," and len(cur) >= 2):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return [{"t0": g[0][1], "t1": g[-1][2], "words": g} for g in groups]


# Station copy for the engine: rail, kicker, headline (title[1] is highlighted),
# beats as (caption token that triggers it, chip word, chip label, new headline or None).
STATIONS = [
    ("open", 5, "Linux boot", ["Your PC can't", "find Linux"], []),
    ("off", 5, "", ["", ""], []),  # zero length: no power-cut black
    ("rewind", -1, "Linux boot", ["Let's", "go back"], []),
    ("power", 0, "Start", ["1 step is", "a trap"], []),
    ("uefi", 0, "STEP 1 OF 6", ["First up:", "UEFI"],
     [("motherboard.", "UEFI", "built into the motherboard", None),
      ("checks", "1. check", "CPU, memory, disk", ["UEFI checks", "the basics"]), ("reads", "2. boot list", "what to start?", ["Reads its", "boot list"])]),
    ("esp", 0, "STEP 1 OF 6", ["Opens the", "boot file"],
     [("list", "3. open", "the boot file", None), ("small", "boot partition", "a small space on disk", None)]),
    ("grub", 1, "STEP 2 OF 6", ["Bootloader:", "GRUB"],
     [("bootloader.", "bootloader", "its job: load Linux", None), ("GRUB.", "GRUB", "on many Linux PCs", None),
      ("loads", "into memory", "two things", ["GRUB loads", "two things"]), ("kernel", "kernel", "the core of Linux", None),
      ("box:", "box", "", ["Remember", "this box"]), ("initramfs.", "initramfs", "on most distros", None)]),
    ("kernel", 2, "STEP 3 OF 6", ["Kernel", "takes control"],
     [("memory,", "memory", "", None), ("CPU", "CPU", "", None), ("drivers.", "drivers", "", None),
      ("trap:", "main disk", "maybe not readable yet", ["Can it read", "the disk?"])]),
    ("initramfs", 3, "STEP 4 OF 6", ["Can it read", "the disk?"],
     [("driver", "a driver", "code that talks to hardware", None), ("stored", "same disk", "the driver can be there", None),
      ("car", "car keys", "locked inside", ["Keys locked", "in the car"]), ("locked", "driver = keys", "disk = car", None),
      ("box,", "the box", "loaded by GRUB", ["Remember", "that box?"]),
      ("spare", "spare key", "initramfs, on most distros", ["initramfs:", "the spare key"]),
      ("driver", "driver", "already inside", None)]),
    ("switchroot", 3, "STEP 4 OF 6", ["Your real disk", "opens"],
     [("open", "mounted", "ready to use", None), ("switches", "takes over", "from the temporary one", ["Real disk", "takes over"])]),
    ("systemd", 4, "STEP 5 OF 6", ["Who starts", "the rest?"],
     [("manager", "manager", "", ["The manager:", "systemd"]), ("systemd.", "systemd", "on most distros", None),
      ("services:", "services", "background programs", ["systemd starts", "your services"]),
      ("programs", "service", "a background program", None), ("network", "network", "", None), ("sound.", "sound", "", None),
      ("Many", "side by side", "many in parallel", None), ("One", "one of them", "the login screen", None)]),
    ("login", 5, "STEP 6 OF 6", ["Login screen", "appears"],
     [("screen.", "login screen", "one of those services", None), ("password,", "password", "", None),
      ("checks", "check", "", ["If it matches,", "desktop opens"]), ("desktop", "desktop", "you are in", None),
      ("and", "SEND", "to a friend", ["Comment “BOOT”", "for full notes"])]),
    # rail 6 = all six done. One beat per step, on that step's first word.
    ("recap", 6, "RECAP", ["So", "remember"],
     [("UEFI,", "UEFI", "finds the bootloader", None), ("GRUB,", "GRUB", "loads Linux", None),
      ("kernel,", "kernel", "takes control", None), ("initramfs,", "initramfs", "helps reach your disk", None),
      ("systemd,", "systemd", "starts services", None), ("login.", "login", "you log in", None)]),
]


async def main():
    AUDIO.mkdir(exist_ok=True)
    if "--cached" not in sys.argv:
        for lid, _, speech, _, _ in LINES:
            for attempt in range(1, 7):  # edge-tts DNS fails intermittently
                try:
                    await synth(speech, AUDIO / lid, *VOICE.get(lid, BODY))
                    break
                except Exception as err:
                    if attempt == 6:
                        raise
                    print(lid, "retry", attempt, err)
                    await asyncio.sleep(5 * attempt)

    out = array.array("h", bytes(int(LEAD_IN * SR) * 2))
    lines, tokens = [], []
    for lid, station, speech, caps, gap in LINES:
        a = pcm(AUDIO / f"{lid}.mp3")
        lo, hi = voiced(a)
        start = len(out) / SR
        words = json.loads((AUDIO / f"{lid}.json").read_text())
        words = [[w, round(start + max(0, s - lo / SR), 3), round(start + min(e, hi / SR) - lo / SR, 3)]
                 for w, s, e in words]
        toks = caption_words(words, caps or speech)
        out.extend(a[lo:hi])
        end = len(out) / SR
        out.extend(array.array("h", bytes(int(gap * SR) * 2)))
        lines.append({"id": lid, "station": station, "start": round(start, 2), "end": round(end, 2),
                      "gap_after": gap, "speech": speech, "caps": (caps or speech).split()})
        tokens += [t + [station] for t in toks]
    out.extend(array.array("h", bytes(int(TAIL * SR) * 2)))
    duration = round(len(out) / SR, 2)
    with wave.open(str(AUDIO / "voice.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(out.tobytes())

    def word_time(lid, label):
        ln = next(ln for ln in lines if ln["id"] == lid)
        return next(t[1] for t in tokens if t[0] == label and ln["start"] - 0.001 <= t[1] <= ln["end"])

    at = {ln["id"]: ln["start"] for ln in lines}
    starts = {"open": 0.0, "off": at["L03"], "rewind": at["L03"], "power": word_time("L03", "You"),
              "uefi": at["L03b"], "esp": at["L06"], "grub": at["L07"], "kernel": at["L13"], "initramfs": at["L15"],
              "switchroot": at["L17"], "systemd": at["L18"], "login": word_time("L20", "screen."),  # the camera flies out of the login service into the real screen
             
              "recap": at["L22b"]}
    ids = [s[0] for s in STATIONS]
    stations = []
    for i, (sid, rail, kicker, title, beats) in enumerate(STATIONS):
        s = starts[sid]
        e = starts[ids[i + 1]] if i + 1 < len(ids) else duration
        out_beats, prev = [], s - 0.001
        for word, num, label, new_title in beats:
            # SEND (the recap chart leaves here) is the "and follow" of the last line, so the full chart holds >= 2 s.
            # It stays listed under login although it plays after the recap.
            lo, last = (at["L23"], duration) if num == "SEND" else (prev, e)
            hit = [t[1] for t in tokens if t[0] == word and lo <= t[1] < last]
            assert hit, (sid, word, [t[0] for t in tokens if s - 0.001 <= t[1] < e])
            t = hit[0]
            prev = t + 0.001
            out_beats.append({"at": int((t - s) / (e - s) * 1000) / 1000, "t": t, "num": num, "label": label,
                              **({"title": new_title} if new_title else {})})
        say = " ".join(t[0] for t in tokens if s - 0.001 <= t[1] < e)
        stations.append({"id": sid, "start": s, "end": e, "rail": rail, "kicker": kicker, "title": title,
                         "say": say, "beats": out_beats})
    stations[0]["login_at"] = at["L02"]  # frame 0 = locked disk + driver tile, login screen from line 2

    captions = []
    for ln in lines:
        captions += chunk([t[:3] for t in tokens if ln["start"] - 0.001 <= t[1] <= ln["end"]])
    doc = {"_help": "From real TTS (en-CA-LiamNeural, hook +8% +6Hz, body -6%). Audio: scripts/_tmp/audio/voice.wav. "
                    "Generated by scripts/make_timeline.py, do not edit by hand.",
           "fps": 30, "duration": duration, "captions": captions, "stations": stations, "lines": lines}
    steps = [("hook", "L01"), ("power button", "L03"), ("UEFI checks hardware", "L03b"), ("reads boot list", "L05"),
             ("opens boot file", "L06"), ("bootloader: GRUB", "L07"), ("loads kernel + initramfs", "L11"),
             ("kernel takes control", "L13"), ("disk not readable yet", "L14"), ("initramfs driver", "L16"),
             ("real disk mounted", "L17"), ("who starts the rest", "L18"), ("services", "L19b"), ("login service", "L20"),
             ("password and desktop", "L21"), ("recap", "L22b"), ("send ask", "L23")]
    edges = [(n, 0.0 if i == "L01" else at[i]) for n, i in steps] + [("", duration)]
    doc["budget"] = [{"step": n, "start": a, "seconds": round(edges[i + 1][1] - a, 2)} for i, (n, a) in enumerate(edges[:-1])]
    for b in doc["budget"]:
        print(f"{b['step']:<22}{b['start']:6.2f}  {b['seconds']:5.2f} s")
    (TMP.parent / "timeline.json").write_text(json.dumps(doc, indent=1) + "\n")
    (TMP / "beats.txt").write_text("\n".join(" ".join(ln["caps"]).replace("|4", "").replace("|2", "").replace("~", " ")
                                            for ln in lines) + "\n")

    print("duration", duration, "caption words", len(tokens), "tts words",
          sum(len(json.loads((AUDIO / f"{ln['id']}.json").read_text())) for ln in lines))
    for ln in lines:
        print(f"{ln['id']} {ln['station']:<10} {ln['start']:6.2f}-{ln['end']:6.2f} {ln['speech']}")


asyncio.run(main())
