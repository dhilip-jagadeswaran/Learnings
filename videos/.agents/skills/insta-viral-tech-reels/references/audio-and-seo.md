# Audio Mastering, Distribution, Profile Funnel & KPI Loop

## 1. Broadcast Audio Mix & Encoding Spec (`48 kHz` Stereo AAC)
1. **Input Prep & Voice Chain:** Resample all TTS, BGM, and SFX assets to **`48000 Hz` stereo** before mixing. On voice: `highpass=f=85`, `equalizer=f=3000:width_type=q:w=1.2:g=2.0`, `acompressor=threshold=-18dB:ratio=2.5:attack=5:release=60` (raise ratio to `3.0:1` if raw speech `LRA > 3.0`).
2. **RMS-Referenced Music Ducking (No Hardcoded Blind Multipliers):**
   - Low-pass BGM around **`1.8 kHz`** (`1.6–2.0 kHz`) so `2–4 kHz` voice stays clear.
   - Duck via RMS/sidechain envelope relative to measured voice RMS (`attack 80 ms`, `release 350 ms`) so BGM sits **`-18 to -21 dB` below voice RMS during speech** and **`-12 to -14 dB` below voice in gaps** (never stack fixed gains like `0.13 * 0.15` that starve BGM to `-47 dBFS`).
3. **Cue-Locked SFX & Phone-Speaker Translation:**
   - Bind SFX explicitly via `(scene_id, cue_key)` word timestamps (`33–100 ms` ahead of visual hits). **Ban** global single-letter substring matching (`"M"`, `"D"`, `"L"`).
   - Phone speakers roll off `< 200 Hz`: add a **`200–400 Hz` harmonic octave layer** on sub-drops/risers (`-18 to -15 dBFS`), high-pass `whoosh` sweeps at **`150 Hz`**, and boost mechanical keyboard transients at **`2–5 kHz`**.
4. **Loudness & Delivery Audio Format:** Run two-pass EBU R128 `loudnorm` (`I=-14:TP=-1.5:LRA=4` pre-AAC margin so lossy encoding stays **`<= -1.0 dBTP`**) + export **`-c:a aac -b:a 192k -ar 48000 -ac 2`**. Verified output targets: **`-14.0 LUFS` ± 0.2**, **`<= -1.0 dBTP`**, `LRA <= 3.0 LU`.

## 2. Google Search + Instagram SEO Caption Formula
Ensure the account is a **Public Professional (Creator/Business)** account with **Search Engine Indexing enabled**:
1. **Line 1 (`<= 125` chars & `<= 12` words, keyword upfront):** Must sit cleanly before IG's `...more` fold without long CLI paths truncating mid-hook.
2. **Body (`300–800+` chars natural technical explanation):** Plain-English cause/effect paired with full tool names + CLI symbols for Google/IG Search — **zero raw Markdown backticks**.
3. **Saveable 3-Line Rule:** Short numbered checklist.
4. **DM-Share Prompt (`Sends per Reach` engine):** `"📤 Send this to a teammate who..."`
5. **Split Comment-to-DM + Follow CTA:**
   - `💬 Comment "<KEYWORD>" — I'll send you <exact deliverable>.`
   - `📌 Follow @<handle> for <next part / series>.`
6. **Hashtags, Pinned Comment, Alt Text & Topics:** Strictly **`<= 5` hashtags total across caption + comments** (Instagram 2026 cap — put **0 hashtags in the Pinned Comment**), plus descriptive Alt Text and **3 IG Topics**.

## 3. Distribution, Automation & Profile Funnel Operations
- **Original vs Trending Audio & Watermarks:** Never export with TikTok/CapCut watermarks or recycled file metadata. Default Reels to **Original Audio** (narration + SFX, optional `1–5%` trending background track) for semantic topic clarity and business commercial safety; attach subtle **native IG music to Carousels** to unlock **Reels tab** eligibility.
- **Posting Cadence & Cold-Start Protocol:** Post **3–5 Reels/week** (plus companion Carousels); never batch-dump videos back-to-back within a few hours. Stay active **30–60m** post-publish replying (`> 3–4` words) to seed discussion; repost new Reels to **Stories** within 1h with context/poll (never cover the Reel tap area with a giant sticker).
- **Sequences, Collabs & Remixes:** Chain multi-part Reels with a pinned comment and one series name (Link a Reel reportedly ended 28 Oct 2026); co-author flagships via **Collabs**; use **Remixes** only for substantive technical teardowns/`❌ vs ✅` fixes (never silent reactions).
- **ManyChat / Comment-to-DM API Compliance:** Requires Creator/Business + *Allow access to messages*. Official Meta Graph API partners fire private replies only within **7 days** of publish, **1 automated DM per unique comment**, inside a **24-hour messaging window**. Avoid `"like + tag 3 friends + share"` spam bait; rotate/vary public replies; send the promised deliverable immediately on DM #1 using persistent buttons (avoid Quick Replies that vanish in requests).
- **Trial Reels Cadence:** Keep within **1–3 Trial Reels/day** (hard cap ~5/day); evaluate at **24h** (before 72h auto-graduation) on Skip Rate, Sends/Reach, and Saves; manually graduate winners or swap Frame-0 hooks on losers.
- **Profile Funnel (Convert Cold Views to Follows):** Put core search keywords (`Linux`, `DevOps`, `AI Systems`) in the **Display Name** (heavily indexed), use a scannable 3-line bio (`Who + Outcome + Resource`), keep links aligned with your `"LINUX"` deliverable hub, and maintain **3 Pinned Posts**: (1) Top intro/viral hook Reel, (2) High-save flagship Carousel/cheatsheet, (3) Entry post for the free resource bundle.

## 4. Analytics 24h / 72h Diagnostic Decision Tree
| Failure Signature | Root Cause | Concrete Fix |
|---|---|---|
| **3s Skip Rate `> 40%`** *(critical `> 60%`)* | Weak/slow Frame-0 hook | Cut intro fluff; put Frame-0 red paradox + `1.00→1.08` punch-in + first SFX/word at `t=0.0s`; A/B test via Trial Reels |
| **Skip `< 35%`, Watch Time `< 55–70%`** | Mid-reel static lag | Remove holds `> 2.5s`; enforce `0.14–0.20s` gaps; cut secondary subtopics to `<= 45s` |
| **Good Watch Time, Low Sends/Reach** | Low social currency | Add relatable 3 AM outage tension + specific `"Send to a dev who..."` line |
| **Good Reach, Low Saves** | Weak reference utility | Add real read-only CLI fix + companion 10-slide Carousel (`Slide 9` cheatsheet) |
| **High Reach, Low Follows** | Weak funnel continuity | Pin a comment to the sequel, sharpen `"Follow @handle for..."` + Display Name / 3 Pinned Posts |
