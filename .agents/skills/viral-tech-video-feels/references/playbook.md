# Retention & Platform Playbook (Tech Videos)

Read this after choosing a style in [styles.md](../../viral-tech-video-styles/references/styles.md). It turns the look into a structure that holds attention, and lists the platform rules that decide whether the edit is seen as native.

---

## 1. Platform matrix

| Platform | Canvas | Native length | Hook window | Structure notes | Safe zones (9:16) |
| --- | --- | --- | --- | --- | --- |
| TikTok | 1080x1920, 9:16 | 15-60s for tech tips/news; up to 3min for stories | 0-1s visual, <2s promise | Loop endings pay off; native sound and text; 1 idea per video | Keep text out of top ~14%, bottom ~25-30%, right ~12-15% |
| Instagram Reels | 1080x1920, 9:16 | 2026 data: 45-60s and 120-180s slots outperform; >180s drops sharply | 0-1.5s | Saves and shares matter; clean cover frame; caption carries context | Top ~14%, bottom ~25%; keep key text centered |
| YouTube Shorts | 1080x1920, 9:16 | 15-60s typical; up to 3min allowed | 0-1s | Strong loop; title + first frame should match the promise; can funnel to long-form | Bottom ~20-25%, right ~12% |
| YouTube long-form | 1920x1080, 16:9 | 8-15min review/essay; 60-180s dev explainers | 0-15s cold open | Chapters, pattern interrupts, re-hooks; long-form demand recovering and watch-time bar is higher for new channels | N/A - keep lower thirds inside title-safe 5% |

Rules that apply everywhere:
- **Recompose, do not crop.** A 16:9 edit cropped to 9:16 loses subjects and text. Design the vertical version (or shoot with 9:16 in mind).
- **Design for muted first, sound second.** Around 85% of social video is watched without sound; captions must carry the full meaning and the audio must still reward unmuting.
- **One video, one idea, one promise.** A 30s short that tries to cover three tips usually finishes none of them.

---

## 2. Short-form skeleton (15-60s)

| Time | Beat | Job | Tactics |
| --- | --- | --- | --- |
| 0.0-0.5s | Pre-hook flash | Stop the thumb | A payoff image, result, or bold claim frame before the intro |
| 0.5-3s | Hook | State the promise and stakes | Spoken hook + matching on-screen text; no logo, no "hey guys" |
| 3-8s | Context | Earn the right to the payoff | One sentence of setup, a visual change, a first piece of proof |
| 8-20s | Escalation | Deliver value in beats | A new visual/idea every 2-4s; cut filler words; captions highlight keywords |
| 20-27s | Turn / payoff | Surprise or resolve | The twist, result, or single most useful takeaway lands here |
| 27-30s | Loop / CTA | Keep the session | Last frame echoes the first, or a one-line comment prompt |

For 45-60s Reels, extend the escalation with a second proof beat and a mini-summary before the payoff. For 120-180s Reels, run two or three loops of "hook -> proof -> micro-payoff" before the final resolution.

**Loop endings that work**
- Answer the opening question with the exact same frame.
- End mid-setup of the first sentence (seamless re-watch).
- Final frame is a visual match to frame one with one word changed.

---

## 3. Long-form skeleton (YouTube)

| Section | Job | Notes |
| --- | --- | --- |
| 0-15s Cold open | Show the most interesting moment or claim | No channel intro. Promise a specific payoff by the end. |
| 15-45s Context + roadmap | Tell the viewer what they will understand | One sentence on why it matters now. |
| Chapters (3-6) | One idea per chapter | Chapter cards in the chosen feel; each chapter opens with a mini-hook. |
| Every 30-45s | Pattern interrupt | Change the visual mode: b-roll, screen capture, chart, diagram, face. |
| ~40-50% and ~75-85% | Re-hook | New question, twist, or preview of the biggest reveal. |
| Payoff + end card | Resolve the cold-open promise | One clear next video, not five. |

Editorial rule: cut to retention, not to shooting order. Cold opens, previewed payoffs and re-hooks belong in the structure before you animate a single transition.

---

## 4. Hook formulas for tech content

| Formula | Pattern | Example |
| --- | --- | --- |
| Contrarian | "Everyone says X. They are wrong." | "Everyone says local models are private. They are not." |
| Number shock | A specific surprising number | "95% of AI pilots never reach production." |
| Forbidden / hidden | Hidden setting or suppressed fact | "This setting is buried three menus deep - and it doubles battery." |
| Live payoff first | Show the result, then explain | Show the finished app, then cut to the prompt. |
| Mistake confession | Costly lesson in one line | "I deleted our production database. Here is what it taught me." |
| Comparison | A vs B with stakes | "$30 vs $3,000: can you hear the difference?" |
| Stop doing X | Call out a common behavior | "Stop writing prompts like this." |
| News + stakes | What happened + why you care | "OpenAI just changed pricing - here is who wins." |
| Listicle | Specific count + specific payoff | "3 terminal tools that replaced my whole stack." |
| POV | Viewer placed inside a scene | "POV: prod is down and you are on call." |
| Open loop | Tease the answer, delay it | "The fix is one line. It is not where you think." |
| Myth test | Test a belief on camera | "Does turning off background apps actually save battery?" |

Write the hook before the script. Give the hook and the payoff the most production effort; the middle can be simple if the beats keep moving.

---

## 5. Captions, sound and readability

**Captions**
- 1-3 words per caption beat (short-form); 4-6 words per line for long-form callouts.
- Two lines maximum on screen; keep the block inside safe zones and never over faces, code, or the product UI being demonstrated.
- White `#FFFFFF` text with a dark outline or shadow holds on any footage. Use one accent color for the keyword and one only.
- Minimum readable size on a 1080x1920 canvas is roughly 42-54px for body captions, larger for hooks.
- Read every caption out loud against the audio; fix spelling and timing before export.
- Sound-off comprehension test: watch the whole video muted. If the story still lands, captions pass.

**Sound**
- Mix dialogue/voiceover as the foreground; music typically sits 18-22 dB under speech and ducks 3-6 dB while the voice is active.
- SFX on cuts and reveals should be felt, not heard over the voice: keep them short and low in the mix.
- Loudness target for social delivery: about -14 LUFS integrated, true peak no higher than -1 dBTP. Check the platform's current normalization guidance before mastering.
- Clean audio is a quality signal. Noise reduction, de-essing and room-tone matching do more for perceived production value than another visual effect.
- Use only licensed or original music; save the license or source link next to the project.

**Pattern interrupts (long-form)**
- Change one of: shot scale, visual mode, on-screen text, audio texture, location. Aim for one deliberate change every 3-5s in educational content without turning it into chaos.

---

## 6. Testing protocol

1. Ship one main feel consistently for two weeks (minimum) before judging whether the style works. Switching styles every video teaches the audience nothing.
2. Change one variable per test: hook type, caption style, length, thumbnail frame, posting time.
3. Track: 3-second hold, average watch time / completion, re-watches (loops), saves, shares, comments quality, follows, and for long-form click-through from browse.
4. Kill or keep: if the new variable does not beat the baseline after a fair sample, drop it. Never adopt a trend that hurts retention because it looks current.
5. Keep a one-page style log per series: palette, fonts, caption style, cut cadence, transitions, sound palette, intro/outro cards.

---

## 7. 2026 trend snapshot (verify before relying on it)

Findings from the sources in [research-2026.md](../../viral-tech-video-styles/references/research-2026.md), collected 2026-12-21:

- **Recognizable style beats generic polish.** Creators and platforms are rewarding a distinct, repeatable frame language; a viewer should identify the channel in half a second.
- **Kinetic captions are the default editing signature** in short-form and are leaking into long-form callouts. Word-level timing, scale pops and one keyword color are standard.
- **Retention-first structure is the norm:** cold opens, 0.5s pre-hooks, previewed payoffs, re-hooks before drop-off points, loop endings.
- **Raw-premium is rising:** handheld, natural-light footage with invisible editing polish. Over-polished, obviously AI-generated content is meeting audience resistance and stricter platform policies on AI slop.
- **Vertical-native design:** recomposed frames, safe-zone-aware text and looped endings instead of crops.
- **Sound design is a differentiator** because visuals are easy to fake and audio craft still signals real production.
- **Long-form is recovering on YouTube** while Shorts keep feeding discovery; new channels face a higher watch-time bar.
- **Selected 2026 formatting data:** Instagram Reels engagement and views peaked in the 45-60s and 120-180s length bands and dropped sharply past 180s (Socialinsider, Aug 2026).
- **Editing styles in the 2026 YouTube conversation:** fast retention edits, video-essay documentary, clean tech/UI explainers, data/infographic storytelling, cinematic b-roll with speed ramps, minimal talking-head-plus, commentary/streamer jump-cut look, and product/app demos.

Re-run a quick search before a major campaign: formats age fast, while structure and clarity last.

---

## 8. Tool routing in this repo

| Job | Use | Skill |
| --- | --- | --- |
| HTML/CSS-driven motion video (typography, UI, data, bento, blueprint, terminal, minimal, launch films) | HyperFrames | `../hyperframes/SKILL.md` |
| React/TypeScript motion components, data-driven charts, audio-reactive animation | Remotion | `../remotion-create/SKILL.md`, `../remotion-best-practices/SKILL.md` |
| Grades, film grain, scanlines, CRT/VHS, speed ramps, letterbox, concat, caption burn-in, audio loudness | FFmpeg | `../ffmpeg-video-editor/SKILL.md` |
| Music, SFX, footage, voiceover, cutouts, LUTs, colour looks | media-use | `../media-use/SKILL.md` |
| Word-timed captions, SRT import, karaoke display | Remotion captions | `../remotion-captions/SKILL.md` |
| Rebuild a specific reference video frame by frame | reverse-any-video | `../reverse-any-video/SKILL.md` |
| Paid, proven episode templates (Collage, Finance, Animated Science, 3D Brand, 3D True Crime) | style-sampling (HyperFrames Pro) | `../style-sampling/SKILL.md` |
| Research a reference video before copying its grammar | youtube-to-notes | `../youtube-to-notes/SKILL.md` |

If a user names a specific video or channel as the reference, do not clone identity. Rebuild its grammar on the user's topic, or route to `reverse-any-video` for a frame-level rebuild.

---

## 9. Pre-export QA checklist

- [ ] One main feel is obvious in the first second and stays consistent to the last frame.
- [ ] Hook appears within the first 1-3s; the promise made in the hook is paid off on screen.
- [ ] Muted watch-through still tells the whole story.
- [ ] Captions: no typos, inside safe zones, never covering faces/UI/code, one keyword color.
- [ ] Audio: no clipping, voice forward, music ducked, loudness around target, clean start and end.
- [ ] Loop/end: last frame connects to the first or lands a clear CTA.
- [ ] Aspect ratio, resolution and frame rate match each destination (separate 9:16 and 16:9 masters where needed).
- [ ] No confidential data, tokens, emails, keys, private chats or unlicensed footage visible.
- [ ] No copied faces, voices, logos, channel names, footage or music from a reference creator.
- [ ] Files named clearly (`project_feel_version_date`) with project assets archived.
