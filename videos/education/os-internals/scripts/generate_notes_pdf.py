#!/usr/bin/env python3
"""
generate_notes_pdf.py - Generate clean, shareable @thelinux.dev PDF study notes
for any OS Internals episode (01..10) from its notes/, REEL-SCRIPT.md, cheatsheet.md,
and examples/.

Usage:
    python generate_notes_pdf.py videos/education/os-internals/01-program-vs-process
    python generate_notes_pdf.py --all
"""
from __future__ import annotations

import argparse
import base64
import html
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def slug_to_pdf_name(ep_dir: Path) -> str:
    if ep_dir.name == "c-compilation":
        return "C-Compilation-How-C-Becomes-Bytes-Notes.pdf"
    m = re.match(r"^(\d{2})-(.+)$", ep_dir.name)
    if not m:
        return f"{ep_dir.name}-Notes.pdf"
    num, rest = m.group(1), m.group(2)
    words = [w.upper() if w in {"ipc", "cpu", "eevdf", "oom", "elf", "abi"} else w.capitalize() for w in rest.split("-")]
    return f"OS-Internals-{num}-{'-'.join(words)}-Notes.pdf"


def parse_script_meta(rs_text: str, readme_text: str = "", cs_text: str = "") -> dict:
    title = ""
    if readme_text:
        tm = re.search(r'^#\s+([^\n(]+)', readme_text, re.M)
        if tm:
            title = re.sub(r"\s+—\s+OS Internals.*$", "", tm.group(1)).strip()
    if not title and rs_text:
        tm = re.search(r'^#\s+(?:Reel Script\s+—\s+)?"?([^"\n(]+?)"?\s*(?:\([^)]+\))?$', rs_text, re.M)
        if tm:
            title = re.sub(r"\s+—\s+Reel Script.*$", "", tm.group(1)).strip()
    title = title or "Linux & Systems Internals"
    meta = {"title": title, "analogy": "", "keyword": "", "part": "", "voice": "en-US-AndrewNeural", "sources": ""}
    for key, pat in [
        ("analogy", r"\*\*Analogy[^*]*:\*\*\s*(.+)"),
        ("keyword", r"\*\*CTA Keyword:\*\*\s*`?([^`\n]+)`?"),
        ("part", r"\*\*Series / Part:\*\*\s*`?([^`\n]+)`?"),
        ("voice", r"\*\*Voice & Pacing:\*\*\s*(.+)"),
        ("sources", r"\*\*Official Linux Sources:\*\*\s*(.+)"),
        ("sources_alt", r"\*\*Fundamentals Source:\*\*\s*(.+)"),
    ]:
        m = re.search(pat, rs_text)
        if m:
            val = m.group(1).strip()
            if key == "sources_alt" and not meta["sources"]:
                meta["sources"] = val
            else:
                meta[key] = val
    if not meta["analogy"] and readme_text:
        qm = re.search(r">\s*\*\*One-line mental model\*\*\s*\n((?:>\s*.*\n?)+)", readme_text)
        if qm:
            meta["analogy"] = " ".join(re.sub(r"^>\s?", "", ln).strip() for ln in qm.group(1).splitlines() if ln.strip())
    if not meta["keyword"] and cs_text:
        km = re.search(r'Comment\s+"([A-Z0-9_]+)"', cs_text)
        if km:
            meta["keyword"] = km.group(1)
    return meta


def md_inline_to_html(s: str) -> str:
    s = html.escape(s)
    # links [text](url)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<span class="lnk">\1</span>', s)
    # bold **...**
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    # code `...`
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    # italic *...*
    s = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", s)
    return s


def simple_md_to_html(md_text: str) -> str:
    lines = md_text.splitlines()
    out = []
    in_code = False
    code_buf = []
    in_list = False
    list_tag = "ul"
    ol_counter = 1
    in_quote = False
    quote_buf = []
    in_table = False
    table_rows = []

    def close_list():
        nonlocal in_list
        if in_list:
            out.append(f"</{list_tag}>")
            in_list = False

    def close_quote():
        nonlocal in_quote, quote_buf
        if in_quote:
            out.append(f'<blockquote>{" ".join(md_inline_to_html(q) for q in quote_buf)}</blockquote>')
            in_quote = False
            quote_buf = []

    def close_table():
        nonlocal in_table, table_rows
        if not in_table:
            return
        html_rows = ["<table>"]
        for r_idx, row in enumerate(table_rows):
            if r_idx == 1 and all(re.match(r"^[:\-\s]+$", c) for c in row):
                continue
            tag = "th" if r_idx == 0 else "td"
            cells = "".join(f"<{tag}>{md_inline_to_html(c)}</{tag}>" for c in row)
            html_rows.append(f"<tr>{cells}</tr>")
        html_rows.append("</table>")
        out.append("\n".join(html_rows))
        in_table = False
        table_rows = []

    for raw in lines:
        ln = raw.rstrip()
        if ln.strip().startswith("```"):
            close_list()
            close_quote()
            close_table()
            if in_code:
                out.append(f'<pre><code>{html.escape(chr(10).join(code_buf))}</code></pre>')
                code_buf = []
                in_code = False
            else:
                in_code = True
            continue
        if in_code:
            code_buf.append(ln)
            continue
        if not ln.strip():
            close_list()
            close_quote()
            close_table()
            continue
        if re.match(r"^---+$", ln.strip()):
            close_list()
            close_quote()
            close_table()
            ol_counter = 1
            continue
        if re.match(r"^!\[.*\]\(.*\)$", ln.strip()):
            continue
        if ln.strip().startswith("|") and "|" in ln.strip()[1:]:
            close_list()
            close_quote()
            in_table = True
            row_s = ln.strip().strip("|")
            parts, buf, in_bt = [], [], False
            for ch in row_s:
                if ch == "`":
                    in_bt = not in_bt
                    buf.append(ch)
                elif ch == "|" and not in_bt:
                    parts.append("".join(buf).strip())
                    buf = []
                else:
                    buf.append(ch)
            parts.append("".join(buf).strip())
            table_rows.append(parts)
            continue
        close_table()
        if ln.startswith("> "):
            close_list()
            in_quote = True
            quote_buf.append(ln[2:].strip())
            continue
        close_quote()
        if ln.startswith("### "):
            close_list()
            ol_counter = 1
            out.append(f"<h3>{md_inline_to_html(ln[4:].strip())}</h3>")
        elif ln.startswith("## "):
            close_list()
            ol_counter = 1
            out.append(f"<h2>{md_inline_to_html(ln[3:].strip())}</h2>")
        elif ln.startswith("# "):
            close_list()
            ol_counter = 1
            out.append(f"<h1>{md_inline_to_html(ln[2:].strip())}</h1>")
        elif re.match(r"^\s*[-*]\s+", ln):
            if not in_list or list_tag != "ul":
                close_list()
                list_tag = "ul"
                out.append("<ul>")
                in_list = True
            item = re.sub(r"^\s*[-*]\s+", "", ln)
            out.append(f"<li>{md_inline_to_html(item)}</li>")
        elif re.match(r"^\s*\d+\.\s+", ln):
            m_num = re.match(r"^\s*(\d+)\.\s+(.*)$", ln)
            num = int(m_num.group(1))
            if not in_list or list_tag != "ol":
                close_list()
                list_tag = "ol"
                start_attr = f' start="{max(num, ol_counter)}"' if (num > 1 or ol_counter > 1) else ""
                out.append(f"<ol{start_attr}>")
                in_list = True
            ol_counter = max(num, ol_counter) + 1
            out.append(f"<li>{md_inline_to_html(m_num.group(2))}</li>")
        else:
            close_list()
            out.append(f"<p>{md_inline_to_html(ln.strip())}</p>")
    close_list()
    close_quote()
    close_table()
    return "\n".join(out)


def ep01_visual_svg() -> str:
    return """
    <div class="diagram-grid">
      <div class="diag-card">
        <div class="diag-label">1. PROGRAM VS PROCESS &amp; 4 MEMORY ZONES</div>
        <svg viewBox="0 0 640 220" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="26" width="165" height="168" rx="12" fill="#F0FDFA" stroke="#0891B2" stroke-width="2"/>
          <text x="92" y="54" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="13" font-weight="800" fill="#0E7490">PROGRAM (ON DISK)</text>
          <rect x="20" y="72" width="145" height="44" rx="8" fill="#CFFAFE" stroke="#0891B2"/>
          <text x="92" y="99" text-anchor="middle" font-family="Consolas,monospace" font-size="11.5" font-weight="700" fill="#164E63">Instructions (TEXT)</text>
          <rect x="20" y="126" width="145" height="44" rx="8" fill="#FEF3C7" stroke="#D97706"/>
          <text x="92" y="153" text-anchor="middle" font-family="Consolas,monospace" font-size="12" font-weight="700" fill="#78350F">Initial DATA</text>
          <path d="M188 110 H248" stroke="#D97706" stroke-width="3"/>
          <polygon points="246,103 260,110 246,117" fill="#D97706"/>
          <text x="220" y="97" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11" font-weight="700" fill="#B45309">Launch</text>

          <rect x="272" y="14" width="356" height="192" rx="14" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
          <text x="450" y="40" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="13" font-weight="800" fill="#B45309">PROCESS IN RAM (PID + OS State)</text>
          <rect x="288" y="52" width="324" height="30" rx="6" fill="#EDE9FE" stroke="#7C3AED"/>
          <text x="450" y="71" text-anchor="middle" font-family="Consolas,monospace" font-size="11.5" font-weight="700" fill="#4C1D95">STACK ↓ — function calls &amp; locals</text>
          <rect x="288" y="88" width="324" height="34" rx="6" fill="#ECFCCB" stroke="#65A30D"/>
          <text x="450" y="109" text-anchor="middle" font-family="Consolas,monospace" font-size="10.8" font-weight="700" fill="#365314">HEAP ↑ — grows dynamically (large files / objects)</text>
          <rect x="288" y="128" width="324" height="30" rx="6" fill="#FEF3C7" stroke="#D97706"/>
          <text x="450" y="147" text-anchor="middle" font-family="Consolas,monospace" font-size="11.5" font-weight="700" fill="#78350F">DATA — fixed-size globals &amp; constants</text>
          <rect x="288" y="164" width="324" height="30" rx="6" fill="#CFFAFE" stroke="#0891B2"/>
          <text x="450" y="183" text-anchor="middle" font-family="Consolas,monospace" font-size="11.5" font-weight="700" fill="#164E63">TEXT (Locked 🔒) — immutable machine code</text>
        </svg>
      </div>
      <div class="diag-card">
        <div class="diag-label">2. PYTHON / INTERPRETED TRAP (python3 app.py)</div>
        <svg viewBox="0 0 640 120" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="14" width="190" height="40" rx="8" fill="#CFFAFE" stroke="#0891B2" stroke-width="1.8"/>
          <text x="105" y="39" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#164E63">python3 (Real Binary)</text>
          <path d="M210 34 H285" stroke="#0891B2" stroke-width="2.5"/>
          <polygon points="283,28 295,34 283,40" fill="#0891B2"/>
          <rect x="305" y="14" width="322" height="40" rx="8" fill="#E0F2FE" stroke="#0284C7"/>
          <text x="466" y="39" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="13" font-weight="700" fill="#0C4A6E">TEXT Segment (Interpreter CPU Instructions)</text>

          <rect x="10" y="66" width="190" height="40" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
          <text x="105" y="91" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#78350F">app.py (Plain Text)</text>
          <path d="M210 86 H285" stroke="#D97706" stroke-width="2.5"/>
          <polygon points="283,80 295,86 283,92" fill="#D97706"/>
          <rect x="305" y="66" width="322" height="40" rx="8" fill="#FEF9C3" stroke="#CA8A04"/>
          <text x="466" y="91" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="13" font-weight="700" fill="#713F12">HEAP Segment (Loaded &amp; Read as Data)</text>
        </svg>
      </div>
    </div>
    """


def c_comp_visual_svg() -> str:
    return """
    <div class="diagram-grid">
      <div class="diag-card">
        <div class="diag-label">1. GCC 4-STAGE PIPELINE: hello.c → hello (ELF) → CPU EXECUTION</div>
        <svg viewBox="0 0 680 195" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="16" width="108" height="62" rx="9" fill="#F8FAFC" stroke="#64748B" stroke-width="1.8"/>
          <text x="62" y="42" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#0F172A">hello.c</text>
          <text x="62" y="61" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="10.5" fill="#475569">C Source Text</text>

          <path d="M118 47 H142" stroke="#0891B2" stroke-width="2.5"/>
          <polygon points="140,42 150,47 140,52" fill="#0891B2"/>
          <text x="133" y="34" text-anchor="middle" font-family="Consolas,monospace" font-size="9.5" font-weight="700" fill="#0E7490">cpp</text>

          <rect x="152" y="16" width="110" height="62" rx="9" fill="#ECFEFF" stroke="#0891B2" stroke-width="1.8"/>
          <text x="207" y="42" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#164E63">hello.i</text>
          <text x="207" y="61" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="10.5" fill="#0E7490">Expanded C (-E)</text>

          <path d="M264 47 H288" stroke="#7C3AED" stroke-width="2.5"/>
          <polygon points="286,42 296,47 286,52" fill="#7C3AED"/>
          <text x="279" y="34" text-anchor="middle" font-family="Consolas,monospace" font-size="9.5" font-weight="700" fill="#6D28D9">cc1</text>

          <rect x="298" y="16" width="110" height="62" rx="9" fill="#F5F3FF" stroke="#7C3AED" stroke-width="1.8"/>
          <text x="353" y="42" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#4C1D95">hello.s</text>
          <text x="353" y="61" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="10.5" fill="#6D28D9">Assembly (-S)</text>

          <path d="M410 47 H434" stroke="#D97706" stroke-width="2.5"/>
          <polygon points="432,42 442,47 432,52" fill="#D97706"/>
          <text x="425" y="34" text-anchor="middle" font-family="Consolas,monospace" font-size="9.5" font-weight="700" fill="#B45309">as</text>

          <rect x="444" y="16" width="106" height="62" rx="9" fill="#FFFBEB" stroke="#D97706" stroke-width="1.8"/>
          <text x="497" y="42" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#78350F">hello.o</text>
          <text x="497" y="61" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="10.5" fill="#B45309">ELF Object (-c)</text>

          <path d="M552 47 H572" stroke="#16A34A" stroke-width="2.5"/>
          <polygon points="570,42 580,47 570,52" fill="#16A34A"/>
          <text x="565" y="34" text-anchor="middle" font-family="Consolas,monospace" font-size="9.5" font-weight="700" fill="#15803D">ld</text>

          <rect x="582" y="16" width="90" height="62" rx="9" fill="#ECFCCB" stroke="#65A30D" stroke-width="2"/>
          <text x="627" y="42" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#365314">hello</text>
          <text x="627" y="61" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="10.5" fill="#3F6212">ELF + libc</text>

          <path d="M627 80 V102 H170 V116" fill="none" stroke="#0F172A" stroke-width="2.2" stroke-dasharray="5 3"/>
          <polygon points="164,114 170,124 176,114" fill="#0F172A"/>
          <text x="405" y="96" text-anchor="middle" font-family="Consolas,monospace" font-size="10" font-weight="700" fill="#334155">./hello → execve() maps ELF → ld-linux loads libc → _start → main()</text>

          <rect x="18" y="126" width="420" height="54" rx="10" fill="#0F172A"/>
          <text x="228" y="149" text-anchor="middle" font-family="Consolas,monospace" font-size="12" font-weight="800" fill="#FBBF24">CPU Loop: Fetch Bytes (RIP) → Decode → Execute → write() syscall</text>
          <text x="228" y="168" text-anchor="middle" font-family="Consolas,monospace" font-size="10.5" fill="#CBD5E1">7f 45 4c 46 ELF Magic  ·  CPU never sees C syntax, only machine opcodes</text>

          <rect x="454" y="126" width="218" height="54" rx="10" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.6"/>
          <text x="563" y="148" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11.5" font-weight="800" fill="#991B1B">Linux = ELF · MCU = .hex</text>
          <text x="563" y="167" text-anchor="middle" font-family="Consolas,monospace" font-size="10" fill="#7F1D1D">Intel HEX is embedded firmware</text>
        </svg>
      </div>
    </div>
    """


def _b64_img(p: Path) -> str:
    if not p.exists():
        return ""
    mime = "image/jpeg" if p.suffix.lower() in {".jpg", ".jpeg"} else "image/png"
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode('ascii')}"


def rescue_visual_svg(ep_dir: Path) -> str:
    assets = ep_dir / "video" / "assets"
    bsod = _b64_img(assets / "bsod_pc.png")
    bay = _b64_img(assets / "laptop_bay.png")
    nvme = _b64_img(assets / "nvme_ssd.png")
    win = _b64_img(assets / "win_setup.png")
    if bsod and bay and nvme and win:
        return f"""
    <div class="diagram-grid">
      <div class="diag-card" style="padding:10px 12px;">
        <div class="diag-label">1. DIRECT INTERNAL SSD WIPE WORKFLOW (REAL HARDWARE · NO USB ADAPTER)</div>
        <div style="display:flex;align-items:stretch;gap:6px;width:100%;">
          <div style="flex:1;border:1.5px solid #2563EB;border-radius:8px;overflow:hidden;background:#080C12;display:flex;flex-direction:column;">
            <img src="{bsod}" style="width:100%;height:96px;object-fit:cover;object-position:50% 48%;display:block;">
            <div style="padding:5px 7px;background:#EFF6FF;color:#1E3A8A;font-size:8.2pt;line-height:1.25;">
              <b>1. Broken Boot</b><br><span style="color:#DC2626;font-family:Consolas,monospace;">USB Ignored</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;font-weight:900;color:#0891B2;font-size:13pt;">&rarr;</div>
          <div style="flex:1;border:1.5px solid #10B981;border-radius:8px;overflow:hidden;background:#080C12;display:flex;flex-direction:column;position:relative;">
            <div style="position:relative;height:96px;background:#080C12;">
              <img src="{bay}" style="width:100%;height:96px;object-fit:cover;object-position:50% 56%;display:block;">
              <img src="{nvme}" style="position:absolute;left:22%;top:22%;width:58%;transform:rotate(-6deg);filter:drop-shadow(0 4px 8px rgba(16,185,129,0.55));">
            </div>
            <div style="padding:5px 7px;background:#ECFDF5;color:#065F46;font-size:8.2pt;line-height:1.25;">
              <b>2. Linux M.2 Slot</b><br><span style="color:#047857;font-weight:700;">0 USB Adapters &#10003;</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;font-weight:900;color:#D97706;font-size:13pt;">&rarr;</div>
          <div style="flex:1;border:1.5px solid #DC2626;border-radius:8px;overflow:hidden;background:#0F172A;display:flex;flex-direction:column;">
            <div style="height:96px;padding:7px 8px;font-family:Consolas,monospace;font-size:7.6pt;line-height:1.35;color:#E2E8F0;display:flex;flex-direction:column;justify-content:center;">
              <div style="color:#38BDF8;">$ lsblk -o NAME,SIZE</div>
              <div style="color:#FBBF24;margin-top:3px;">$ sudo wipefs --all /dev/nvme1n1</div>
              <div style="color:#FB7185;margin-top:4px;font-weight:700;">&#9888; Wipes all data!</div>
            </div>
            <div style="padding:5px 7px;background:#FEF2F2;color:#991B1B;font-size:8.2pt;line-height:1.25;">
              <b>3. Verify &amp; Wipe</b><br><span style="color:#B91C1C;font-weight:700;">Back up first</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;font-weight:900;color:#10B981;font-size:13pt;">&rarr;</div>
          <div style="flex:1;border:1.5px solid #0284C7;border-radius:8px;overflow:hidden;background:#080C12;display:flex;flex-direction:column;">
            <img src="{win}" style="width:100%;height:96px;object-fit:cover;object-position:50% 48%;display:block;">
            <div style="padding:5px 7px;background:#F0F9FF;color:#0C4A6E;font-size:8.2pt;line-height:1.25;">
              <b>4. Clean Windows</b><br><span style="color:#059669;font-weight:700;">Fresh Install &#10003;</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    """
    return """
    <div class="diagram-grid">
      <div class="diag-card">
        <div class="diag-label">1. DIRECT INTERNAL SSD WIPE WORKFLOW (NO USB ADAPTER NEEDED)</div>
        <svg viewBox="0 0 680 155" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="22" width="142" height="106" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
          <rect x="18" y="32" width="122" height="58" rx="6" fill="#0078D7"/>
          <text x="32" y="64" font-family="Segoe UI,sans-serif" font-size="24" fill="#FFFFFF">:(</text>
          <text x="79" y="109" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11" font-weight="800" fill="#1E3A8A">1. Broken Windows</text>
          <text x="79" y="122" text-anchor="middle" font-family="Consolas,monospace" font-size="9.5" fill="#DC2626">USB Ignored</text>

          <path d="M156 75 H182" stroke="#0891B2" stroke-width="2.5"/>
          <polygon points="180,69 190,75 180,81" fill="#0891B2"/>

          <rect x="192" y="22" width="150" height="106" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
          <text x="267" y="45" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11" font-weight="800" fill="#065F46">2. Linux Laptop Bay</text>
          <rect x="208" y="55" width="118" height="36" rx="6" fill="#064E3B"/>
          <text x="267" y="77" text-anchor="middle" font-family="Consolas,monospace" font-size="11" font-weight="800" fill="#A7F3D0">NVMe / SATA Direct</text>
          <text x="267" y="113" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="10" font-weight="700" fill="#047857">0 USB Adapters ✓</text>

          <path d="M348 75 H374" stroke="#D97706" stroke-width="2.5"/>
          <polygon points="372,69 382,75 372,81" fill="#D97706"/>

          <rect x="384" y="22" width="144" height="106" rx="10" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
          <text x="456" y="45" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11" font-weight="800" fill="#991B1B">3. Verify &amp; Wipe</text>
          <rect x="396" y="56" width="120" height="34" rx="6" fill="#0F172A"/>
          <text x="456" y="72" text-anchor="middle" font-family="Consolas,monospace" font-size="9.5" font-weight="700" fill="#38BDF8">lsblk / wipefs -a</text>
          <text x="456" y="84" text-anchor="middle" font-family="Consolas,monospace" font-size="8.5" fill="#FBBF24">NOT recovery!</text>
          <text x="456" y="113" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9.5" font-weight="700" fill="#B91C1C">Back up first ⚠️</text>

          <path d="M534 75 H558" stroke="#10B981" stroke-width="2.5"/>
          <polygon points="556,69 566,75 556,81" fill="#10B981"/>

          <rect x="568" y="22" width="104" height="106" rx="10" fill="#F0F9FF" stroke="#0284C7" stroke-width="2"/>
          <text x="620" y="50" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11" font-weight="800" fill="#0C4A6E">4. Clean</text>
          <text x="620" y="66" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="11" font-weight="800" fill="#0C4A6E">Windows</text>
          <text x="620" y="88" text-anchor="middle" font-family="Consolas,monospace" font-size="10.5" font-weight="800" fill="#059669">Install ✓</text>
          <text x="620" y="113" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9.5" fill="#0369A1">Back in PC</text>
        </svg>
      </div>
    </div>
    """


def build_episode_html(ep_dir: Path, full: bool = False) -> str:
    rs_path = ep_dir / "REEL-SCRIPT.md"
    if not rs_path.exists():
        rs_path = ep_dir / "REEL-SCRIPTS.md"
    cs_path = ep_dir / "CAPTIONS-SEO.md"
    ch_path = ep_dir / "cheatsheet.md"
    readme_path = ep_dir / "README.md"
    bv_path = ep_dir / "video" / "build_video.py"

    rs_text = rs_path.read_text(encoding="utf-8") if rs_path.exists() else ""
    readme_text = readme_path.read_text(encoding="utf-8") if readme_path.exists() else ""
    cs_text = cs_path.read_text(encoding="utf-8") if cs_path.exists() else ""
    meta = parse_script_meta(rs_text, readme_text=readme_text, cs_text=cs_text)

    # Gather narration recap cards cleanly from LINES (in build_video.py or REEL-SCRIPT.md)
    story_rows = []
    bv_text = bv_path.read_text(encoding="utf-8") if bv_path.exists() else ""
    m_lines = re.search(r"(LINES\s*=\s*\[.*?\n\])", bv_text, re.S)
    if m_lines:
        ns = {}
        try:
            exec(m_lines.group(1), ns)
            for idx, ln in enumerate(ns.get("LINES", []), 1):
                story_rows.append(f'<div class="step-pill"><span class="st-n">{idx:02d}</span><span>{html.escape(ln["speech"])}</span></div>')
        except Exception:
            pass
    if not story_rows:
        py_blocks = re.findall(r"```python\s*(.*?)```", rs_text, re.S)
        for b in py_blocks:
            if "LINES" in b:
                ns = {}
                try:
                    exec(b, ns)
                    for idx, ln in enumerate(ns.get("LINES", []), 1):
                        story_rows.append(f'<div class="step-pill"><span class="st-n">{idx:02d}</span><span>{html.escape(ln["speech"])}</span></div>')
                except Exception:
                    pass
                break

    notes_dir = ep_dir / "notes"
    notes_sections = []
    if full and notes_dir.exists():
        for nf in sorted(notes_dir.glob("*.md")):
            notes_sections.append(f'<section class="note-sec">{simple_md_to_html(nf.read_text(encoding="utf-8"))}</section>')

    if ch_path.exists():
        notes_sections.append(f'<section class="note-sec">{simple_md_to_html(ch_path.read_text(encoding="utf-8"))}</section>')
    elif not full and notes_dir.exists():
        for nf in sorted(notes_dir.glob("*.md")):
            notes_sections.append(f'<section class="note-sec">{simple_md_to_html(nf.read_text(encoding="utf-8"))}</section>')
    elif cs_path.exists():
        m_blk = re.search(r"```(?:text)?\s*\n(.*?)```", cs_text.split("## 2.", 1)[0], re.S)
        if m_blk:
            notes_sections.append(f'<section class="note-sec"><h2>Quick Summary &amp; Linux Verification</h2>{simple_md_to_html(m_blk.group(1))}</section>')

    # Collect compact starter demo(s) in default ~5p mode, or all demos in --full mode
    demo_blocks = []
    search_dirs = [d for d in (ep_dir / "examples", ep_dir / "scripts") if d.exists()]
    if search_dirs:
        demo_files = [f for d in search_dirs for f in sorted(d.rglob("*")) if f.is_file() and f.suffix in {".c", ".h", ".py", ".sh"}]
        if not full:
            demo_files = [f for f in demo_files if f.name in {"hello.c", "demo.c", "inspect_proc.py", "wipe_ssd_safe.sh"}] or demo_files[:2]
        for df in demo_files:
            rel = df.relative_to(ep_dir).as_posix()
            snippet = df.read_text(encoding="utf-8", errors="replace").strip()
            limit = 1800 if full else 1100
            if len(snippet) > limit:
                snippet = snippet[:limit] + "\n# ... (see full file in repository)"
            demo_blocks.append(f'<h3>Runnable Script: <code>{html.escape(rel)}</code></h3><pre><code>{html.escape(snippet)}</code></pre>')

    custom_diag = ep01_visual_svg() if ep_dir.name.startswith("01-") else (
        c_comp_visual_svg() if ep_dir.name == "c-compilation" else (
            rescue_visual_svg(ep_dir) if ep_dir.name == "linux-rescue-ssd-wipe" else ""
        )
    )

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{html.escape(meta["title"])} — @thelinux.dev Study Notes</title>
<style>
  @page {{ size: A4; margin: 14mm 14mm 15mm 14mm; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    color: #0F172A; background: #FFFFFF; font-size: 10.5pt; line-height: 1.5;
  }}
  .hero {{
    background: linear-gradient(135deg, #070B14 0%, #0F172A 100%);
    color: #F8FAFC; padding: 18px 22px; border-radius: 12px; margin-bottom: 14px;
    border-left: 6px solid #F59E0B;
  }}
  .hero-top {{
    display: flex; justify-content: space-between; align-items: center;
    font-family: Consolas, monospace; font-size: 9pt; color: #22D3EE; font-weight: 700;
    letter-spacing: 0.06em; margin-bottom: 6px;
  }}
  .hero h1 {{ font-size: 20pt; font-weight: 900; line-height: 1.15; margin-bottom: 8px; color: #FFFFFF; }}
  .analogy-box {{
    background: rgba(245,158,11,0.14); border: 1px solid rgba(245,158,11,0.45);
    padding: 9px 12px; border-radius: 8px; font-size: 9.8pt; color: #FEF3C7;
  }}
  .analogy-box strong {{ color: #FBBF24; }}
  .diagram-grid {{ display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; }}
  .diag-card {{
    border: 1px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; background: #F8FAFC;
    page-break-inside: avoid;
  }}
  .diag-label {{
    font-family: Consolas, monospace; font-size: 8.5pt; font-weight: 800;
    color: #0F172A; letter-spacing: 0.05em; margin-bottom: 6px;
  }}
  .walkthrough {{
    border: 1px solid #E2E8F0; border-radius: 10px; padding: 11px 14px; margin-bottom: 14px;
    background: #F8FAFC; page-break-inside: avoid;
  }}
  .walkthrough-title {{
    font-family: Consolas, monospace; font-size: 9pt; font-weight: 800; color: #B45309;
    margin-bottom: 8px; text-transform: uppercase;
  }}
  .step-pill {{
    display: flex; gap: 8px; align-items: baseline; margin-bottom: 5px; font-size: 9.5pt;
  }}
  .st-n {{
    font-family: Consolas, monospace; font-size: 8.5pt; font-weight: 800;
    background: #0F172A; color: #FBBF24; padding: 1px 6px; border-radius: 4px;
  }}
  .note-sec {{ margin-bottom: 14px; }}
  h1, h2, h3 {{ color: #0F172A; margin: 11px 0 6px; page-break-after: avoid; }}
  h1 {{ font-size: 14.5pt; border-bottom: 2px solid #F59E0B; padding-bottom: 3px; }}
  h2 {{ font-size: 12pt; color: #0E7490; margin-top: 12px; }}
  h3 {{ font-size: 10.5pt; color: #1E293B; }}
  p {{ margin-bottom: 6px; }}
  ul, ol {{ margin: 4px 0 8px 20px; }}
  li {{ margin-bottom: 3px; }}
  code {{
    font-family: Consolas, 'Cascadia Code', monospace; font-size: 9pt;
    background: #F1F5F9; color: #0F172A; padding: 1px 4px; border-radius: 4px;
  }}
  pre {{
    background: #0F172A; color: #E2E8F0; padding: 10px 12px; border-radius: 8px;
    font-family: Consolas, monospace; font-size: 8.3pt; line-height: 1.4;
    white-space: pre-wrap; word-break: break-word; margin: 6px 0 10px;
    page-break-inside: avoid;
  }}
  pre code {{ background: transparent; color: inherit; padding: 0; font-size: inherit; }}
  blockquote {{
    border-left: 4px solid #0891B2; background: #ECFEFF; padding: 8px 12px;
    border-radius: 0 8px 8px 0; margin: 8px 0; font-size: 9.8pt; page-break-inside: avoid;
  }}
  table {{ width: 100%; border-collapse: collapse; margin: 8px 0 12px; font-size: 9.2pt; page-break-inside: avoid; }}
  th, td {{ border: 1px solid #CBD5E1; padding: 6px 8px; text-align: left; vertical-align: top; }}
  th {{ background: #0F172A; color: #F8FAFC; font-weight: 700; }}
  th code, .analogy-box code {{ background: rgba(255,255,255,0.16); color: #FDE68A; }}
  tr:nth-child(even) td {{ background: #F8FAFC; }}
  .lnk {{ color: #0369A1; font-weight: 600; }}
  .footer {{
    margin-top: 14px; padding: 10px 14px; border-radius: 8px; background: #070B14; color: #F8FAFC;
    display: flex; justify-content: space-between; align-items: center; font-size: 9pt;
    page-break-inside: avoid;
  }}
  .footer b {{ color: #FBBF24; }}
</style>
</head>
<body>
  <div class="hero">
    <div class="hero-top">
      <span>{html.escape(meta["part"] or ep_dir.name)}</span>
      <span>@thelinux.dev · LINUX FUNDAMENTALS</span>
    </div>
    <h1>{html.escape(meta["title"])}</h1>
    {f'<div class="analogy-box"><strong>Core Analogy:</strong> {md_inline_to_html(meta["analogy"])}</div>' if meta["analogy"] else ''}
  </div>

  {custom_diag}

  {f'<div class="walkthrough"><div class="walkthrough-title">Step-by-Step Summary (Reel Script Flow)</div>{"".join(story_rows)}</div>' if story_rows else ''}

  {"".join(notes_sections)}

  {f'<section class="note-sec"><h2>Runnable Linux / C / Python Lab (examples/)</h2>{"".join(demo_blocks)}</section>' if demo_blocks else ''}

  <div class="footer">
    <span>Saved from <b>@thelinux.dev</b> Series A Study Pack</span>
    <span>{('Keyword: <b>' + html.escape(meta['keyword']) + '</b> · ' if (meta.get('keyword') and ep_dir.name != 'linux-rescue-ssd-wipe') else '')}Share freely · @thelinux.dev</span>
  </div>
</body>
</html>"""


def render_pdf_for_episode(ep_dir: Path, full: bool = False) -> Path:
    from playwright.sync_api import sync_playwright

    html_content = build_episode_html(ep_dir, full=full)
    out_pdf = ep_dir / slug_to_pdf_name(ep_dir)
    tmp_html = ep_dir / ".notes_pdf_tmp.html"
    tmp_html.write_text(html_content, encoding="utf-8")

    try:
        pw = sync_playwright().start()
        launch_kw = {"headless": True, "args": ["--hide-scrollbars"]}
        if os.name == "nt": launch_kw["channel"] = "msedge"
        browser = pw.chromium.launch(**launch_kw)
        page = browser.new_page()
        page.goto(tmp_html.resolve().as_uri(), wait_until="load")
        page.pdf(
            path=str(out_pdf),
            format="A4",
            print_background=True,
            margin={"top": "12mm", "bottom": "12mm", "left": "12mm", "right": "12mm"},
        )
        browser.close()
        pw.stop()
    finally:
        tmp_html.unlink(missing_ok=True)

    print(f"[pdf] generated -> {out_pdf} ({out_pdf.stat().st_size} bytes)")
    return out_pdf


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("target", nargs="?", help="Episode directory path")
    ap.add_argument("--all", action="store_true", help="Generate PDFs for all 01..10 episodes")
    ap.add_argument("--full", action="store_true", help="Include full textbook notes/*.md instead of compact 5-page shareable guide")
    args = ap.parse_args()

    if args.all:
        eps = sorted([d for d in ROOT.iterdir() if d.is_dir() and re.match(r"^\d{2}-", d.name)])
        for ep in eps:
            render_pdf_for_episode(ep, full=args.full)
    elif args.target:
        render_pdf_for_episode(Path(args.target).resolve(), full=args.full)
    else:
        ap.print_help()
        sys.exit(2)


if __name__ == "__main__":
    main()
