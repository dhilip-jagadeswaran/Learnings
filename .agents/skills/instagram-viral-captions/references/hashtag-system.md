# Hashtag system (2026, 5-tag era)

## Hard rules
- **Max 5 tags per post** - caption and comments count together (confirmed: putting tags in the first comment adds no slots). More can block publishing. Instagram Help Center, 2026; Later, Apr 21 2026.
- Tags are **classification and search aids**, not a reach lever (Mosseri, Dec 2025). Never pad to 5 - 3 strong tags beat 5 weak ones.
- Tags go on the last line of the caption, after the CTA.
- Never use `#include`, `#define`, `#ifdef` or any code directive - they become hashtags and eat the budget.
- Zero tags is acceptable when the caption names the topic clearly; 3 is the default, 5 only when every slot is on-topic.

## Tier model (fill by function, not by follower size)

| Tier | Purpose | Slots | Examples (Linux/C pillar) |
|---|---|---|---|
| T1 Topic | exact subject of this Reel | 1–2 | `#cprogramming` `#linuxkernel` `#pointersinc` `#elf` |
| T2 Intent | what the viewer wants to do | 1–2 | `#learnlinux` `#learnc` `#lowlevelprogramming` `#git` |
| T3 Category | broad home, max one | 0–1 | `#linux` `#opensource` `#computerscience` |
| T4 Brand/series | only if curating the page | 0–1 | `#thelinuxdev` `#linuxin60` |

Use CamelCase for multi-word tags (`#CProgramming` reads better; lowercase matching is case-insensitive).

## Starter sets per pillar (hypotheses - verify before first use)

- **Compilation / toolchain:** `#cprogramming` `#gcc` `#linuxinternals` `#learnc` `#linux`
- **Kernel / syscalls:** `#linuxkernel` `#linuxinternals` `#syscalls` `#learnlinux` `#linux`
- **Filesystem / /proc / /dev:** `#linux` `#linuxcommands` `#linuxtutorial` `#learnlinux` `#sysadmin`
- **Processes / threads / scheduling:** `#operatingsystem` `#computerscience` `#linux` `#learnprogramming` `#threads`
- **Memory / pointers / C internals:** `#cprogramming` `#memorymanagement` `#lowlevelprogramming` `#learnc` `#computerscience`
- **Computer architecture (transistors, CPU, DRAM):** `#computerarchitecture` `#howcomputerswork` `#electronics` `#computerscience` `#engineering`
- **Git / open source:** `#git` `#github` `#opensource` `#learntocode` `#developers`
- **Security / hardening:** `#cybersecurity` `#linuxsecurity` `#infosec` `#learnlinux` `#linux`

## Pre-publish page check (30 seconds)
For each tag, open `instagram.com/explore/tags/<tag>/` logged out:
1. Does the page resolve (not "no results")?
2. Is the top grid actually about the topic (not exams, spam, unrelated)?
3. Is it dominated by engagement-bait posts?
Drop any tag that fails 1 or 2. Never "work around" a restricted tag.

## Rotation ledger (append one row per post)

| Date | Video | Pillar | Tags used | Non-follower reach | Sends | Saves | Keep? |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

Rules: no two consecutive posts in a pillar with an identical 5-tag block; keep 1–2 anchor tags per pillar stable, rotate the rest; review monthly, retire tags whose pages decayed.

## Ban list (never use)
Engagement-bait and generic hype: `#fyp` `#foryou` `#foryoupage` `#viral` `#viralvideos` `#explorepage` `#followforfollow` `#f4f` `#l4l` `#followme` `#instagood` `#instadaily` `#photooftheday` `#reelsinstagram` `#reelitfeelit` `#reelsvideo` `#trending` `#instalike` `#likeforlike` `#gainwithme` `#comment4comment`.
Also avoid tags tied to exams/college life (`#btechlife`, `#engineeringstudents`) unless the video is truly aimed at students - they pull the wrong intent.

## Testing
- A/B tags only through Trial Reels (same Reel body, two tag sets) - otherwise reach differences are noise.
- Judge on sends/reach, saves/reach and non-follower reach, never on likes alone.
- Record results in the ledger; after 8 posts per pillar, lock the winning set.
