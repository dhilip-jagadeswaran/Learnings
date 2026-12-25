---
name: tech-fact-check
description: >-
  Verifies every technical claim in a script, caption or diagram before it is
  rendered or published. Use when a video or post states commands, flags,
  version numbers, kernel behaviour, security claims or performance numbers,
  or when the user asks to check accuracy, update stale facts, or audit an
  existing Reel/caption. Produces a claim table with sources, dates and status.
metadata:
  version: "1.0"
---

# Tech Fact Check

Technical content dies by one wrong flag. This skill extracts every checkable claim, verifies it against primary sources, and keeps a dated claim table so old videos can be corrected when facts age.

## What counts as a claim

| Class | Example | Risk |
|---|---|---|
| Command / flag | `gcc -save-temps`, `df -i`, `ls -li` | highest - viewers copy them |
| Version behaviour | "Chrome 159", "kernel 6.x", "systemd 256" | ages fast |
| Security claim | "user mode cannot touch the disk" | must be qualified |
| Performance number | "10× faster", "0 bytes" | needs a source or a cut |
| Historical / naming | "UsrMerge since…", "int 0x80 vs syscall" | often nuanced |
| Diagram label | "ELF header → program headers" | silent errors |

## Workflow

### 1. Extract claims
Read the script/caption/diagram text and list every sentence that could be false. Aim for 10–30 claims per Reel. Skip pure opinions ("this is the cleanest mental model") but mark them as such.

### 2. Verify against primary sources, in this order
1. **Run it** when possible - a sandbox terminal beats any blog. Never invent output.
2. **man pages / `--help`** on the machine of the same family.
3. **Official docs**: kernel.org, gnu.org, systemd.io, python.org, developers.facebook.com.
4. **Specs**: ELF (System V ABI), POSIX, FHS 3.0.
5. Practitioner blogs only for intuition, never as the source.

### 3. Fill the claim table

| # | Claim | Status | Source | Checked | Version scope | Fix |
|---|---|---|---|---|---|---|
| 1 | `/proc/cpuinfo` is 0 bytes but shows text | VERIFIED | `stat /proc/cpuinfo`; man 5 proc | 2026-12-22 | Linux 6.x | - |
| 2 | UsrMerge on "all distros" | CAVEAT | FHS 3.0; distro docs | 2026-12-22 | many modern distros | say "many modern distros" |

Status values: `VERIFIED`, `CAVEAT` (true but needs qualification), `OUTDATED` (fix before publish), `FALSE` (cut), `UNVERIFIED` (cut or mark).

### 4. Apply the accuracy rules
- Never overstate: "may recover", "on one filesystem", "many modern distros", "for unprivileged users".
- Use generic paths in examples (`/home/alex`, `/media/you/USB`) - never a local username or machine path.
- Distinguish "reported by the tool" from "actually true" (e.g. RSS vs PSS, `df` vs `du`).
- If a number has no source, cut it or cite one in the notes.
- Correct published posts too: captions can be edited; wrong commands in a caption are worse than a wrong slide.

### 5. Output
```markdown
## Fact check: <video>
- Claims checked: N | VERIFIED: n | CAVEAT: n | OUTDATED: n | FALSE: n
- Must fix before render: <list>
- Wording changes: <exact before → after>
```

## Failure modes
- Checking against another blog instead of the source.
- Verifying on a different OS/distro than the one shown.
- Treating "works on my machine" as universal.
- Forgetting version scope: a 2024 fact can be wrong in 2026.
- Fact-checking the script but not the on-screen text, caption and pinned comment.
- Citing an AI answer as a source - always follow its citation.
