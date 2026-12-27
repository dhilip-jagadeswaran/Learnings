# The 27 Viral Tech-Video Styles

A "style" (also called a "feel") is the half-second impression that makes a viewer know what kind of video they are in: palette, type, cut rhythm, sound, caption style and hook shape. Each entry is a buildable kit, not a mood board.

**How to read an entry**
- **Style** - the one-line promise of the look.
- **Look** - background, palette (hex), texture, grade.
- **Type & graphics** - fonts and recurring graphic devices.
- **Rhythm & captions** - shot length, transitions, caption behavior.
- **Sound** - music, SFX and voice relationship.
- **Hook recipe** - what must be on screen in the first 0.5-3 seconds.
- **Best for** - topics and formats where this style wins.
- **Build recipe** - which tools in this repo make it fastest.
- **Avoid** - the failure that kills this style.

**Rule of one:** choose one main style. At most one accent style (for example, Neo-Brutalist title cards inside a Clean UI Explainer). Never mix three or more; viewers cannot recognize you in half a second if every video feels like a different channel.

**Rule of grammar:** borrow the structure, pace, palette logic and edit grammar of proven formats. Never copy a creator's face, voice, logo, channel name, footage or music. Rebuild the grammar around the person's own topic, assets and voice.

**How to apply a style:** pick one with `scripts/pick-style.mjs` (or the quick chooser at the end of this file), read only the chosen entry plus its runner-up, and lock the kit before building.

---

## Scroll-stoppers (short-form first)

<a id="brainrot-stack"></a>
### 1. Brainrot Stack (`brainrot-stack`)
**Family:** Scroll-stoppers | **Energy:** high | **Face:** optional | **Platforms:** TikTok, Reels, Shorts | **Sweet spot:** 15-30s

- **Style:** Stacked clips, loop-gameplay energy and popping captions that trap dense tech news in a scroll loop.
- **Look:** Near-black `#0B0B0F` base; yellow `#FFE600` and hot pink `#FF3B5C` are the only accents. Layer 2-3 sources: gameplay / satisfying loop underneath, tech clip or talking head on top.
- **Type & graphics:** Anton, Bebas Neue or Archivo Black, all caps, heavy black outline, 3 colors maximum. Arrow and red-circle callouts on screenshots.
- **Rhythm & captions:** Cut every 0.6-0.8s; captions jump phrase by phrase (2-4 words), one keyword per phrase gets the accent color. Add a tiny 100-104% zoom pulse on the beat.
- **Sound:** Trending upbeat bed around -18 dB under the voice; SFX on every caption pop or cut (pop, whoosh, click). Never let the bed mask the voice.
- **Hook recipe:** 0.5s visual flash plus a bold claim, for example "AI just made this tool free" or "3 AI tools that feel illegal to know", with the payoff shown or promised before second 4.
- **Best for:** AI news, tool lists, dev gossip, gadget hot takes, launch reactions.
- **Build recipe:** HyperFrames stacked scenes (top 60% / bottom loop 40% / caption layer on top); Remotion for beat-driven caption pops; ffmpeg for the source loop and loudness.
- **Avoid:** stacking layers over a tutorial where clarity matters, more than 3 text colors, or a dense claim with no payoff in the first 10 seconds.

<a id="kinetic-caption-pop"></a>
### 2. Kinetic Caption Pop (`kinetic-caption-pop`)
**Family:** Scroll-stoppers | **Energy:** medium-high | **Face:** optional | **Platforms:** TikTok, Reels, Shorts | **Sweet spot:** 15-45s

- **Style:** Word-by-word animated captions as the main design layer over any footage.
- **Look:** Footage first, captions carry the brand. White text `#FFFFFF` with a 6-10px black stroke or a 0 6px 0 shadow so it survives any background; keyword color `#7CFF6B`, highlight `#FF2E88` for one word only.
- **Type & graphics:** Inter Black, Montserrat ExtraBold or Satoshi Bold. One emoji only when it adds meaning. No boxes around every line.
- **Rhythm & captions:** 1-3 words per beat; active word scales to 110-118% and settles in 2-3 frames; previous words dim to 60%. Cut footage at least every 2-4s so the captions never carry the video alone.
- **Sound:** Voice is the star; low or no music under plain speech, add a soft tick only on emphasized words.
- **Hook recipe:** First 3-5 spoken words are also the first 3-5 caption words; open on the most contrarian or useful line, not the intro.
- **Best for:** Clipping podcasts, talking-head advice, tutorials, quotes, hot takes from a longer video.
- **Build recipe:** Remotion or HyperFrames caption components driven by word timestamps; ffmpeg for silence cuts; the captions guide in `remotion-best-practices` handles SRT import and display.
- **Avoid:** captions covering faces or UI; 6+ words per line; using three highlight colors so nothing reads as the keyword.

<a id="tech-tiktok-hack"></a>
### 3. Tech TikTok Hack (`tech-tiktok-hack`)
**Family:** Scroll-stoppers | **Energy:** high | **Face:** optional | **Platforms:** TikTok, Reels, Shorts | **Sweet spot:** 12-35s

- **Style:** Rapid screen-recording plus hands-on quick tip with punch-ins, highlights and a payoff promised in the first second.
- **Look:** Screen capture or phone UI on `#000000`, with hand-cam cut-ins. Accents `#00E5FF` for the tap path and `#FF4D6D` for warnings. Red circle + arrow on the exact button every time.
- **Type & graphics:** Archivo Black or Montserrat ExtraBold, all caps, 4-6 words per screen max. Step counter "1/3" in a corner.
- **Rhythm & captions:** Zoom into the action every 1-2s; cut out every pause and breath; each step is 2-4s. No intro, no "hey guys".
- **Sound:** TikTok-native original audio or crisp clicks and keyboard clacks; music at -20 dB or none so the tip stays clear.
- **Hook recipe:** Show the result first ("my battery lasts 2 days because of this setting") then 0.4s later jump into the setting screen with a circle around the hidden option.
- **Best for:** Phone/Android/Windows/iPhone settings, keyboard shortcuts, browser tricks, AI app workflows, "hidden feature" content.
- **Build recipe:** Remotion or HyperFrames for screen zooms and highlight circles; ffmpeg for jump cuts and speed-ups; record hand-cam separately and cut in where the screen alone is abstract.
- **Avoid:** letting a step sit on screen for 5+ seconds; leaving sensitive notifications, emails or keys visible in the recording; tips that need a long explanation.

<a id="raw-premium"></a>
### 4. Raw-Premium UGC (`raw-premium`)
**Family:** Scroll-stoppers | **Energy:** medium | **Face:** optional | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 20-60s

- **Style:** Handheld, natural-light authenticity on the surface, with surgical cuts and clean audio underneath.
- **Look:** Real room, window light, phone in one hand, slight natural wobble. Warm cream `#F5F0E8` tones, no neon. The polish is invisible: clean cuts, balanced audio, no dead air.
- **Type & graphics:** Clean grotesk only (Inter, SF Pro), small centered captions. Max one small label ("honestly tested for 7 days").
- **Rhythm & captions:** Rough-cut feel in the framing, fine-cut rhythm in the edit: cut every 1.5-3s or on every sentence. Handheld jump-cuts inside the same take.
- **Sound:** Real voice up front, room tone kept low; light acoustic or lo-fi bed at -24 to -20 dB. No whooshes or heavy SFX.
- **Hook recipe:** Start mid-thought with a real reaction or a specific number ("I used this $29 gadget for a week and returned my old one"), with the product visible in hand.
- **Best for:** AI tool first impressions, app reviews, gadgets, "honest" tests, founder demos, affiliate-style content.
- **Build recipe:** ffmpeg for cuts, audio cleanup, loudness and light grade; HyperFrames or Remotion only for minimal lower-thirds; `media-use` for one subtle music bed.
- **Avoid:** over-designing it (stickers, zooms, neon captions) - that turns raw into fake; also avoid reading a script on camera.

<a id="pov-scenario"></a>
### 5. POV Scenario (`pov-scenario`)
**Family:** Scroll-stoppers | **Energy:** medium-high | **Face:** optional | **Platforms:** TikTok, Reels, Shorts | **Sweet spot:** 10-30s

- **Style:** A first-person mini-story the viewer steps into, with direct-address captions and a twist.
- **Look:** Slightly desaturated `#141414` grade, one warm accent `#FFB020`. First-person camera: hands, laptop lid, phone screen, office door, code on a monitor. Props enter the frame from below.
- **Type & graphics:** Huge "POV:" in Montserrat 900 or Archivo Black at the top; captions written in second person ("you deploy on Friday", "the logs go quiet"). Fake IDE or terminal overlays are fine.
- **Rhythm & captions:** 10-30s total; a new beat every 2-3s; cut on the reaction line. The final 2-3s snap to black or a punchline title card.
- **Sound:** Trending tense or comedic audio bed, or a single dramatic riser into the twist; voiceover can be text-only for silent viewing.
- **Hook recipe:** Open on the most relatable panic frame ("POV: prod is down and you are on call"), then escalate for 6-8s before the turn.
- **Best for:** Developer/engineer/student humor, cybersecurity, startup life, "day in the life" tech, relatable workplace scenarios.
- **Build recipe:** HyperFrames or Remotion for the POV title, caption stack and fake UI overlays; ffmpeg for the desaturated grade and punch-in cuts; `media-use` for the audio bed and riser.
- **Avoid:** POV scenarios that need context longer than the video; using someone else's workplace footage; a twist that arrives after second 20 in a 30s video.

<a id="greenscreen-news"></a>
### 6. Greenscreen News Explainer (`greenscreen-news`)
**Family:** Scroll-stoppers | **Energy:** medium | **Face:** required | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 30-90s

- **Style:** Presenter in one third, screenshots and clips filling the other, swapped every 4-6 seconds.
- **Look:** Presenter on the left or right third on a clean studio background; the other two thirds carry the evidence. Palette: navy `#0E2A47`, white `#FFFFFF`, alert red `#E63946`, highlight yellow `#FFC857`.
- **Type & graphics:** Inter or Helvetica Now for chyrons; lower-third name bar; red box around the important part of every screenshot; source tag in a corner ("Source: filing, Sep 2026").
- **Rhythm & captions:** Swap the side visual every 4-6s; one idea per swap; cut the presenter only on sentence boundaries. Burned captions are optional here because the on-screen evidence is the visual.
- **Sound:** Clean voiceover foreground; low tension bed at -22 dB; a soft impact on every new visual.
- **Hook recipe:** Show the news artifact (tweet, filing, screenshot) full-frame for 0.8s with a red box, then cut to the presenter delivering the one-sentence stakes.
- **Best for:** Tech news, AI policy, lawsuits, product announcements, benchmarks, drama breakdowns, "what this means for you".
- **Build recipe:** HyperFrames split layout with source images and animated chyrons; ffmpeg to extract frames and crops from source clips; `media-use` for archival images and the bed.
- **Avoid:** no source on screen while making a claim; showing unreadable full-page screenshots instead of crops; speaking for 10+ seconds with only your face.

<a id="audio-reactive-loop"></a>
### 7. Audio-Reactive Loop (`audio-reactive-loop`)
**Family:** Scroll-stoppers | **Energy:** high | **Face:** none | **Platforms:** TikTok, Reels, Shorts | **Sweet spot:** 8-20s

- **Style:** Visuals morph, pulse and shift color on the beat in a seamless 8-30 second loop.
- **Look:** Deep violet-black `#05010D`; cyan `#00F0FF`, magenta `#FF2BD6`, violet `#7B2BFF`. One hero subject (a device render, a chip, a logo, a UI card) moving through tonal shifts driven by audio peaks.
- **Type & graphics:** Minimal - a 2-4 word label that lands on the drop. Orbitron, Michroma or a bold grotesk for the label; no reading-heavy text.
- **Rhythm & captions:** No narrative. Build to a drop at 3-6s, repeat the loop point so the last frame matches the first. Motion hits land within 1-2 frames of the beat.
- **Sound:** A strong original or licensed sound is the script. Shape the edit from the waveform; no voiceover.
- **Hook recipe:** Start on a peak, not a build-up: a flash frame, glow pulse and the hero subject filling the frame.
- **Best for:** AI tool launches, model reveals, gaming hardware, music-first tech edits, brand teasers, showreels.
- **Build recipe:** Remotion for audio-driven shader/scale/glow animation; HyperFrames for HTML/CSS motion synced to beat markers; ffmpeg for the loop seam and audio trim.
- **Avoid:** a loop that visibly jumps at the seam; a drop with nothing changing visually; using audio you do not have rights to.

---

## Authority & Depth (long-form and cutdowns)

<a id="mkbhd-premium"></a>
### 8. Premium Minimal Review (`mkbhd-premium`)
**Family:** Authority & Depth | **Energy:** medium-low | **Face:** optional | **Platforms:** YouTube, Shorts, Reels | **Sweet spot:** 8-15min long form, 30-60s cutdowns

- **Style:** Polished, minimal, macro-heavy review language: clean type, deliberate pacing, zero visual noise.
- **Look:** Clean gradient walls or deep black `#0A0A0A` / studio white `#F4F4F4`. Macro product shots, top-down hardware on clean desks, shallow depth of field. Restrained grade with realistic color; no heavy LUTs.
- **Type & graphics:** SF Pro Display, Inter or Neue Haas Grotesk, medium and semibold only. Small captions bottom-left, generous margins, almost no outlines. Spec comparisons appear as clean aligned columns, subtle blue `#2F6BFF` accent at most.
- **Rhythm & captions:** Shots hold 3-6s; between them, slow 5-10% push-ins or parallax, not jump cuts. Cuts land on the end of a thought. Text appears and leaves quietly.
- **Sound:** Clear voiceover, soft electronic or ambient bed far under the voice, subtle transition whooshes at -18 dB or lower. Quiet moments are allowed.
- **Hook recipe:** A striking macro or hero shot of the product with one sharp claim about what changed ("this is the first flagship that actually feels different"), no hype montage.
- **Best for:** Flagship phone/laptop/camera reviews, long-term reviews, comparisons, hands-on impressions, buying guides.
- **Build recipe:** ffmpeg or an NLE for the assembly and grade; HyperFrames or Remotion for the clean lower-thirds and spec cards; `media-use` for b-roll grading and the ambient bed.
- **Avoid:** meme stickers, jump cuts every second, zoom pulses, or overlaying text on hero shots. If the footage is not clean, pick a different style.

<a id="fireship-fast"></a>
### 9. Fireship-Fast Dev Explainer (`fireship-fast`)
**Family:** Authority & Depth | **Energy:** high | **Face:** optional | **Platforms:** YouTube, Shorts, TikTok, Reels | **Sweet spot:** 60-180s long, 20-45s short

- **Style:** 100-second brain dump: joke-dense voiceover, meme cutaways, code screenshots and neon-on-dark graphics.
- **Look:** GitHub-dark `#0D1117` backgrounds, sharp code screenshots, terminal panes and UI crops. Accents: terminal green `#39D353`, link blue `#58A6FF`, git orange `#F05032`. Hard cuts, no soft fades.
- **Type & graphics:** JetBrains Mono or Cascadia Code for code and labels, Inter for talking-head cards. Code blocks highlighted with a bright box on the one line that matters. Meme stills used as punctuation, not decoration.
- **Rhythm & captions:** Cut every 1-2s. Every 5-8s a new visual idea: code, terminal, chart, meme, product screenshot. Voiceover is fast (160-190 wpm) with zero filler. Light captions optional; the VO and code are the text.
- **Sound:** Driving synth or lo-fi beat at -20 dB, audible but never louder than the voice; punchy whoosh or click on big cuts.
- **Hook recipe:** Name the thing and the tension in one sentence over its logo or code, then immediately show the absurd or surprising fact ("this framework got 40k stars in a week - here is why it is weird").
- **Best for:** Dev tools, frameworks, APIs, open-source launches, "X in 100 seconds", AI coding news, programming language comparisons.
- **Build recipe:** HyperFrames for code-card scenes and animated highlights; Remotion for data-driven code comparisons; ffmpeg for fast cuts, terminal screen recordings and audio.
- **Avoid:** jokes that make the video longer than the information; outdated docs or API screenshots; a slow first 10 seconds.

<a id="vox-video-essay"></a>
### 10. Vox Video Essay Collage (`vox-video-essay`)
**Family:** Authority & Depth | **Energy:** medium | **Face:** optional | **Platforms:** YouTube, Reels, Shorts, TikTok | **Sweet spot:** 6-20min long form, 60-90s cutdowns

- **Style:** Archival collage, maps and charts under a calm authoritative voice that leaves the viewer feeling smarter.
- **Look:** Parchment `#F3EBDD` or dark slate backgrounds with archival photos, stock footage, maps and screenshots. Ink `#1B1B1B`, editorial red `#D7263D`, deep blue `#1F4E79`, yellow `#F2B705` used as highlighters.
- **Type & graphics:** Condensed sans for headlines (Oswald, Archivo Condensed) plus a serif for quotes (Source Serif, Georgia). Maps with highlighted regions, annotated screenshots, labeled photo cutouts with thin leader lines, source strips.
- **Rhythm & captions:** A new visual every 4-8s, timed to clauses in the script. On-screen text is sparse: a key term here, a date stamp there. No word-by-word captions needed on long-form.
- **Sound:** Calm voiceover at the center; minimal ambient or light pulsing bed; a soft drum or tape-stop accent on major transitions only.
- **Hook recipe:** A single counterintuitive fact or "why" question over a striking archival image, then a 2-sentence roadmap of what the viewer will understand by the end.
- **Best for:** Tech history, policy, "why did X happen", industry shifts, economics of AI, rise-and-fall stories.
- **Build recipe:** HyperFrames for map/collage/headline scenes; ffmpeg to crop and grade archival footage; `media-use` for archival stills, maps and the bed; `youtube-to-notes` if researching a reference video first.
- **Avoid:** wall-to-wall archival footage with no argument; unlabeled maps; copying a specific essayist's voice or phrasing.

<a id="documentary-realism"></a>
### 11. Documentary Realism (`documentary-realism`)
**Family:** Authority & Depth | **Energy:** medium | **Face:** optional | **Platforms:** YouTube, Reels, Shorts | **Sweet spot:** 8-25min long form, 45-90s cutdowns

- **Style:** Filmic slow push-ins, grain, maps and real footage that make a tech story feel like a thriller.
- **Look:** Deep blacks `#0E0E10`, teal shadows `#163A3F`, warm highlights `#F1D9B5`; 8-12% film grain, light vignette, 24fps feel. Real footage, screen recordings, documents and map animations. Letterbox or subtle 2.39:1 bars if the source supports it.
- **Type & graphics:** Oswald or a grotesk for chapter titles, Georgia or a serif for quotes and documents. Maps and timelines appear on screen with location pins and dates; lower thirds are small and factual.
- **Rhythm & captions:** 4-8s shots with slow push-ins; visual change every 4-6s in Shorts cutdowns, every 8-12s in long form. Let lines breathe; cut on the emotional beat.
- **Sound:** Low drone or pulse bed; real sound from footage where available; voiceover is measured, not shouted. Silence before the reveal is a tool.
- **Hook recipe:** Open on a concrete scene or artifact ("this is the chip that runs your bank"), slow push-in, then a question that promises a story arc.
- **Best for:** Investigations, leaks, lawsuits, chip wars, geopolitics of tech, hacking stories, "the fall of X".
- **Build recipe:** ffmpeg for grade, grain, vignette and letterbox; HyperFrames for maps, timelines and document callouts; `media-use` for real footage, drone beds and archival assets.
- **Avoid:** over-dramatizing a product launch; unlicensed news footage; fake urgency in the voiceover; a story with no reporting to stand on.

<a id="clean-ui-explainer"></a>
### 12. Clean UI Explainer (`clean-ui-explainer`)
**Family:** Authority & Depth | **Energy:** medium | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 30-90s short, 2-5min long

- **Style:** Crisp UI mockups, animated cursors and step callouts that make software feel effortless.
- **Look:** White or `#F7F8FA` canvas, ink `#0F172A`, one blue accent `#2563EB`, success green `#10B981`. Rounded 12-20px cards, soft shadows, lots of padding, a light grid or dot pattern when the layout needs structure.
- **Type & graphics:** Inter or Geist, semibold headings; animated cursor, click ripples, numbered step chips, dashed connectors, before/after card flips, checkmark circles.
- **Rhythm & captions:** One idea per 3-5s. Cursor moves (350-500ms ease-out), click, UI responds, callout appears. Transitions are quick slides or morphs, never noisy. Captions are short step titles at the top or bottom safe zone.
- **Sound:** Minimal clicks and soft pop SFX synced to cursor actions; light clean electronic bed at -22 dB.
- **Hook recipe:** Show the painful before state for 1-2s ("manually doing X"), then a single click wipes to the clean after state.
- **Best for:** SaaS features, app tutorials, dev tools, dashboards, AI workflows, onboarding, automations.
- **Build recipe:** HyperFrames is the primary tool (HTML/CSS UI replicated as animated components); Remotion when the UI is React; ffmpeg to composite real screen recordings with the animated layers.
- **Avoid:** unreadable scaled-down full-screen UI; cursor moving without purpose; tiny text under 24px in 9:16.

<a id="data-story"></a>
### 13. Data-Visual Story (`data-story`)
**Family:** Authority & Depth | **Energy:** medium | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 20-60s short, 5-10min long

- **Style:** One accent color, animated counters, charts and maps that turn numbers into a narrative.
- **Look:** Deep navy `#0F172A` (or clean white) canvas, off-white text `#F8FAFC`, cyan accent `#22D3EE`, compare accent `#F472B6`. Large numbers, thin gridlines, no chartjunk.
- **Type & graphics:** Inter or a grotesk for labels, JetBrains Mono for big numbers. Count-up numbers, bars racing, line draw-ons, highlighted regions on maps, one annotation per chart ("this is where it changed").
- **Rhythm & captions:** Chart builds over 2-3s, holds for 2s, then resolves into the takeaway text. A new number or chart every 5-8s. Captions state the insight, not the axis labels.
- **Sound:** Clean tick SFX under counters, subtle sub-drop on the key number, minimal tech bed at -22 dB.
- **Hook recipe:** Open on the most shocking number, large and centered ("95% of AI pilots fail"), then promise the reason in the next 2 seconds.
- **Best for:** Benchmarks, surveys, market growth, pricing comparisons, funding data, model comparisons, yearly recaps.
- **Build recipe:** Remotion for data-driven charts and count-ups (JSON in, animation out); HyperFrames for chart scenes with HTML/SVG; ffmpeg for final assembly and loudness.
- **Avoid:** invented or unsourced numbers; more than 2 accent colors; showing a spreadsheet when one number would do.

<a id="blueprint-schematic"></a>
### 14. Blueprint Schematic (`blueprint-schematic`)
**Family:** Authority & Depth | **Energy:** medium-low | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 20-60s short, 5-15min long

- **Style:** Blueprint grid, white linework, exploded views and technical labels for how-tech-works stories.
- **Look:** Blueprint blue `#0B1F3A` or `#0F2A4A`, grid at 24-40px and 40-55% opacity, linework in `#DCEBFF`, accent `#63C7FF`, warning amber `#FFB703` for the one part that fails or matters.
- **Type & graphics:** IBM Plex Mono or Space Mono for labels and measurements; a bold grotesk for the big title. Dimension arrows, callout lines at 45 degrees, exploded layers, numbered parts, small crosshair markers.
- **Rhythm & captions:** One layer or part per 4-6s: grid draws in, component appears, label types on, highlight pulses. Slow 12-20% zoom-outs reveal the full system. Narration explains the function, labels name the parts.
- **Sound:** Technical and restrained: soft servo or draw-on SFX, low pulsing bed, clean voiceover.
- **Hook recipe:** Begin with the whole system as a clean blueprint, then zoom to the single tiny part that makes it work ("this is the part everyone forgets").
- **Best for:** System design, how chips/GPUs/CPUs work, networking, cloud infrastructure, cryptography basics, teardowns, "how X actually works".
- **Build recipe:** HyperFrames with SVG line drawing and CSS grid backgrounds; Remotion for parameterized schematic components; ffmpeg for voiceover sync and compression.
- **Avoid:** fake precision (wrong labels or invented specs); too many labels at once; low-contrast lines on dark blue.

<a id="terminal-hacker"></a>
### 15. Terminal / Hacker (`terminal-hacker`)
**Family:** Authority & Depth | **Energy:** medium | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 15-45s short, 3-10min long

- **Style:** Black screen, monospace type, typing reveals and log output that make tech feel live and slightly dangerous.
- **Look:** `#000000` or `#050805` background, phosphor green `#33FF66` as primary text, amber `#FFB000` for warnings, muted gray for dimmed logs. Optional faint scanlines (5-8% opacity) and a soft corner glow.
- **Type & graphics:** JetBrains Mono, Fira Code or IBM Plex Mono, 16-24px in 9:16. Blinking block cursor, typing at 8-16 chars per beat burst, progress bars, fake `[OK]` / `[WARN]` log tags, ASCII boxes.
- **Rhythm & captions:** Lines appear faster than real typing but slower than a cut; coalesce 2-4 lines per second. Zoom into the one important line and dim everything else. A full-screen command output is a shot, a reaction overlay is the next.
- **Sound:** Mechanical keyboard clacks, soft beeps, low hum bed; voiceover or none. No melody-forward music.
- **Hook recipe:** Type the first command large on a black screen, hit enter, and let the punchline or the stakes appear in the output.
- **Best for:** Cybersecurity, hacking news, Linux/CLI tools, DevOps, programming concepts, "this command saves hours", open-source projects.
- **Build recipe:** HyperFrames or Remotion for the terminal simulation (typed lines, cursor, progress bars); ffmpeg for real terminal capture, scanlines and audio cleanup.
- **Avoid:** unreadable walls of real logs; typing animation so slow it tests patience; showing secrets, tokens or IPs; fake hacking cliches that misinform.

---

## Aesthetic-First (the look is the hook)

<a id="retro-crt"></a>
### 16. Retro CRT / VHS (`retro-crt`)
**Family:** Aesthetic-First | **Energy:** medium | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 15-45s

- **Style:** VHS noise, scanlines and chromatic aberration wrapped around a 4:3 window for nostalgia-tech.
- **Look:** Dark `#0C0C0C` canvas with a centered 4:3 "screen" inside 9:16; limited palette of cyan `#00E5FF`, magenta `#FF3EA5` and amber `#FFB000`. Scanlines, tape wobble, RGB split 2-4px, occasional tracking bars.
- **Type & graphics:** VT323 or a pixel display font for UI and labels; Press Start 2P only for small accents. Fake OS windows, pixel cursors, cassette/VHS OSD stamps ("PLAY", "00:12:04"), chapter cards that look like teletext.
- **Rhythm & captions:** 2-4s shots with scanline/flicker; transitions are channel changes, tape glitches or hard cuts on a CRT buzz. Captions in monospace pixel font, one line at a time.
- **Sound:** CRT hum, tape hiss, dial-up or chiptune beds, VHS click on cuts. Voiceover can be clean and calm against the noisy texture.
- **Hook recipe:** Open on a glitch burst into a retro UI with a bold pixel-font question ("what if Windows 95 had AI?").
- **Best for:** Retro gaming, vintage hardware, Windows 95/XP nostalgia, old-web stories, demoscene, gaming hardware retrospectives.
- **Build recipe:** ffmpeg for scanlines, noise, chroma shift and 4:3 pillarboxing; HyperFrames for the fake OS/teletext UI inside the window; `media-use` for CRT sound beds.
- **Avoid:** applying the glitch to text that must be read; letting noise hide the footage; using the aesthetic to make claims look "hacked" when they are not.

<a id="y2k-frutiger-aero"></a>
### 17. Y2K / Frutiger Aero (`y2k-frutiger-aero`)
**Family:** Aesthetic-First | **Energy:** medium | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 15-40s

- **Style:** Glossy aqua gradients, bubbles and translucent glass that make tech feel sunny and optimistic again.
- **Look:** Aqua gradients from `#7FDBFF` to `#00B3FF` with `#B8F2E6` highlights and `#A8E10C` lime accents; glassy icon badges, water droplets, lens flares, skeuomorphic buttons, soft clouds or meadow greens. Deep blue `#003B73` for readable text.
- **Type & graphics:** Rounded friendly sans (Nunito, Fredoka) or glossy chrome Y2K display for hero words. Glossy orbs, translucent capsules, skeuomorphic window chrome, little green check buttons.
- **Rhythm & captions:** Slow and pleasant: 4-8s shots, gentle 8-15% scale-ins, floating bob loops. Captions in a rounded white pill with blue text, one line at a time.
- **Sound:** Bright ambient pads, bubbly pops, soft digital chimes, water-drop SFX. Nostalgic but clean, not frantic.
- **Hook recipe:** Open on a glossy icon or bubble-filled frame with a "remember when tech felt this good?" question, then reveal the modern tech twist.
- **Best for:** Y2K/2000s nostalgia, UI design history, retro-futurism, "tech felt more fun before" essays, gen-Z nostalgia, app design commentary.
- **Build recipe:** HyperFrames for HTML/CSS glass and gradient scenes; Remotion for bubble particle systems; ffmpeg for bloom, saturation and lens flares; `media-use` for generated bubble/glass assets.
- **Avoid:** making text low-contrast on bright gradients; layering so many effects that it looks like a 2007 screensaver; being nostalgic without adding a present-day insight.

<a id="synthwave-cyberpunk"></a>
### 18. Synthwave / Cyberpunk Neon (`synthwave-cyberpunk`)
**Family:** Aesthetic-First | **Energy:** high | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 10-30s short, 30-60s teaser

- **Style:** Magenta-cyan glow, grid horizons and chrome type for future-tech hype.
- **Look:** Violet night `#0B0221`; neon magenta `#FF2BD6`, cyan `#00F0FF`, purple `#7B2BFF`, sunset orange `#FF8A00`. Perspective grid horizon, rim-lit hardware, chrome or beveled titles, bloom and light streaks.
- **Type & graphics:** Orbitron, Michroma or Rajdhani for headings; thin UI ticks, scan bars, coordinates, HUD brackets around the product.
- **Rhythm & captions:** Cut on beat every 1-2s in a 10-20s teaser; glow pulses and grid parallax on drops; captions are short labels or one line of chrome type, never paragraphs.
- **Sound:** Synthwave, dark synth or phonk-like instrumental with a clear drop; risers into the reveal; no quiet acoustic textures.
- **Hook recipe:** Start on the drop: product silhouette rim-lit, grid rushing forward, 2-4 word chrome title slamming in.
- **Best for:** Futuristic hardware, gaming gear, AI model teasers, VR/AR, "the future of X" reels, event promos.
- **Build recipe:** HyperFrames/Remotion for the grid, glow and HUD overlays; ffmpeg for bloom, chromatic glow and beat-synced cuts; `media-use` for the synth bed and SFX.
- **Avoid:** using neon on a mundane topic with no future angle; glow blurring product details; long text in a display font.

<a id="neo-brutalist"></a>
### 19. Neo-Brutalist Bold (`neo-brutalist`)
**Family:** Aesthetic-First | **Energy:** high | **Face:** optional | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 15-45s

- **Style:** Paper background, thick black borders, hard shadows and blunt type for loud, screenshot-able opinions.
- **Look:** Paper `#F4F1EA` or bright yellow/blue blocks; ink `#0A0A0A`; accents `#FF5C00` orange, `#2D5BFF` blue, `#B6FF3B` lime. Thick 4-6px black outlines, hard offset shadows (8px 8px 0 #000), no gradients, no blur.
- **Type & graphics:** Archivo Black, Space Grotesk Bold, or Anton; sticker labels at slight rotations; oversized numbers; browser/chat screenshot cards with chunky borders; highlighter rectangles behind keywords.
- **Rhythm & captions:** Hard cuts and slam-ins: elements land at 100-110% then settle. One bold statement per 2-3s, then a visual "receipt" (screenshot, chart, quote card). Captions are part of the layout, not subtitles.
- **Sound:** Punchy drums, bass hits, camera-shutter and stamp SFX; voiceover can be conversational over the top.
- **Hook recipe:** A giant blunt claim on a flat color block with a hard shadow, then a screenshot that appears to prove it.
- **Best for:** Hot takes, startup/VC commentary, AI predictions, rants, design commentary, "unpopular opinion" content.
- **Build recipe:** HyperFrames (HTML/CSS gives exact borders, shadows and layout fast); Remotion for screenshot cards and grid layouts; ffmpeg for audio hits and final assembly.
- **Avoid:** using brutalist styling on a nuanced tutorial where hierarchy matters; more than 3 accent colors; illegible body text.

<a id="minimal-white"></a>
### 20. Minimal White-Space (`minimal-white`)
**Family:** Aesthetic-First | **Energy:** low | **Face:** none | **Platforms:** Reels, TikTok, Shorts, YouTube | **Sweet spot:** 15-40s

- **Style:** Warm white space, one accent and slow, confident type reveals that whisper premium.
- **Look:** Warm white `#FAF9F6` or pure white; ink `#111111`; one accent only (`#FF5A36` orange or `#1F6FEB` blue). Huge margins (40%+ negative space), tiny product or UI detail, soft daylight shadows.
- **Type & graphics:** Neue Haas Grotesk, Inter Light/Medium or SF Pro, generous tracking on labels. Small caption lines, thin rules, one circled or underlined phrase. No stickers, emojis or memes.
- **Rhythm & captions:** Few, big moves: 4-8s shots, gentle 8-12% scale-ins, 400-600ms ease-outs, slow fades. Let a sentence sit. Captions centered, 4-6 words per line, plenty of air.
- **Sound:** Soft ambient or piano bed, gentle chimes on reveals, intimate close-mic voiceover with room to breathe.
- **Hook recipe:** A quiet, confident one-line statement on a nearly empty frame ("the best tech purchase I made this year cost $12") held for 1.5s before the reveal.
- **Best for:** Design/dev-tool brand films, productivity, workspace philosophy, Apple-adjacent commentary, quiet product tips, founder essays.
- **Build recipe:** HyperFrames for typography-led scenes; Remotion for scroll-like UI reveals; ffmpeg for the soft grade and audio; `media-use` for minimal piano/ambient beds.
- **Avoid:** low-contrast gray text; slowness with no payoff; a trend that does not fit a "quiet" brand voice.

<a id="bento-glass"></a>
### 21. Bento Glassmorphism (`bento-glass`)
**Family:** Aesthetic-First | **Energy:** medium | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 20-50s

- **Style:** A grid of frosted glass cards presenting a toolkit or feature set one tile at a time.
- **Look:** Deep gradient `#0F0C29` to `#302B63` to `#24243E` (or a soft pastel gradient); glass cards at `rgba(255,255,255,0.08)` with a 1px `rgba(255,255,255,0.18)` border and 20px backdrop blur. Accents: violet `#A78BFA`, cyan `#22D3EE`, pink `#F472B6`.
- **Type & graphics:** Inter or SF Pro; 24px rounded card corners; small icons, tag chips, mini charts and screenshots inside tiles. A subtle moving gradient blob behind the grid keeps it alive.
- **Rhythm & captions:** Tiles pop in one by one every 2-4s with a 120ms stagger; the active tile scales to 104% and others dim to 70%. Number and title the tiles; captions become the tile labels.
- **Sound:** Soft UI pops and glassy ticks on each tile; smooth electronic bed at -22 dB.
- **Hook recipe:** Start with the full grid half-empty, then slam the tiles in fast, revealing the count ("5 AI tools that replace a whole stack"), before settling into one-tile-at-a-time detail.
- **Best for:** AI tool stacks, feature roundups, app collections, productivity systems, "free resources" reels, product feature tours.
- **Build recipe:** HyperFrames is ideal (CSS grid + backdrop-filter glass cards); Remotion for data-driven tiles; ffmpeg for the background gradient loop and audio.
- **Avoid:** glass on glass on glass; tiny unreadable tiles; every tile looking equally important so none lands.

---

## Cinematic & Human

<a id="apple-keynote"></a>
### 22. Apple-Style Launch Film (`apple-keynote`)
**Family:** Cinematic & Human | **Energy:** low | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 15-45s

- **Style:** Void-like set, slow light sweeps, floating product and one line of type at a time.
- **Look:** Pure black `#000000` or studio white `#F5F5F7`; product floating or rotating slowly with rim light; soft gradient accent `#2997FF` at most. No clutter, no textures, no stickers.
- **Type & graphics:** SF Pro Display or Inter tight, semibold, large; one line at a time, 3-7 words. Specs appear briefly as fine print, then leave. Feature names are given room.
- **Rhythm & captions:** 3-5s shots; slow dolly or orbit, a light sweep across the surface, then a clean cut to type. Silence between lines is intentional. 2-4 lines total in 15-30s.
- **Sound:** Minimal ambient swell, a single deep impact on the reveal, or complete silence under the first title. Voiceover is calm and sparse ("This is X.").
- **Hook recipe:** A dark frame, a single rim-light reveal of the product silhouette, and one short line of type landing exactly on the music hit.
- **Best for:** Product launches, feature reveals, app/SaaS promos, AI model announcements, teaser brand films.
- **Build recipe:** HyperFrames for typography and layout; Remotion for product orbit/float if using 3D-ish assets or transparent renders; ffmpeg for light sweeps, grade and audio mix; `media-use` for product cutouts and ambient beds.
- **Avoid:** overcrowding with specs; using a cheap render that cannot carry the silence; copying a specific brand's logo, trade dress or tagline.

<a id="cinematic-broll-ramp"></a>
### 23. Cinematic B-roll + Speed Ramps (`cinematic-broll-ramp`)
**Family:** Cinematic & Human | **Energy:** medium-high | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 20-45s

- **Style:** 24fps filmic b-roll, speed ramps on the beat, letterbox bars and a restrained teal-warm grade.
- **Look:** Teal shadows `#0F2E33`, warm highlights `#F2C89B`, filmic contrast, light grain. Desk setups, gear macro shots, hands on keyboards, monitor glow, travel/event contexts. Letterbox bars even in 9:16.
- **Type & graphics:** Druk/Oswald condensed or no type at all; one location/gear label in a corner; minimal timecode or frame markers for texture.
- **Rhythm & captions:** Real-time 24fps feel; 0.4-1s speed ramps (0.5x into 4x) landing on the beat; 1-3s b-roll shots chained by speed ramps and match cuts. No captions unless the piece has a spoken hook.
- **Sound:** Music-led: cinematic hip-hop, electronic or lo-fi with clean drops; whoosh and tape-stop SFX on ramps.
- **Hook recipe:** Start mid-ramp into a hero shot of the gear or setup with the beat dropping at the same moment.
- **Best for:** Desk setup tours, gear showcases, event recaps, studio tours, "a day with my tech", camera/creator gear.
- **Build recipe:** ffmpeg for speed ramps (`setpts`), grade, grain and letterboxing; HyperFrames for the tiny labels; `media-use` for the music bed and SFX; an NLE is fine if you prefer, keep the grade recipe in ffmpeg for reuse.
- **Avoid:** ramping without music sync; over-sharpening; 10 consecutive whip-pans with no calm shot to contrast.

<a id="phone-first-cinematic"></a>
### 24. Phone-First Cinematic (`phone-first-cinematic`)
**Family:** Cinematic & Human | **Energy:** medium-low | **Face:** optional | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 20-60s

- **Style:** Shot on a phone, graded and paced like film: gimbal moves, one LUT, light grain.
- **Look:** Natural warm highlights and muted colors from one LUT applied to everything; 3-5% grain; controlled exposure. Intentional framing: foreground, leading lines, negative space. Night shots use available light, not a harsh LED.
- **Type & graphics:** Small clean sans for a title or caption; no sticker graphics; at most one lower-third. Let the composition carry the frame.
- **Rhythm & captions:** 2-4s shots with slow gimbal pushes and reveals; cuts land on breath or beat; a few deliberate static holds. Captions only if there is dialogue, styled as plain white sans with a shadow.
- **Sound:** Natural ambience plus a restrained cinematic bed; real sound (keyboard, street, fans) mixed cleanly.
- **Hook recipe:** One beautifully framed moving shot with a single line of context ("this is how I edit on a phone"), no fast cuts.
- **Best for:** Solo-creator travel/tech vlogs, day-in-the-life, student/engineer life, campus/office tours, creative process videos.
- **Build recipe:** ffmpeg for stabilization if needed, single-LUT grade, grain and audio; HyperFrames/Remotion only for the one title; `media-use` for the LUT and bed.
- **Avoid:** switching LUTs between shots; over-cropping phone footage until it is mushy; fake cinema bars on already cramped vertical shots.

<a id="talking-head-static"></a>
### 25. Talking-Head Static (`talking-head-static`)
**Family:** Cinematic & Human | **Energy:** medium | **Face:** required | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 30-90s short, 5-15min long

- **Style:** One angle, one take, clean sound and hard-cut paragraphs; trust beats production value.
- **Look:** Real room, warm key light, soft background, shallow depth of field. No grade gimmicks. Captions white with one accent underline bar `#FFD400` on keywords; optional small title card at the top.
- **Type & graphics:** Inter or SF Pro semibold captions, slightly off-center bottom, 2 lines max. No b-roll unless a quick proof clip is required; no stock footage.
- **Rhythm & captions:** One locked camera angle for the whole piece; hard cuts between paragraphs remove pauses. Change something every 20-30s (zoom 5%, punch-in, on-screen quote) to reset attention.
- **Sound:** Close-mic voice, clean noise floor, no music or a barely audible bed; room tone kept consistent across cuts.
- **Hook recipe:** Start directly with the strongest sentence, no "hey guys"; bold claim or personal stake in the first 2s.
- **Best for:** Founder/engineer commentary, AI news analysis, career and fundraising lessons, expert opinions, salary/career takes, industry rants.
- **Build recipe:** ffmpeg for silence removal, loudness, captions burn-in and paragraph jump cuts; HyperFrames/Remotion for the occasional quote card; `media-use` only for a bed if needed.
- **Avoid:** poor audio or bad lighting (this style lives or dies on voice and face); hiding the face with full-screen text; reading a script on a teleprompter.

<a id="hands-only-asmr"></a>
### 26. Hands-Only ASMR (`hands-only-asmr`)
**Family:** Cinematic & Human | **Energy:** low | **Face:** none | **Platforms:** TikTok, Reels, Shorts, YouTube | **Sweet spot:** 15-45s

- **Style:** Overhead hands doing the work with clean diegetic sound and no music or captions.
- **Look:** Overhead 90-degree or 45-degree angle on a matte desk `#1A1A1A` or warm wood; natural color with a slight warm lift. Hands, tools and parts are the only cast.
- **Type & graphics:** None, or a tiny title at the start ("building my new keeb"). No stickers, no arrows, no progress bars.
- **Rhythm & captions:** Real-time or 1.2-2x; cut only between meaningful steps; hold on satisfying moments (first switch press, keycap snap, cable click). No captions.
- **Sound:** Diegetic only: key clacks, screwdriver ratchets, plastic clicks, foam on desk. Clean, close, no hiss. This is the entire soundtrack.
- **Hook recipe:** Start with the most satisfying sound and action already in progress (a switch snapping in, a keycap seating), not with a logo or intro.
- **Best for:** Keyboard builds, PC builds, teardowns, unboxing, cable management, desk setup assembly, repair, camera gear prep.
- **Build recipe:** ffmpeg for speed changes, audio denoise/gain and warm grade; no motion layer needed; `media-use` only for cleanup tools, not music.
- **Avoid:** adding background music that drowns the diegetic sound; shaky overhead rigs; cutting mid-step so the viewer loses the process.

<a id="flat-lay"></a>
### 27. Aesthetic Flat-Lay (`flat-lay`)
**Family:** Cinematic & Human | **Energy:** low | **Face:** none | **Platforms:** Reels, TikTok, Shorts, YouTube | **Sweet spot:** 15-30s

- **Style:** Soft-lit top-down objects dropped and panned in sequence over a pastel surface.
- **Look:** Pastel backdrop (blush `#EADFD3`, sage `#DCE5D5` or cream `#F2E8DF`), warm amber window light, soft long shadows; 45-degree or top-down angle. Objects arranged with breathing room; each one lands in sync with the beat or a chime.
- **Type & graphics:** A small serif or clean sans title ("what is in my tech pouch"), tiny name labels that appear next to each object; no heavy graphics.
- **Rhythm & captions:** One object per 1.5-2.5s: enters from off-frame, settles with a tiny bounce; camera pans slightly to each new item. 8-12 objects maximum; end on the full grid and hold 2s.
- **Sound:** Soft paper/desk taps or chimes per object, gentle acoustic or piano bed; optional calm voiceover naming each item.
- **Hook recipe:** First object drops in with a clean tap on beat 1 and the title appears; the full collection is teased by showing the empty grid first.
- **Best for:** EDC, "what is in my bag", desk accessories, gadget lineups, gift guides, app/stationery collections, favorites roundups.
- **Build recipe:** HyperFrames/Remotion for object drop animations from cutout PNGs; ffmpeg for the warm grade and sound sync; `media-use` for cutouts/generated backdrops and soft SFX.
- **Avoid:** cluttered compositions; harsh overhead lighting; labels that do not match the object shown; more than 12 items.

---

## Safe combinations (main style + one accent)

| Main style | Safe accent | Example use |
| --- | --- | --- |
| Clean UI Explainer | Neo-Brutalist | Bold chapter cards between clean UI steps |
| Premium Minimal Review | Data Story | One clean benchmark chart every few minutes |
| Vox Video Essay | Blueprint Schematic | A schematic of how the system works mid-essay |
| Documentary Realism | Data Story | One full-screen stat card on a dark frame |
| Brainrot Stack | Kinetic Caption Pop | Caption layer is the pop system over the stack |
| Bento Glass | Clean UI Explainer | Glass tile expands into a real UI walkthrough |
| Talking-Head Static | Kinetic Caption Pop | Captions styled per word over the static take |
| Synthwave / Cyberpunk | Audio-Reactive Loop | Beat-pulsing product loop inside a launch teaser |

Anything not on this table is allowed only if the accent stays under 15% of screen time and does not fight the main style's pacing.

## Quick chooser (if you cannot run the picker)

- No face, no voice, only a topic? -> Clean UI Explainer, Data Story, Blueprint Schematic, Terminal/Hacker, Bento Glass, Synthwave/Cyberpunk, Y2K/Frutiger Aero, Retro CRT, Apple-Style Launch Film, Cinematic B-roll, Hands-Only ASMR, Flat-Lay, Audio-Reactive Loop, Minimal White-Space.
- Face on camera, high energy? -> Greenscreen News, Neo-Brutalist, Brainrot Stack (front layer).
- Face on camera, trust-first? -> Talking-Head Static, Raw-Premium UGC.
- Voiceover only? -> Fireship-Fast (fast) or Vox Video Essay / Documentary Realism (calm).
- Footage is clean and expensive? -> Premium Minimal Review, Apple-style Launch, Cinematic B-roll, Phone-First Cinematic.
- Topic is a software product? -> Clean UI Explainer or Bento Glass.
- Topic is an opinion or news? -> Neo-Brutalist, Greenscreen News, Talking-Head Static, Brainrot Stack.
- Topic is an investigation or history? -> Documentary Realism, Vox Video Essay.
- Topic is a gadget review? -> Premium Minimal Review, Raw-Premium UGC, Hands-Only ASMR, Flat-Lay.
