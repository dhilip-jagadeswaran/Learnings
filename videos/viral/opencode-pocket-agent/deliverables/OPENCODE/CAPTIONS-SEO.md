# Captions & SEO — “The Pocket Agent” (OpenCode + OpenTunnel)

**Final caption:** `caption.txt`
**Lint:** `ig-caption/caption.py --keywords "opencode,opentunnel,remote coding agent"` → **READY** (all 8 checks pass) and `instagram-viral-captions/caption_lint.py` → **100/100** (819/2200 chars, 5 hashtags, first line 77 chars).

---

## Caption (final)

```
Your PC stays home. Your phone steers OpenCode through OpenTunnel. 1 command.

OpenCode is a free, open-source coding agent by Anomaly, with apps for desktop, terminal and mobile plus 200+ model providers. OpenTunnel gives a local server a public HTTPS address, and OpenCode Mobile uses it so your phone can steer a remote coding agent: watch sessions, reply, approve actions or call the agent by voice.

Install and pair:
volta install @opencode/cli
opencode pair --remote
Then scan the QR with OpenCode Mobile (App Store / Google Play) within 5 minutes.

Your PC stays on and online, the phone is only the remote, and TLS ends on your machine, so the relay only moves encrypted bytes.

Follow for more Linux and AI tool explainers from The Linux Dev (@thelinux.dev).

#opencode #codingagent #opensource #ai #developer
```

---

## Hook variants (A/B)

Scored with `hook_lint.py --keyword OpenCode --payoff "phone,pair,tunnel"`:

| # | Hook | Score | Note |
|---|---|---|---|
| A | 1 command: can your phone steer OpenCode? | **87** | Shipped (spoken + on screen) |
| B | Your PC stays home. Your phone steers OpenCode. | 72 | Contrast version |
| C | Your phone can steer OpenCode on your PC. | 72 | Plain statement |
| D | Can your phone steer OpenCode on your PC? | 77 | Question only |
| E | Can your phone control an AI agent on your PC? | 52 | Question loop |
| F | Your PC is at home. Your agent is in your pocket. | 43 | Shorter, visual |
| G | You can leave your laptop closed and still steer your agent. | 43 | Benefit-first |

Variant D (“Can your phone steer OpenCode on your PC?”) is the best alternate hook if this one is Trial-Reeled.

Note: any “2 commands” variant counts the one-time install (`volta install @opencode/cli`) plus pairing. Pairing itself is a single command (`opencode pair --remote`), which is what the voiceover says and what the caption now says.

---

## Hashtags (5, 2026 policy cap)

`#opencode #codingagent #opensource #ai #developer`

Searchable keywords already in the caption: OpenCode, OpenTunnel, coding agent, open source, mobile app, pair, remote, phone, PC, TLS, Volta.

---

## Alt text

> Cream editorial explainer Reel by @thelinux.dev. Huge black type asks “CAN YOUR PHONE STEER OpenCode?” over an OpenCode terminal window and a phone showing the OpenCode Mobile voice screen. The reel shows OpenCode features, the opencode pair --remote terminal command, a QR card, a blind-TLS diagram, and ends with the commands volta install @opencode/cli and opencode pair --remote.

---

## Who would DM this?

A developer who already codes with OpenCode and wants to keep a long session moving while away from the desk, or a phone-first developer who did not know the agent can be steered remotely. The sendable payoff is the two commands at the end.

---

## Pinned comment

```
Commands from the reel:
volta install @opencode/cli
opencode pair --remote

Your PC stays on and online; the phone is only the remote. The pairing link works once and expires in 5 minutes. App: OpenCode on the App Store / Google Play.

Not affiliated with Anomaly. More at opencode.ai/mobile and opentunnel.xyz
```

---

## Packaging notes

- Cover: `OpenCode-Pocket-Agent-Cover.png` (1080×1920, title inside the 1:1-safe center).
- First frame is already a readable poster, so muted autoplay still communicates.
- Loop bridge: the last line echoes “Your PC stays home.”
- Trial-Reel the hook if reach is uncertain; log sends/saves/watch time after publishing.
- Do not imply OpenCode or Anomaly endorses @thelinux.dev. The caption links the official apps.
