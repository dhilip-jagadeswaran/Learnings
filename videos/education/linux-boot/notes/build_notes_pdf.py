#!/usr/bin/env python3
"""Build Linux-Boot-Notes.pdf from notes.md in the house PDF style (os-internals/scripts/generate_notes_pdf.py)."""
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

NOTES = Path(__file__).resolve().parent
EP = NOTES.parent
sys.path.insert(0, str(EP.parent / "os-internals" / "scripts"))
from generate_notes_pdf import _b64_img, build_episode_html, simple_md_to_html  # noqa: E402

OUT = NOTES / "Linux-Boot-Notes.pdf"
# one colour per "# " page, the six steps matching the video rail
BANDS = ["#F59E0B", "#B45309", "#6D28D9", "#0E7490", "#BE185D", "#3F6212", "#1E40AF", "#0F172A", "#0F172A"]

house_css = re.search(r"<style>(.*?)</style>", build_episode_html(EP), re.S).group(1)
bands = "\n".join(f".note-sec > h1:nth-of-type({i}) {{ background: {c}; }}" for i, c in enumerate(BANDS, 1))
css = house_css + f"""
  body {{ font-size: 10pt; line-height: 1.4; }}
  th, td {{ padding: 4px 7px; }}
  table {{ font-size: 8.8pt; }}
  pre {{ padding: 7px 10px; font-size: 8pt; line-height: 1.35; }}
  h2, h3 {{ margin: 8px 0 4px; }}
  blockquote {{ margin: 6px 0; padding: 6px 12px; }}
  .cover {{ background: #000; color: #F8FAFC; border-radius: 14px; height: 262mm; padding: 26px 30px;
    display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; }}
  .cover .kick {{ font-family: Consolas, monospace; font-size: 10pt; letter-spacing: .16em; color: #FBBF24; }}
  .cover h1 {{ color: #fff; font-size: 34pt; border: 0; margin: 6px 0; }}
  .cover p {{ color: #CBD5E1; font-size: 12pt; }}
  .cover img {{ height: 158mm; }}
  .cover .analogy-box {{ text-align: left; font-size: 10.5pt; }}
  .note-sec > h1 {{ break-before: page; color: #fff; border: 0; border-radius: 10px; padding: 11px 16px; margin: 0 0 12px; font-size: 16pt; }}
  .note-sec > h2 {{ margin-top: 9px; }}
  table {{ margin: 4px 0 7px; }}
  blockquote {{ font-size: 9.8pt; }}
  h2 + pre, h2 + table, p + pre {{ break-before: avoid; }}
  {bands}
"""

body = f"""
<div class="cover">
  <div><div class="kick">@THELINUX.DEV · LINUX FUNDAMENTALS · STUDY NOTES</div>
  <h1>How Linux Boots</h1>
  <p>From the power button to your desktop, one step at a time</p></div>
  <img src="{_b64_img(EP / 'deliverables' / 'BOOT' / 'linux-boot-flowchart.png')}">
  <div class="analogy-box"><strong>Inside:</strong> the big picture · 6 steps, each with what happens, commands to see it
  and what to do if it breaks · where did it stop? · check yourself</div>
</div>
<section class="note-sec">{simple_md_to_html((NOTES / 'notes.md').read_text(encoding='utf-8'))}</section>
"""

footer = ('<div style="width:100%;font:8px sans-serif;color:#64748B;padding:0 12mm;display:flex;justify-content:space-between">'
          '<span>@thelinux.dev · How Linux Boots · Comment "BOOT"</span>'
          '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>')

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.set_content(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>How Linux Boots</title>'
                     f'<style>{css}</style></head><body>{body}</body></html>', wait_until="load")
    page.pdf(path=str(OUT), format="A4", print_background=True, display_header_footer=True,
             header_template="<span></span>", footer_template=footer,
             margin={"top": "12mm", "bottom": "16mm", "left": "12mm", "right": "12mm"}, prefer_css_page_size=False)
    browser.close()
print(OUT)
