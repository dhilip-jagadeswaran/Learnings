# Viral app reel playbook (from the Prism V5 reel)

Use this for "free app that replaces a paid one" and other tool reels that end in a comment-to-DM ask.

- **Reference video:** `videos/viral/prism-download-manager/video/Prism-Download-Manager-Reel-V5.mp4` (49 s)
- **Reference code:** `videos/viral/prism-download-manager/scripts/`. Never wipe it.
- **Storyboard, one frame per second:** [viral-app-reel-storyboard.jpg](./viral-app-reel-storyboard.jpg)

## What we know, and what we do not

- **Known:** the creator reported 2.4k+ and still rising on 2026-12-28, the day it was made, and called it the best so far.
- **Not known:** skip rate, watch time, sends, or which part caused it. One video is not a pattern. Treat this as a strong starting point, not a law.
- After each new reel, fill in the results table at the end. Change a rule only when the numbers say so.

## The story

| Time | Job | Prism V5 line | On screen |
|---|---|---|---|
| 0.0 | **Hook:** a pain everyone has felt | Your download just died, at 99%! | Bar at 97, 98, 99%, turns red, "Failed" |
| 2.8 | Make it worse | Now it starts again, from zero. | The number shatters, falls to 0% |
| 4.9 | **Explain the known tool** for people who never used it | That's why people use IDM. It splits one file into parts. | Its real box, then its real window, parts highlighted |
| 12.1 | **Re-hook:** the catch | But after thirty days, you have to pay. | Days run 1 to 30, "Pay to use" slams down |
| 14.8 | **Re-hook:** the reveal | Now look at this. Same job, for free. | Mystery "?" cube, price struck out, "Free" |
| 18.3 | Show how it works | One file becomes thirty-two parts. | One beam splits into 32 coloured rays |
| 22.0 | **Re-hook:** proof | This is the real app. | Real screenshot, then a zoom |
| 25.1 | One easy use | Click download in Chrome, and it catches the file. | Cursor clicks, real window pops up |
| 28.5 | **Re-hook:** best part | But here's the best part. Wi-Fi drops, it continues. | Red Wi-Fi, bar waits, goes on from 94% |
| 34.0 | Extra value | It saves videos too, or just the sound. | Real list, play sign, sound bars |
| 36.9 | Remove doubts | Windows, Mac, or Linux, with zero ads. | Three rows light up |
| 40.3 | **Re-hook:** open question | But what's the app called? | Letters scramble, land on "?" |
| 41.7 | **Ask** | Comment app, and I'll send you the link. | "APP" typed, DM card arrives |
| 44 to 49 | Send and follow | Send this to a friend still paying for IDM. | Share card, Follow button |

## Second shape: sell the problem and the product

Use this when the product is the story and its name can be shown. Built for OpenCode V6 after five rejected or replaced versions. **It has no view numbers yet, so it is a creator-approved direction, not a proven winner.**

| Time | Job | OpenCode V6 |
|---|---|---|
| 0 to 5 s | A lived failure and its cause | 45 minutes gone, the AI had one question |
| 5 to 8 s | **Name the product**, real logo | "It's called OpenCode" |
| 8 to 16 s | What it is in one line, then proof | Official clip, real GitHub page and stars |
| 16 to 34 s | Features that fix **the same failure** | Pocket, link, tap allow, call, tests pass |
| 34 to 41 s | The viewer's doubt, then the honest catch | "Can a stranger get in?", laptop stays awake |
| 41 to 48 s | Comment, then send | POCKET gives the GitHub link and setup |

- **Hide the name or show it:** hide it when "same job, for free" is the surprise. Show it when the features are the surprise. Hiding it in OpenCode V5 sold the problem and left the product out.
- **One object carries both halves.** The 0% bar from the hook must reach 100% because of the product.
- **Story test, before any voice or drawing:** Would this really happen? Does each line cause the next? Could a stranger say what the product does after one watch? If not, rewrite.
- **Show the creator the full voice script first.** Most of our lost time was finished videos built on a story they did not believe.

### Why the earlier OpenCode versions were turned down

| Version | Creator's reason | Rule |
|---|---|---|
| V3 | Hooks were not clear | One problem, in plain words |
| V4 | The 10 minute demo was hard to believe | Pick a moment viewers have lived |
| "Get up" storyline | "Does not make sense" | Open on the failure, not on advice |
| V5 | Sold the problem, not OpenCode | Name, explain and prove the product by about 15 s |

## Hook rules

1. Open on a **failure the viewer has lived**, already happening in frame 0. No intro, name or logo.
2. Voice, picture and words say the same thing. It must work with the sound off.
3. One number, one strong verb: "died, at 99%". Under 3 seconds.
4. **Re-hook at every turn of the story**, about every 3 to 7 seconds. Phrases that did the job: "But after 30 days", "Now look at this", "This is the real app", "But here's the best part", "But what's it called?"
5. Each re-hook needs a new picture, colour or sound as well as a new line.
6. Do not reuse this hook or its phrases word for word next time. Keep the job, change the words.

## Story rules

- **Never assume the viewer knows the paid tool.** Say its full name, show it, say what it does, then the catch.
- Keep the new app's **name out of the video, cover, caption and pinned comment**. The name is the reward in the DM. Paint over logos in screenshots, and check every frame.
- Curiosity must be honest: say what the app does, hide only the name. The DM must deliver at once.
- Show real screens of both tools. Drawn UI alone does not build trust.
- Short, simple words. One idea per line.
- Limits go on screen in small text ("If the website allows it"). Check claims with `tech-fact-check`.

## Look

- **Own look per video.** Take the lesson from a winner, never its colours, mascot, script shape or objects. V4 copied the No USB reel and was rejected.
- **No plain black background.** Deep colour, slow light rays and a little floating dust behind everything.
- **Colour follows the story:** blue calm, red when it fails or costs money, violet for the reveal, green when fixed. Change at the spoken word.
- One hero object carried through the video (the "?" cube).
- Words appear as they are spoken, 2 lines at most, 1 or 2 coloured words. Pale red on red backgrounds, never pure red.

## Animation

- Every move starts on the word that names it (`at(scene, wordIndex)` in `scene.js`).
- Things **do** what the voice says: break, split, slam, fill, scramble. A still panel is not a scene.
- Scenes whip in from the right in 0.3 s. No fade to black.
- Pops use a small overshoot. Impacts get a short camera shake and a hit sound.
- Screenshots tilt slightly, then zoom to the part being talked about. Never cut off a heading.
- Render 4 samples per frame for motion blur; bloom low, about .38.

## Sound

- Voice `en-US-AndrewNeural`, +0%; hook +6%.
- Music at low level. It **drops out** at the bad moments and comes back with the reveal.
- About 70 light effects in 49 s, each tied to a word. Final mix -14 LUFS.

## Ending, caption and DM

- One keyword, short and easy to type, shown being typed.
- Caption: pain plus paid tool in line 1, `->` lines, one honest "Heads up", send line, then the ask. No line that explains the trick ("I left the name out on purpose").
- DM: **one message, information only.** Name, links, safe steps. No questions and no follow check first.
- Test the auto-reply from another account before posting.

## Build order

1. Write the story table above for the new topic. Get the creator's OK on the words.
2. Collect real screenshots of both tools. Note source and licence.
3. In `scripts/`: edit `voice.py` (`LINES`), run it, then `align.py`.
4. Edit `scene.js`: one `define()` per scene, captions in `TX`, colours in `MOOD`. It is not a template; the scenes are written for one topic.
5. `render.py --at <times>`: look at 3 frames of every scene before the full render.
6. Edit cues in `mix.py`, run it, then `render.py --cover` and `render.py --video OUT --audio _tmp/audio/mix.wav`.
7. Check: frame count, loudness, speech recognition of the whole script, a one-frame-per-second sheet.
8. A person watches it with sound. No tool can judge motion or voice.

## Final check

- [ ] Frame 0 shows the problem with the sound off
- [ ] Someone who never heard of the paid tool can follow
- [ ] No stretch over 7 seconds without a re-hook
- [ ] Real screens of both tools, no name or logo of the new app
- [ ] No plain black, no look borrowed from the last reel
- [ ] The keyword sounds clear in the voice and matches the DM
- [ ] Every claim has a source

## Results

| Reel | Date | Views | Skip rate | Avg watch | Sends | Comments | Lesson |
|---|---|---|---|---|---|---|---|
| Prism V5 | 2026-12-28 | 2.4k+ (same day, creator); about 3.3k (2026-12-29, creator) | ? | ? | ? | ? | First use of this structure |
| OpenCode V6 | built 2026-12-29 | ? | ? | ? | ? | ? | Problem plus named product. Add numbers after posting |
