# OpenCode + OpenTunnel — “The Pocket Agent”

**Format:** Instagram Reel · 1080×1920 · 30 fps · 56.6 s · one continuous story
**Channel:** @thelinux.dev
**Style:** S8 Editorial Motion / Split Comparison (daylight paper collage)
**CTA:** direct install (`volta install @opencode/cli`) · follow @thelinux.dev

---

## Hook

> **1 command: can your phone steer OpenCode?**

---

## Spoken script (12 lines)

| # | Line | Words |
|---|---|---|
| L1 | 1 command: can your phone steer OpenCode? | 7 |
| L2 | This is OpenCode, by Anomaly: a free, open source coding agent for your computer. | 14 |
| L3 | Run it in the terminal, the desktop app, or on your phone, with two hundred plus model providers. | 16 |
| L4 | It runs parallel sessions, asks before risky actions, and can undo changes. | 12 |
| L5 | It connects to other agent harnesses, like Claude Code, Codex, or Pi. | 10 |
| L6 | How do you steer it when you leave the desk? One command, from your phone. | 15 |
| L7 | On your PC, run opencode pair, remote flag. It prints a QR code. | 12 |
| L8 | Scan it with the OpenCode mobile app. The link rides OpenTunnel, a blind TLS tunnel. | 15 |
| L9 | The certificate stays on your PC, so the relay only sees encrypted bytes. | 13 |
| L10 | Your phone can watch sessions, reply, approve actions, or call your agent. | 12 |
| L11 | Keep your PC on and online. The phone is only the remote. | 11 |
| L12 | Install with Volta, follow @thelinux.dev. | 6 |

Voice: Edge-TTS `en-US-AndrewNeural`, rate `−2%`. Music: Mixkit “Ramp It Up”, 119.82 BPM, excerpt from 18.027 s.

---

## Shot list / on-screen text

| Scene | Time | Visual | On-screen |
|---|---|---|---|
| 01 hook | 0.03–2.54 | Huge headline with punch-in + yellow marker sweep; official OpenCode terminal still; phone mock pops in with official Mobile call UI | `THE POCKET AGENT`, `YOUR PC STAYS home.`, `Your phone steers OpenCode.` |
| 02 what | 2.75–13.97 | OpenCode wordmark; definition; official terminal + desktop frames | `MIT LICENSE`, `235K ★ GITHUB`, `22M DEVS / MONTH`, `200+ PROVIDERS`, `DESKTOP · TERMINAL · MOBILE · SDK` |
| 03 features | 14.27–18.90 | Three numbered proof rows | `PARALLEL SESSIONS`, `ASKS BEFORE IT ACTS`, `UNDO CHANGES` |
| 04 connect | 19.28–23.73 | Console hub with harness chips; command types out | `ONE GATEWAY. Any agent.`, `Claude Code · Codex · Hermes · OpenClaw · Pi · Raycast`, `npx @opencode/console setup codex` |
| 05 pivot | 24.04–28.29 | Giant question; PC→phone beam fills to the midpoint | `LEAVE THE DESK?`, `the agent stays on your PC` |
| 06 pair | 28.29–39.09 | Terminal types `opencode pair --remote` and output; QR card; phone | `ONE-TIME LINK · 5 MIN`, `QR → opencode.ai/mobile`, `YOUR PC MUST STAY ON + ONLINE`, `REMOTE ACCESS IS OPT-IN` |
| 07 secure | 39.31–43.66 | PC lock → dashed tunnel → phone; TLS packets move | `TLS ENDS on your PC.`, `OPENTUNNEL · BLIND TLS`, `RELAY SEES ENCRYPTED BYTES ONLY` |
| 08 steer | 44.07–52.58 | Hybrid demo: PC terminal pane linked by `SAME SESSION` to the phone-centered WATCH / REPLY / APPROVE / CALL list (official Mobile footage, permission card, result) | `YOUR PC · the agent runs here`, `YOUR PHONE · remote control`, `SAME SESSION`, `WATCH`, `REPLY`, `APPROVE`, `CALL`, `PC ON + ONLINE · PHONE = REMOTE ONLY`, `official OpenCode captures · same-session story` |
| 09 cta | 52.83–56.58 | Big action card; numbered commands; clean handle; loop echo | `PAIR YOUR PHONE.`, `01 volta install @opencode/cli`, `02 opencode pair --remote`, `03 scan the QR · OpenCode Mobile`, `@thelinux.dev` |

---

## Fact check (verified 2026-12-23)

| Claim in video | Status | Source |
|---|---|---|
| OpenCode is free and open source (MIT) | ✅ | opencode.ai/product; github.com/anomalyco/opencode LICENSE |
| Made by Anomaly | ✅ | opencode.ai/press (“Made by: Anomaly”) |
| Apps for desktop, terminal, mobile, SDK | ✅ | opencode.ai/product |
| 200+ model providers | ✅ | opencode.ai homepage / product FAQ |
| 235K GitHub stars / 22M monthly devs | ✅ on screen | opencode.ai/press (“At a glance”) |
| Parallel sessions | ✅ | opencode.ai/desktop, press |
| Asks before risky actions | ✅ | docs/permissions; Mobile permission prompt |
| Undo changes (snapshots) | ✅ | docs/snapshots |
| Connects other harnesses via Console | ✅ | docs/console/harnesses |
| `opencode pair --remote` → one-time link + QR, 5 min | ✅ | opencode.ai/mobile; docs/cli/commands |
| OpenTunnel is a blind TLS tunnel; TLS ends locally | ✅ | github.com/anomalyco/opentunnel README; docs/trust-boundary.md |
| Phone can watch/reply/approve/call | ✅ | opencode.ai/mobile |
| PC must stay on; phone is the remote | ✅ | opencode.ai/mobile |
| `volta install @opencode/cli` | ✅ | docs install: `npm install -g @opencode/cli`; Volta is an npm-compatible version manager |

**Not claimed:** that the phone runs the model, that pairing works without a PC, that the tunnel replaces server auth, or any download/speed benchmark. Independent explainer, not affiliated with Anomaly.
