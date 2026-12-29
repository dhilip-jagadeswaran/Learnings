#!/usr/bin/env python3
"""Replace the word times in timeline.json with ones measured from the audio (wav2vec2 forced alignment). Run with ~/.venvs/tts-chatterbox."""
import json, re, subprocess
from pathlib import Path
import numpy as np, torch, torchaudio
ROOT = Path(__file__).resolve().parent
wav = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT / "_tmp/audio/voice.wav", "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
tl = json.loads((ROOT / "timeline.json").read_text())
words = [w for x in tl["lines"] for w in x["words"]]
B = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
ids = {c: i for i, c in enumerate(B.get_labels())}
text = [re.sub(r"[^A-Z']", "", w["w"].upper()) for w in words]
seq = [ids[c] for c in "|".join(text)]
with torch.inference_mode():
    em = torch.log_softmax(B.get_model()(torch.from_numpy(wav)[None])[0], -1)
path, score = torchaudio.functional.forced_align(em, torch.tensor([seq]), blank=0)
spans = torchaudio.functional.merge_tokens(path[0], score[0].exp())
sec, i, prev = len(wav) / 16000 / em.shape[1], 0, 0
# both methods carry a small constant error; measure it on words that follow a silence, where the true start is visible in the sound
db = 20 * np.log10(np.sqrt(np.convolve(wav ** 2, np.ones(160) / 160, "same")[::80]) + 1e-6)
starts = np.cumsum([0] + [len(s) + 1 for s in text])[:-1]
err = []
for w, k in zip(words[1:], starts[1:]):
    n = round(w["t"] * 200)
    on = [q for q in range(max(30, n - 24), n + 24) if db[q:q + 4].min() > -38 and db[q - 24:q - 1].max() < -40]
    if on: err.append((w["t"] - on[0] / 200, spans[k].start * sec - on[0] / 200, w["w"]))
E1, E2 = np.median([e[0] for e in err]), np.median([e[1] for e in err])
print("measured on", len(err), "words: edge", round(E1, 3), "align", round(E2, 3), [(e[2], round(e[0], 2), round(e[1], 2)) for e in err])
for w, s in zip(words, text):
    new = round((spans[i].start * sec - E2 + w["t"] - E1) / 2, 3) if i else 0;  # both methods, corrected by their error against the real sound start
    end = spans[i + len(s) - 1].end * sec; conf = np.mean([x.score for x in spans[i:i + len(s)]]); i += len(s) + 1
    assert new >= prev, (w, new); prev = new
    print(f"{w['w']:10} {w['t']:6.2f} -> {new:6.2f} {new - w['t']:+.2f} conf {conf:.2f}")
    w["t"], w["e"] = new, round(end, 3)
for x in tl["lines"]:
    x["start"], x["end"] = x["words"][0]["t"], x["words"][-1].pop("e")
    for w in x["words"]: w.pop("e", None)
(ROOT / "timeline.json").write_text(json.dumps(tl, indent=1))
# loudness 60 times a second, so the laptop's mouth moves with its real voice
env = np.array([np.sqrt(np.mean(wav[max(0, i - 200):i + 200] ** 2)) for i in range(0, len(wav), 16000 // 60)])
(ROOT / "env.json").write_text(json.dumps([round(float(v), 3) for v in np.clip(env / np.percentile(env, 97), 0, 1)]))
