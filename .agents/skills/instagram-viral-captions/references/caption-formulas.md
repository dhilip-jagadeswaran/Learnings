# Caption formulas

## 1. Hook formulas (first line, <= 125 chars, keyword inside)

| Intent | Formula | Example (C compilation) |
|---|---|---|
| Misconception | "<Common belief> is wrong: <surprising truth>." | "Your CPU has never seen a single line of C. Here's what gcc actually does." |
| Hidden mechanism | "Everyone runs `<cmd>`. Almost nobody sees the <N> steps behind it." | "You run gcc. Almost nobody sees the 4 programs it chains." |
| Stakes / danger | "<Innocent action> can <costly outcome> - here's the guard." | "One `rm` on /tmp can erase a running app's socket - here's why." |
| Contrast | "<Thing A> vs <Thing B>: the difference is <one word>." | "Threads vs processes: the difference is one shared address space." |
| Command | "`<exact command>` explained line by line." | "`ls -li` explained: the number nobody reads." |
| Question | "Why does <observable> happen when <trigger>?" | "Why does your program print garbage after a free()?" |

Rules:
- State the topic term literally - Instagram Search matches caption words.
- No "in this video", no "hey guys", no logo-first phrasing.
- One emoji maximum, only if it carries meaning (👇/💬/⚡).

## 2. Brand caption skeleton

```text
<HOOK LINE - <= 125 chars, primary keyword> <emoji?>

<One-sentence stakes or promise, plain English.>

<Mechanism body: 3-6 short lines. Each line = one idea, exact names kept:
 gcc, cc1, ld, ELF, execve, task_struct, page table ...>

Save the 3-line rule:
1. <takeaway one>
2. <takeaway two>
3. <takeaway three>

<One-line "try it" command or scenario, optional>

Comment "<KEYWORD>" and follow @thelinux.dev for <series promise>.
<What the keyword delivers: cheatsheet + scripts + diagrams>

#tag1 #tag2 #tag3 #tag4
```

Length targets: 450–900 characters for a teaching Reel (well under the 2,200 limit). A caption is not the script - if it needs >1,200 chars, the video is doing too little. Front-load the key detail and even the CTA: only the first sentence is visible in feed `[Reported: Shopify, Dec 2 2026]`, and short captions (<30 words / 120–150 chars) showed the highest ER in a Socialinsider analysis `[Study, n undisclosed]`.

## 3. CTA patterns (ranked by what they feed)

| CTA | Feeds | Use when |
|---|---|---|
| "Send this to someone who <specific pain>." | sends - top signal | topic is a shared frustration ("blames the compiler") |
| "Save this for the next time <situation>." | saves - #2 | reference content (commands, flags, tables) |
| Comment "<KEYWORD>" | comments + DM funnel | deliverable exists (cheatsheet, scripts) |
| "Follow for part 2: <specific next thing>." | follows + retention | series |
| "Which one surprised you? <A> or <B>?" | comments | opinion-ish topics |

Use one primary CTA + at most one secondary. The keyword CTA is brand standard on end cards; the send/save line goes earlier in the caption where it is read.

## 4. Pinned comment pattern

```text
Try it: <command chain> - then open <files>.
Want the full notes + scripts? Comment "<KEYWORD>" and I'll send them. ⚡
```

Or, when no deliverable: post the 3-line rule again + one extra caveat, so the thread is a mini-lesson.

## 5. Alt text pattern

`"<Format/visual style> @thelinux.dev explainer showing <objects in order>, <the outcome>, with <on-screen labels> and a Comment \"<KEYWORD>\" button."`

Write it as a real description with the topic keywords; never "image of".

## 6. Hook-variant table (copy for every video)

| Slot | A (shipped) | B | C |
|---|---|---|---|
| First caption line | | | |
| On-screen hook | | | |
| Cover title | | | |

Test A vs B with Trial Reels; keep C for the carousel companion.

## 7. Anti-patterns

- "Link in bio" spam or bare URLs (Instagram dislikes off-platform links in captions).
- Engagement bait: "tag 10 friends", "follow for follow", giveaway loops - Recommendation-Guidelines exclusion.
- Markdown: backticks, `**bold**`, `[text](url)` render literally.
- Unverified numbers ("10x faster!") - either cite the source in the video notes or cut it.
- Code directives `#include` / `#define` - they become hashtags and count toward 5.
- Emoji walls (>3) and ALL-CAPS shouting.
- Identical captions across posts - rewrite the hook per video.
