# Instagram Profile Setup - @thelinux.dev

**Checked:** Dec 22, 2026 · Source: logged-out public page (meta tags + rendered text).

## Current profile (as found)

| Field | Current value |
|---|---|
| Display name | `TheLinuxDev` |
| Username | `thelinux.dev` |
| Bio (exact) | `Welcome to the world of Learning Linux and AI` |
| Links in bio | none visible |
| Followers | 14 (rendered; meta tag said 0 - stale) |
| Following | 180 |
| Posts | 7 |
| Profile picture | Cartoon Tux penguin in a circular sci-fi frame on dark navy, "thelinux.dev" wordmark |

## Follow cleanup (Dec 22, 2026)

Goal: 20-35 following so the account reads as a creator, not a consumer. Following famous brand accounts does **not** boost reach - Instagram ranks each Reel on watch time, sends and saves; who you follow is not a ranking input.

Keep list (34):
- Personal (19): `_dhilip18_`, `dhivashini_j11`, `nivetha__magesh`, `prema.manjula`, `vaishali02_10`, `_.im_.divya_._`, `gt_dharnesh`, `_.bharathi_priya._07`, `_sujit_2422`, `_brindhhaa_`, `a_ajay_10`, `charunethiraa`, `prabini1`, `sufyan.______`, `andrew.h.lawendy`, `tijo.b`, `avinashdwivedi24197`, `s.a.ee.d_kh`, `niranj._.nk`
- Tech peers (15): `bytebytego`, `networkchuck`, `techworld_with_nana`, `linuxhandbook`, `itsfoss`, `terminalworld`, `sysxplore`, `linux_dev_ops`, `ubuntu_os`, `linux_foundation`, `tiffintech`, `shreya.techtalks`, `gkcs__`, `takeuforward`, `hiteshchoudharyofficial`, `davidbombal`, `cybersecuritygirl`

Everything else on the following list is unfollowed in scripted batches (see `ig_follow_targets.json`).

## Recommended updates

### 1. Name field (searchable - keep keywords here)
Instagram's Name field is indexed by Search. Current `TheLinuxDev` wastes it.

```text
TheLinuxDev | Linux & C
```
(23 chars, limit is 64. Alternative: `TheLinuxDev - Linux internals`.)

### 2. Bio (limit 150 characters)

**Option A - hook + promise + CTA (recommended):**
```text
Linux & C internals in plain English. Compilers, kernel, memory - one Reel at a time. New video weekly. Comment "BYTES" on the gcc Reel for notes.
```
(~150 - trim if the counter warns)

**Option B - curiosity hook:**
```text
What actually runs when your code runs? Linux, C and the kernel, explained one concept per Reel. Start with the gcc pipeline.
```
(133 chars)

**Option C - search-first (beginners):**
```text
Learn Linux, C and how computers really work - processes, memory, compilers, the kernel. Plain English, no fluff. New Reel weekly.
```
(133 chars)

Rules used: first words carry the topic keywords; one promise; one CTA; no emoji wall; no unverified claims.

### 3. Links
Add one link (Link in bio is the only clickable link there). Suggested: the notes/cheatsheet landing page for the current series (e.g. the C-compilation notes folder published somewhere), or a simple link page if multiple:
- C-compilation notes + `gcc -save-temps` cheatsheet
- Linux filesystem series notes
- Subscribe/contact

### 4. Category
If it is a professional account: `Education` or `Science, Tech & Computing` - makes the account eligible for the right topic classification.

### 5. Profile picture
Keep the Tux sci-fi frame (on-brand, readable at 32px). Refresh only if the palette changes.

### 6. Consistency pass
- Handle, watermark and end card all say `@thelinux.dev` - already consistent.
- Name field + bio should repeat the same 2-3 terms the Reels target (`Linux`, `C`, `kernel`, `compilers`) so Search classification is coherent.
- `following 180` vs `followers 14`: prune follows to a tight 15-30 peer niche list (engaged community beats mass following, per the algorithm-hygiene guidance).

## Why these choices (evidence)

- Instagram: keywords in **content, caption, bio and hashtags** drive Search discovery `[Official, May 31 2023]`.
- Instagram Search matches username, name, bio, captions, hashtags, location `[Official via Hootsuite/Sprout, 2025]`.
- Shares/sends are the top ranking signal; a bio CTA that triggers a DM-friendly action helps `[Official/Reported]`.
- 5-hashtag cap: bio hashtags count toward the post cap - do not put tags in the bio `[Official, 2026]`.
