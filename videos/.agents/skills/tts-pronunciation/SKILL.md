---
name: tts-pronunciation
description: >-
  Makes neural TTS read technical text correctly: acronyms, commands, paths,
  operators and product names. Use when generating a voiceover for a tech
  explainer, when a voice clip mispronounces something (gcc, procfs, nginx,
  kubectl, x86-64, ext4, SQL), or when normalising text between what is spoken
  and what is shown in captions.
metadata:
  version: "1.0"
includes:
  - references/**
---

# TTS Pronunciation

TTS will happily read `#include <stdio.h>` as "hash include less than studio dot h". This skill defines the speak/show split: a normalisation pass for the voice input, a lexicon for technical terms, and a caption merge-back so the screen still shows the exact code.

## Core rule

**Speak simplified, show exact.**
1. Normalise the script text for TTS (expand symbols, respell acronyms).
2. Generate the voice.
3. Merge tokens back for captions so `gcc -save-temps` is displayed intact even if the voice said "gee C C, save temps".

Never split a path or command across caption groups.

## Workflow

### 1. Mark the technical tokens
In the script, wrap or list tokens that TTS will mangle: commands, paths, flags, acronyms, hex, versions, filenames.

### 2. Normalise for the voice
Apply [references/lexicon.md](./references/lexicon.md):
- `#include` → "include directive" · `#define` → "define directive"
- `gcc` → "gee C C" · `procfs` → "proc F S" · `sysfs` → "sys F S" · `devtmpfs` → "dev T M P F S"
- `x86-64` → "x eighty-six, sixty-four" · `ext4` → "E X T four" · `nginx` → "engine X"
- `/proc/cpuinfo` → "proc, cpu info" · `ls -li` → "L S, dash L I"
- `a == b` → "A equals B" · `nlink == 0` → "link count equals zero"
- `0x4000` → "hex four thousand" (or spell digits)
- `@thelinux.dev` → "at the linux dot dev"

### 3. Generate and listen
Synthesize, then check the first 15s, every acronym, and the last CTA. If a word is wrong, fix the lexicon entry (respell phonetically) and regenerate - don't accept it.

### 4. Merge back for captions
Re-map the spoken forms to the exact display tokens before writing the caption file. Verify no caption group contains half a path.

### 5. Keep the lexicon growing
Every new term that needed a fix goes into [references/lexicon.md](./references/lexicon.md) with spoken form and display form.

## Output format
```markdown
## TTS pass: <video>
- Tokens normalised: N
- Risky ones: gcc, procfs, x86-64 (checked by ear)
- Caption merge-back: verified (no split paths)
```

## Failure cases
- Letting TTS read code raw - always normalise.
- Respelling in the caption text - captions must show the real token.
- Forgetting the CTA (`Comment "BYTES"`) - it must be spoken clearly.
- Using SSML tags the engine silently ignores.
- Not listening to the full clip before rendering the video.
