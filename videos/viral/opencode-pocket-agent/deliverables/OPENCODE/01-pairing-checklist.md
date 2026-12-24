# 01 · Pairing checklist

**What you need**
- A PC (or server) that will stay on and online, with OpenCode v2 installed.
- A phone with **OpenCode Mobile** (App Store, iPhone · Google Play, Android).

**Steps**
1. Install OpenCode on the PC: https://opencode.ai
2. Install OpenCode Mobile on the phone.
3. On the PC, in a terminal:
   ```
   opencode pair --remote
   ```
4. The first time, OpenCode explains that `--remote` exposes the server to the internet and asks you to accept. Accept it.
5. It prints a **one-time link** and a **QR code**. They work once and expire in **5 minutes**.
6. Scan the QR with the app (or paste the link into its server address field).
7. Your computer's recent sessions open on the phone. Open one to watch it, reply, approve a permission, or start a voice call.

**Same Wi-Fi instead of the tunnel**
```
opencode service set hostname 0.0.0.0   # once
opencode pair                          # no --remote
```

**If it does not work**
- Link expired: run `opencode pair --remote` again.
- Pairing unavailable: it needs the shared background service. Check `opencode service status`; if you disabled it, run `opencode service unset disabled`.
- Corporate/enterprise policy may deny pairing (`experimental.server.pair`). Ask your admin.
- Firewall/VPN may block the tunnel; try the same-Wi-Fi method.

**Honest limits**
- The phone is a **remote**: the agent, files and model calls run on your PC.
- Your PC must stay **on and online** while you use the phone.
- Remote access is **opt-in** and the server is password protected.
