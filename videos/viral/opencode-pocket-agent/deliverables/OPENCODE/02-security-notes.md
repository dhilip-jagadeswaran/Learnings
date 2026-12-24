# 02 · Security notes

**Blind TLS (OpenTunnel)**
- Each client gets a unique `<id>.opentunnel.xyz` hostname.
- TLS terminates **on your machine**, so the relay never holds the certificate private key and never sees HTTP plaintext.
- The relay forwards encrypted bytes only.

**Pairing**
- `opencode pair` issues one-time links (plus a QR of the first) that expire after 5 minutes.
- Paired sessions stay signed in until the server password changes, which signs every session out.
- The server listens on localhost by default. `--remote` is an explicit, prompted opt-in to expose it through OpenTunnel.
- The mobile app still needs your server password / pairing auth; the tunnel URL alone is not access.

**Practical habits**
- Do not screenshot or share a live pairing QR or link.
- Pair on networks you trust; a VPN or your own tunnel is fine.
- To stop exposing the server, close the process or stop the service after pairing.
- The public relay is opentunnel.xyz; teams can self-host with `OPENTUNNEL_API`.

**What it is not**
- Not a way to run the model on the phone.
- Not access without your PC being on.
- Not an endorsement of @thelinux.dev by Anomaly.
