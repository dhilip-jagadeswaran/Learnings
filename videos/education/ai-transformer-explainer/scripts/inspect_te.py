from pathlib import Path
import time
from playwright.sync_api import sync_playwright

out = Path(r"C:\Dhilip\Learnings\ai-transformer-explainer\raw_capture")
out.mkdir(parents=True, exist_ok=True)
cache_dir = Path(r"C:\Users\dhiva\.gemini\antigravity\brain\1e7f8052-8b63-4647-b28b-6525e09bcdb4\scratch\te_edge_profile")
cache_dir.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(
        user_data_dir=str(cache_dir),
        channel="msedge",
        headless=True,
        viewport={"width": 1360, "height": 900},
        device_scale_factor=1.5,
    )
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://poloclub.github.io/transformer-explainer/", wait_until="domcontentloaded", timeout=60000)
    # Wait up to 90s for initial probabilities (%) or SVG blocks to stabilize
    for sec in range(0, 95, 5):
        txt = page.evaluate("() => document.body ? document.body.innerText : ''")
        has_pct = "%" in txt and ("Probability" in txt or "Probabilities" in txt or "Temperature" in txt)
        print(f"[t={sec}s] chars={len(txt)} ready={has_pct}")
        if sec >= 10 and has_pct and "Loading" not in txt[:300]:
            break
        time.sleep(5)

    page.screenshot(path=str(out / "inspect_initial.png"))
    info = page.evaluate("""() => {
      const inputs = Array.from(document.querySelectorAll('input, textarea, select, button, [role="slider"]')).map(el => ({
        tag: el.tagName, type: el.type || '', cls: (el.className||'').toString().slice(0,80),
        aria: el.getAttribute('aria-label') || '',
        txt: (el.innerText || el.value || '').trim().slice(0,70),
        rect: el.getBoundingClientRect()
      }));
      return {
        title: document.title,
        sample: (document.body.innerText || '').slice(0, 900),
        controls: inputs
      };
    }""")
    print("TITLE:", info["title"])
    print("TEXT SAMPLE:\n", info["sample"])
    print("--- CONTROLS ---")
    for c in info["controls"][:40]:
        r = c["rect"]
        print(f"{c['tag']} type={c['type']} aria={c['aria']!r} txt={c['txt']!r} box=({int(r['x'])},{int(r['y'])},{int(r['width'])},{int(r['height'])}) cls={c['cls']}")
    ctx.close()
