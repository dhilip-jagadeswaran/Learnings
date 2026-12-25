import os
from pathlib import Path
import time
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent / "_tmp" / "raw_capture"
out.mkdir(parents=True, exist_ok=True)
cache_dir = Path(__file__).resolve().parent / "_tmp" / "edge_cache"
cache_dir.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(
        user_data_dir=str(cache_dir),
        **({"channel": "msedge"} if os.name == "nt" else {}),
        headless=True,
        viewport={"width": 1360, "height": 860},
        device_scale_factor=1.5,
    )
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://poloclub.github.io/transformer-explainer/", wait_until="domcontentloaded", timeout=60000)

    # Wait for initial render and dismiss tutorial popup
    for sec in range(0, 95, 5):
        ready = page.evaluate("() => !document.querySelector('button.generate-button')?.disabled")
        txt = page.evaluate("() => document.body ? document.body.innerText : ''")
        print(f"[wait t={sec}s] model_ready={ready}")
        if ready and "%" in txt:
            break
        if sec >= 20 and "%" in txt and "Examples" in txt:
            # Keep waiting up to 75s for custom typing unless slow
            if sec >= 75:
                break
        time.sleep(5)

    # Dismiss tutorial card cleanly and hide brand logo/URL icons so ZERO site name/URL leaks
    page.evaluate("""() => {
      for (const b of document.querySelectorAll('button')) {
        if ((b.innerText || '').trim() === '✕') b.click();
      }
      // Hide brand title & external links in top header
      const header = document.querySelector('header, nav') || document.body;
      for (const el of document.querySelectorAll('a, h1, span, div')) {
        const t = (el.innerText || '').trim();
        if (t === 'TRANSFORMER EXPLAINER' || t === 'Transformer Explainer') {
          el.style.visibility = 'hidden';
        }
      }
      for (const a of document.querySelectorAll('header a, header svg, a[href*="github"], a[href*="arxiv"], a[href*="youtu"]')) {
        a.style.visibility = 'hidden';
      }
      document.title = 'AI Live Demo';
    }""")
    time.sleep(0.4)

    model_ready = page.evaluate("() => !document.querySelector('button.generate-button')?.disabled")
    print("FINAL model_ready =", model_ready)

    # Save clean baseline overview
    page.screenshot(path=str(out / "00_clean_ui.png"))

    # Inspect input box & examples menu for live prompt demonstration
    inp_box = page.evaluate("""() => {
      const inp = document.querySelector('input[type="text"], textarea, [contenteditable="true"]');
      const sliders = Array.from(document.querySelectorAll('input[type="range"]')).map(s => {
        const r = s.getBoundingClientRect();
        return { min: s.min, max: s.max, step: s.step, val: s.value, x: r.x, y: r.y, w: r.width, h: r.height };
      });
      return {
        has_inp: !!inp,
        inp_val: inp ? (inp.value || inp.innerText) : null,
        inp_rect: inp ? inp.getBoundingClientRect() : null,
        sliders
      };
    }""")
    print("CONTROLS DETAIL:", inp_box)

    # Sequence 1: Switch preset Example cleanly OR type live prompt
    ex_btn = page.locator("button.select-button").first
    ex_btn.click()
    time.sleep(0.5)
    page.screenshot(path=str(out / "01_examples_menu.png"))

    # Capture option texts in dropdown
    opts = page.evaluate("""() => Array.from(document.querySelectorAll('button, li, [role="menuitem"]')).map(e => ({
      txt: (e.innerText||'').trim(), rect: e.getBoundingClientRect()
    })).filter(x => x.txt.length > 10 && x.rect.y > 40 && x.rect.y < 360)""")
    print("EXAMPLES:", [o["txt"][:50] for o in opts[:6]])

    # Pick a crisp vivid example (or click 2nd example)
    if len(opts) >= 2:
        r = opts[1]["rect"]
        page.mouse.click(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
        time.sleep(1.2)
    else:
        page.keyboard.press("Escape")
    page.screenshot(path=str(out / "02_example_switched.png"))

    # If custom model downloaded, also capture real word-by-word typing!
    if model_ready and inp_box["inp_rect"]:
        ir = inp_box["inp_rect"]
        page.mouse.click(ir["x"] + ir["width"] / 2, ir["y"] + ir["height"] / 2)
        page.keyboard.press("Control+A")
        page.keyboard.press("Backspace")
        phrase = "The secret behind modern AI is"
        for idx, word in enumerate(phrase.split(" ")):
            page.keyboard.type((" " if idx > 0 else "") + word, delay=25)
            time.sleep(0.65)
            page.screenshot(path=str(out / f"03_type_{idx}.png"))

    # Sequence 2: Inspect Head selector / token hover on Attention diagram
    page.mouse.move(460, 430)
    time.sleep(0.5)
    page.screenshot(path=str(out / "04_attention_hover.png"))

    # Sequence 3: Change Temperature slider (0.1 -> 0.8 -> 1.8) and watch probabilities shift!
    sliders = inp_box["sliders"]
    if sliders:
        s0 = sliders[0]
        sx, sy, sw = s0["x"], s0["y"] + s0["height"] / 2, s0["w"]
        for label, frac in [("low", 0.08), ("mid", 0.42), ("high", 0.92)]:
            page.mouse.click(sx + sw * frac, sy)
            time.sleep(0.9)
            page.screenshot(path=str(out / f"05_temp_{label}.png"))
            top_probs = page.evaluate("""() => (document.body.innerText.split('Probabilities')[1] || '').slice(0, 260)""")
            print(f"TEMP {label} probs:", top_probs.replace("\n", " | "))

    ctx.close()
