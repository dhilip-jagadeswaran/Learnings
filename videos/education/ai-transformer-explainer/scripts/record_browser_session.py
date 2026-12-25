#!/usr/bin/env python3
"""
record_browser_session.py
Opens https://poloclub.github.io/transformer-explainer/ cleanly with URL bar, site title,
external links, download note, and bottom-right floating docs icon hidden.
Injects an animated crisp pointer cursor & click ripple, then drives smooth real-time
interactions while capturing a crisp 24fps JPEG stream + capture_marks.json -> MP4 clip.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw_capture"
RAW.mkdir(parents=True, exist_ok=True)
CACHE = HERE / "edge_cache"
CACHE.mkdir(parents=True, exist_ok=True)
SEQ = RAW / "seq"
if SEQ.exists():
    shutil.rmtree(SEQ)
SEQ.mkdir(parents=True, exist_ok=True)

MP4_CLIP = RAW / "live_site_demo.mp4"
MARKS_JSON = RAW / "capture_marks.json"

FRAME_FPS = 20
FRAME_IDX = 0


def snap(page, count=1):
    global FRAME_IDX
    for _ in range(count):
        page.screenshot(path=str(SEQ / f"f_{FRAME_IDX:05d}.jpg"), type="jpeg", quality=92)
        FRAME_IDX += 1


def hold(page, sec: float):
    snap(page, max(1, int(round(sec * FRAME_FPS))))


def smooth_move(page, x0, y0, x1, y1, dur: float = 0.55):
    steps = max(2, int(round(dur * FRAME_FPS)))
    for i in range(1, steps + 1):
        t = i / steps
        k = 4 * t * t * t if t < 0.5 else 1 - ((-2 * t + 2) ** 3) / 2
        x = x0 + (x1 - x0) * k
        y = y0 + (y1 - y0) * k
        page.mouse.move(x, y)
        page.evaluate("([x, y]) => window.__moveCur && window.__moveCur(x, y)", [x, y])
        snap(page, 1)
    return x1, y1


def smooth_click(page, x, y, settle=0.25):
    page.mouse.click(x, y)
    page.evaluate("([x, y]) => window.__pulseCur && window.__pulseCur(x, y)", [x, y])
    hold(page, settle)


def set_temp_smooth(page, sx, sy, sw, cx, cy, f0, f1, dur=1.2):
    steps = max(4, int(round(dur * FRAME_FPS)))
    page.mouse.move(sx + sw * f0, sy)
    page.mouse.down()
    for i in range(1, steps + 1):
        t = i / steps
        k = 4 * t * t * t if t < 0.5 else 1 - ((-2 * t + 2) ** 3) / 2
        f = f0 + (f1 - f0) * k
        nx = sx + sw * f
        page.mouse.move(nx, sy)
        page.evaluate("([x, y]) => window.__moveCur && window.__moveCur(x, y)", [nx, sy])
        snap(page, 1)
    page.mouse.up()
    return sx + sw * f1, sy


def main():
    global FRAME_IDX
    FRAME_IDX = 0
    marks = {}

    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            user_data_dir=str(CACHE),
            **({"channel": "msedge"} if os.name == "nt" else {}),
            headless=True,
            viewport={"width": 1360, "height": 860},
            device_scale_factor=1.5,
        )
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto("https://poloclub.github.io/transformer-explainer/", wait_until="domcontentloaded", timeout=60000)

        for sec in range(0, 30, 2):
            txt = page.evaluate("() => document.body ? document.body.innerText : ''")
            if "%" in txt and "Temperature" in txt and "Probabilities" in txt:
                break
            time.sleep(2)
        time.sleep(1.2)

        # Hide title/URL links/download banner/floating circle icon & inject animated pointer cursor
        page.evaluate("""() => {
          for (const b of document.querySelectorAll('button')) {
            if ((b.innerText || '').trim() === '✕') b.click();
          }
          for (const el of document.querySelectorAll('*')) {
            const r = el.getBoundingClientRect();
            const txt = (el.innerText || '').trim();
            if (r.width > 0 && r.height > 0 && r.height < 110) {
              if (r.y < 64 && (r.x + r.width < 330 || r.x > 1200)) {
                el.style.visibility = 'hidden';
              }
              if (r.left > 1210 && r.top > 730 && r.width < 120) {
                el.style.visibility = 'hidden';
              }
            }
            if (el.children.length === 0 && (txt.includes('600MB') || txt.includes('Try the examples'))) {
              el.style.visibility = 'hidden';
            }
          }

          const cur = document.createElement('div');
          cur.id = '__aiCur';
          cur.style.cssText = 'position:fixed;left:1180px;top:240px;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3.5px solid #6D28D9;background:rgba(109,40,217,0.22);box-shadow:0 4px 16px rgba(109,40,217,0.45);pointer-events:none;z-index:999999;transition:transform 0.1s ease-out;';
          document.body.appendChild(cur);

          const ring = document.createElement('div');
          ring.style.cssText = 'position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3.5px solid #7C3AED;pointer-events:none;z-index:999998;opacity:0;';
          document.body.appendChild(ring);

          window.__moveCur = (x, y) => { cur.style.left = x + 'px'; cur.style.top = y + 'px'; };
          window.__pulseCur = (x, y) => {
            cur.style.left = x + 'px'; cur.style.top = y + 'px';
            cur.style.transform = 'scale(0.72)';
            setTimeout(() => cur.style.transform = 'scale(1)', 140);
            ring.style.left = x + 'px'; ring.style.top = y + 'px';
            ring.style.transition = 'none'; ring.style.opacity = '0.92'; ring.style.transform = 'scale(0.6)';
            requestAnimationFrame(() => {
              ring.style.transition = 'transform 0.35s ease-out, opacity 0.35s ease-out';
              ring.style.opacity = '0'; ring.style.transform = 'scale(1.9)';
            });
          };
        }""")
        time.sleep(1.1)

        ctl = page.evaluate("""() => {
          const ex = document.querySelector('button.select-button')?.getBoundingClientRect();
          const sliders = Array.from(document.querySelectorAll('input[type="range"]')).map(s => {
            const r = s.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height };
          });
          const headNext = Array.from(document.querySelectorAll('button')).map(b => {
            const r = b.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height };
          }).filter(r => r.y > 650 && r.y < 740 && r.x > 730 && r.x < 790);
          return { ex, sliders, headNext };
        }""")

        def cur_t():
            return round(FRAME_IDX / FRAME_FPS, 3)

        # MARK 0: Start cleanly over probabilities (1140, 220 -> avoiding right-edge tooltip), switch to AI prompt (0..3.5s)
        marks["start"] = cur_t()
        cx, cy = 1140, 220
        cx, cy = smooth_move(page, cx, cy, 1140, 285, dur=0.55)
        hold(page, 0.3)

        ex = ctl["ex"] or {"x": 335, "y": 16, "width": 109, "height": 36}
        ex_x, ex_y = ex["x"] + ex["width"] / 2, ex["y"] + ex["height"] / 2
        cx, cy = smooth_move(page, cx, cy, ex_x, ex_y, dur=0.55)
        smooth_click(page, ex_x, ex_y, settle=0.35)

        ai_opt = page.evaluate("""() => {
          for (const el of document.querySelectorAll('button, li, [role="menuitem"], div')) {
            if ((el.innerText || '').trim().startsWith('Artificial Intelligence is transforming')) {
              const r = el.getBoundingClientRect();
              if (r.width > 120 && r.height > 20 && r.y > 40) return { x: r.x + r.width/2, y: r.y + r.height/2 };
            }
          }
          return null;
        }""")
        if ai_opt:
            cx, cy = smooth_move(page, cx, cy, ai_opt["x"], ai_opt["y"], dur=0.45)
            smooth_click(page, ai_opt["x"], ai_opt["y"], settle=0.5)
        marks["prompt_ai_set"] = cur_t()
        hold(page, 1.4)

        # MARK 1: Switch to "As the spaceship was approaching the" so tokens update live + diagram flows (3.5..8.5s)
        marks["prompt_switch"] = cur_t()
        cx, cy = smooth_move(page, cx, cy, ex_x, ex_y, dur=0.55)
        smooth_click(page, ex_x, ex_y, settle=0.35)
        ship_opt = page.evaluate("""() => {
          for (const el of document.querySelectorAll('button, li, [role="menuitem"], div')) {
            if ((el.innerText || '').trim().startsWith('As the spaceship was approaching')) {
              const r = el.getBoundingClientRect();
              if (r.width > 120 && r.height > 20 && r.y > 40) return { x: r.x + r.width/2, y: r.y + r.height/2 };
            }
          }
          return null;
        }""")
        if ship_opt:
            cx, cy = smooth_move(page, cx, cy, ship_opt["x"], ship_opt["y"], dur=0.45)
            smooth_click(page, ship_opt["x"], ship_opt["y"], settle=0.4)
        marks["tokens_flowing"] = cur_t()
        # Scan down the split Embedding tokens smoothly
        cx, cy = smooth_move(page, cx, cy, 110, 220, dur=0.7)
        cx, cy = smooth_move(page, cx, cy, 110, 440, dur=0.9)
        hold(page, 0.5)

        # MARK 2: Zoomed Self-Attention diagram interaction (hover attention dots + switch Heads) (~8.5..15s)
        marks["attention_start"] = cur_t()
        cx, cy = smooth_move(page, cx, cy, 558, 338, dur=0.8)
        hold(page, 0.45)
        cx, cy = smooth_move(page, cx, cy, 595, 382, dur=0.65)
        hold(page, 0.45)
        cx, cy = smooth_move(page, cx, cy, 628, 422, dur=0.65)
        hold(page, 0.4)
        if ctl["headNext"]:
            hn = ctl["headNext"][0]
            hx, hy = hn["x"] + hn["w"] / 2, hn["y"] + hn["h"] / 2
            cx, cy = smooth_move(page, cx, cy, hx, hy, dur=0.6)
            smooth_click(page, hx, hy, settle=0.75)
            smooth_click(page, hx, hy, settle=0.75)
        marks["attention_end"] = cur_t()

        # MARK 3: Temperature slider drag 0.8 -> 0.1 -> 1.8 showing Probabilities redistribute live! (~15..22s)
        marks["temp_start"] = cur_t()
        if ctl["sliders"]:
            s0 = ctl["sliders"][0]
            sx, sy, sw = s0["x"], s0["y"] + s0["h"] / 2, s0["w"]
            cx, cy = smooth_move(page, cx, cy, sx + sw * 0.42, sy, dur=0.55)
            cx, cy = set_temp_smooth(page, sx, sy, sw, cx, cy, 0.42, 0.05, dur=0.9)
            cx, cy = smooth_move(page, cx, cy, cx, sy + 32, dur=0.25)
            marks["temp_low"] = cur_t()
            hold(page, 1.0)
            cx, cy = smooth_move(page, cx, cy, sx + sw * 0.05, sy, dur=0.2)
            cx, cy = set_temp_smooth(page, sx, sy, sw, cx, cy, 0.05, 0.90, dur=1.4)
            cx, cy = smooth_move(page, cx, cy, cx, sy + 32, dur=0.25)
            marks["temp_high"] = cur_t()
            hold(page, 0.9)
            cx, cy = smooth_move(page, cx, cy, 1140, 260, dur=0.6)
            hold(page, 1.2)
        marks["end"] = cur_t()

        ctx.close()

    MARKS_JSON.write_text(json.dumps(marks, indent=2), encoding="utf-8")
    subprocess.run([
        "ffmpeg", "-y",
        "-framerate", str(FRAME_FPS),
        "-i", str(SEQ / "f_%05d.jpg"),
        "-r", "30",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
        str(MP4_CLIP)
    ], check=True)
    print("MARKS:", marks)
    print("CLIP WRITTEN:", MP4_CLIP, MP4_CLIP.stat().st_size)


if __name__ == "__main__":
    main()
