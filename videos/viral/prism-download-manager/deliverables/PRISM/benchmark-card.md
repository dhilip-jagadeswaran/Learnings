# Prism Download Manager — Honest Benchmark Card

**Project's own benchmark · 1 GiB · SHA-256 verified · published 2026-10-15 · checked 2026-12-23**
Source: https://github.com/FortoGraphy/prism-download-manager/blob/main/docs/benchmarks.md

## A. Server caps each connection at 4 MiB/s — the "15×" scenario
Throughput, higher is better. Bars: 1 `█` ≈ 2 MiB/s (rounded).

```
curl (1 conn)        ██                              4.0 MiB/s 256.06 s
Prism (16 conns)     ██████████████████████████████ 60.9 MiB/s  16.82 s
aria2c (-x16 -s16)   ██████████████████████████████ 61.0 MiB/s  16.79 s
```

**≈15× faster than curl. Dead tie with aria2c.** (256.06 s ÷ 16.82 s ≈ 15.2×)

## B. 2 GiB, unthrottled localhost — a ceiling test, not the internet
Throughput, higher is better. Bars: 1 `█` ≈ 40 MiB/s (rounded).

```
Prism (8 conns)      ██████████████████████████ 1029.1 MiB/s 1.99 s
curl                 █████████████████           671.5 MiB/s 3.05 s
aria2c (-x8 -s8)     ████████                    323.5 MiB/s 6.33 s
```

## E. Real internet — Debian 13.7 netinst, 756 MiB, cdimage.debian.org, line ≈ 200 Mbit/s
Throughput, higher is better. Bars: 1 `█` ≈ 1 MiB/s (rounded).

```
curl                 ██████████████████████████ 25.9 MiB/s 29.17 s
aria2c               █████████████████████████  25.2 MiB/s 30.00 s
Prism (16 conns)     █████████████████████████  25.1 MiB/s 30.07 s
```

---

## The only caveat that matters

The "15×" is **Prism 16.82 s vs curl 256.06 s** on 1 GiB against a test server that caps every connection at **4 MiB/s**. There it is ~15× faster than **curl**, and a **tie with aria2c** (16.79 s, 61.0 MiB/s).
On a real ~200 Mbit/s mirror, all three land at your line rate: **25.1 vs 25.2 vs 25.9 MiB/s** — splitting cannot beat your line. The 15× only exists when the server throttles each connection.

**Never claim "15× faster than IDM/aria2c".**

> Prism's own line: **"Fast where it matters. Honest everywhere."**

---

Prism Download Manager · free · open source (MIT) · Rust + Tauri · Windows / macOS / Linux · v1.4.3 (2026-12-22)
https://prismdl.site/ · https://github.com/FortoGraphy/prism-download-manager/releases/latest
