# Resume Notes — Prism Download Manager

How Prism's pause/crash-safe resume works, what it checks, and what to do when a server doesn't support ranges.
Verified **2026-12-23** · release **v1.4.3** (2026-12-22).

---

## 1. How resume works

- **Pause/crash safe.** If a download is paused or the app crashes, Prism can pick the file back up instead of starting from zero.
- **Validators first.** Before resuming, Prism checks the server's **ETag** and **Last-Modified** headers for the file.
- **Continues from the exact byte.** When the validators still match, the download resumes at the byte where it stopped — completed data is not re-fetched.

Why ETag + Last-Modified matter: they identify *which version* of the file you started downloading. If a file on the server was replaced in the meantime, the validators change, so the old partial data can't be assumed to belong to the new file. (Exactly how the app presents a validator mismatch in its UI was not recorded in this pass — if a resume ever restarts from 0%, a changed file is the first thing to suspect.)

Practical tips:

- Keep the partial file where Prism saved it; don't rename or move it mid-download if you want the resume to pick up cleanly.
- Resume is most useful on large, stable files (ISOs, model weights, archives) on flaky connections.

---

## 2. Connections setting (the throttle tip)

Prism supports **up to 32 parallel connections per download** (the public demo's details pane showed 16 connections in one view; the setting allows up to 32).

- **Throttled mirror / server caps each connection:** **16 connections** is a good starting point. In the project benchmark (1 GiB, server capped each connection at 4 MiB/s), 16 connections finished in **16.82 s (60.9 MiB/s)** vs **256.06 s (4.0 MiB/s)** for single-connection curl — ~15× faster, and a **tie with aria2c `-x16 -s16`** at **16.79 s (61.0 MiB/s)**.
- **Server allows more:** up to **32** connections is available in settings.
- **Server starts returning `503` on extra connections:** **lower the number of connections.** Prism auto-settles per benchmark C in the project docs (the exact benchmark C figures were not recorded in this pass; see `docs/benchmarks.md`).
- **Fast, unthrottled server or line-rate-limited download:** more connections won't beat your line. On the real-internet test (756 MiB Debian 13.7 netinst from cdimage.debian.org, line ≈ 200 Mbit/s): curl 29.17 s (25.9 MiB/s), aria2c 30.00 s (25.2 MiB/s), Prism 16 conns 30.07 s (25.1 MiB/s). Don't expect a speedup there — the line is the ceiling.

---

## 3. If a server doesn't support ranges

Exact-byte resume and multi-connection splitting both depend on the server supporting **HTTP Range requests**.

- **How to tell (general HTTP behaviour):** if a server ignores a `Range` request and replies `200 OK` with the whole file instead of `206 Partial Content`, it does not support ranges.
- **What that means in practice:** there is no middle byte to jump to and no way to split the file across connections.
  - Treat the download like a plain browser download: let it run to completion in one go.
  - Pausing and resuming **may restart from zero** because the server can't serve a partial range. Don't pause long or expect multi-connection speedups on such servers.
  - Setting more connections won't help (and can even get you rejected on strict servers).
- **What still works:** the download itself (as a normal single stream) once the transfer completes. For big files on servers without range support, prefer a stable connection and don't interrupt it.
- **Not verified here:** whether Prism detects "no range support" and automatically drops to a single connection, or shows a warning, was not recorded in this pass. The safe assumption is: no ranges → no mid-file resume.

---

## 4. Quick checklist before you rely on resume

- [ ] The server supports Range requests (most static file servers, mirrors and CDNs do).
- [ ] The file hasn't changed on the server (ETag + Last-Modified still match at resume time).
- [ ] Same file path/name kept between sessions.
- [ ] Connections tuned to the server: 16 on throttled mirrors, up to 32 if allowed, lower if you see 503s.

---

*Source for benchmark figures: https://github.com/FortoGraphy/prism-download-manager/blob/main/docs/benchmarks.md (dated 2026-10-15, checked 2026-12-23).*
