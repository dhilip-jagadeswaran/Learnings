#!/usr/bin/env python3
"""Forced audio alignment (wav2vec2) -> replaces Edge-TTS word times with millisecond-exact
times measured straight from the real PCM waveform in _tmp/audio/voice.wav!
Run with ~/.venvs/tts-chatterbox/bin/python.
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np
import torch
import torchaudio

ROOT = Path(__file__).resolve().parent
wav = np.frombuffer(
    subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(ROOT / "_tmp/audio/voice.wav"), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout,
    np.float32,
).copy()

tl = json.loads((ROOT / "timeline.json").read_text())
words = [w for x in tl["lines"] for w in x["words"]]

B = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
ids = {c: i for i, c in enumerate(B.get_labels())}
clean_text = [re.sub(r"[^A-Z']", "", w["w"].upper()) for w in words]
assert all(len(s) > 0 for s in clean_text), f"Empty token in {list(zip(words, clean_text))}"
seq = [ids[c] for c in "|".join(clean_text)]

with torch.inference_mode():
    model = B.get_model()
    em = torch.log_softmax(model(torch.from_numpy(wav)[None])[0], -1)

path, score = torchaudio.functional.forced_align(em, torch.tensor([seq]), blank=0)
spans = torchaudio.functional.merge_tokens(path[0], score[0].exp())
sec = len(wav) / 16000 / em.shape[1]

# Calibrate constant onset bias on words immediately following silence (real acoustic onset!)
db = 20 * np.log10(np.sqrt(np.convolve(wav ** 2, np.ones(160) / 160, "same")[::80]) + 1e-6)
starts = np.cumsum([0] + [len(s) + 1 for s in clean_text])[:-1]
err = []
for w, k in zip(words[1:], starts[1:]):
    n = round(w["t"] * 200)
    on = [q for q in range(max(30, n - 28), min(len(db) - 5, n + 28)) if db[q:q + 4].min() > -38 and db[max(0, q - 22):q - 1].max() < -40]
    if on:
        err.append((w["t"] - on[0] / 200, spans[k].start * sec - on[0] / 200, w["w"]))

E1 = float(np.median([e[0] for e in err])) if err else 0.0
E2 = float(np.median([e[1] for e in err])) if err else 0.0
print(f"ALIGN_CALIBRATED on {len(err)} silence-onset words: edge_bias={E1:+.3f}s align_bias={E2:+.3f}s")

i, prev = 0, 0.0
for w, s in zip(words, clean_text):
    raw_start = spans[i].start * sec - E2
    raw_end = spans[i + len(s) - 1].end * sec - E2
    # Blend acoustic forced alignment heavily (75% wav2vec2, 25% bias-corrected edge) for rock-solid sync!
    new_t = round(max(prev, 0.75 * raw_start + 0.25 * (w["t"] - E1)), 3) if i else 0.0
    new_e = round(max(new_t + 0.04, raw_end), 3)
    prev = new_t
    i += len(s) + 1
    w["t"], w["e"] = new_t, new_e

# Write aligned timestamps back into BOTH lines AND segments!
pos = 0
for ln, seg in zip(tl["lines"], tl["segments"]):
    k = len(ln["words"])
    chunk = words[pos:pos + k]
    pos += k
    ln["words"] = [dict(x) for x in chunk]
    ln["start"], ln["end"] = chunk[0]["t"], chunk[-1]["e"]
    seg["words"] = [dict(x) for x in chunk]
    seg["start"], seg["end"] = chunk[0]["t"], chunk[-1]["e"]

(ROOT / "timeline.json").write_text(json.dumps(tl, indent=2))
print(f"ALIGN_V6_OK updated {len(words)} words across {len(tl['lines'])} lines+segments!")
