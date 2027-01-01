#!/usr/bin/env python3
"""Render 3 Glassmorphism Instagram profile logos for @thelinuxdev featuring a central
tech/terminal base with floating semi-transparent glass icons (AI, C, Embedded, Systems/Linux),
plus a circle-crop UX preview sheet.
"""
import base64
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

OUT_DIR = Path("/home/djagade/Dhilip/Learning/videos/brand")
OUT_DIR.mkdir(parents=True, exist_ok=True)
NM = Path("/home/djagade/Dhilip/Learning/videos/education/linux-boot/scripts/_tmp/node_modules")

FONT_B64 = base64.b64encode(
    (NM / "@fontsource/cascadia-mono/files/cascadia-mono-latin-700-normal.woff2").read_bytes()
).decode()

BASE_CSS = f"""
@font-face {{
  font-family: 'Cascadia Mono';
  font-weight: 700;
  font-style: normal;
  src: url('data:font/woff2;base64,{FONT_B64}') format('woff2');
}}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
html, body {{
  width: 1080px;
  height: 1080px;
  overflow: hidden;
  background: #050609;
  font-family: 'Cascadia Mono', monospace;
  position: relative;
}}
.bg-mesh {{
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 28%, rgba(41, 211, 255, 0.20), transparent 46%),
    radial-gradient(circle at 28% 42%, rgba(177, 148, 255, 0.16), transparent 42%),
    radial-gradient(circle at 74% 40%, rgba(255, 176, 32, 0.16), transparent 42%),
    radial-gradient(circle at 50% 72%, rgba(61, 245, 167, 0.12), transparent 44%),
    #050609;
}}
.glass-orb {{
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 55%, rgba(12,16,26,0.45) 100%);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
  border: 2.5px solid rgba(255, 255, 255, 0.28);
  box-shadow:
    inset 0 2px 10px rgba(255, 255, 255, 0.28),
    inset 0 -8px 18px rgba(0, 0, 0, 0.35),
    0 18px 38px rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}}
.glass-hub {{
  position: absolute;
  background: linear-gradient(160deg, rgba(26, 34, 52, 0.72) 0%, rgba(10, 14, 22, 0.84) 100%);
  backdrop-filter: blur(26px) saturate(160%);
  -webkit-backdrop-filter: blur(26px) saturate(160%);
  box-shadow:
    inset 0 2px 14px rgba(255, 255, 255, 0.20),
    0 24px 54px rgba(0, 0, 0, 0.72);
}}
"""


# ---------------------------------------------------------------------------
# SVG Icon Helpers (Clean vector icons — zero Gemini 4-pt star, zero Tux)
# ---------------------------------------------------------------------------
def icon_ai_nodes(size: int, color1: str = "#FFD875", color2: str = "#FF8B2E") -> str:
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 100 100" fill="none">
      <defs>
        <linearGradient id="aiG_{size}" x1="15" y1="15" x2="85" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="{color1}"/>
          <stop offset="100%" stop-color="{color2}"/>
        </linearGradient>
      </defs>
      <path d="M 24 68 L 50 24 L 76 68 Z" stroke="url(#aiG_{size})" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="50" cy="24" r="13" fill="url(#aiG_{size})"/>
      <circle cx="50" cy="24" r="5" fill="#FFF7E2"/>
      <circle cx="24" cy="68" r="11.5" fill="url(#aiG_{size})"/>
      <circle cx="24" cy="68" r="4.5" fill="#FFF7E2"/>
      <circle cx="76" cy="68" r="11.5" fill="url(#aiG_{size})"/>
      <circle cx="76" cy="68" r="4.5" fill="#FFF7E2"/>
    </svg>"""


def icon_c_braces(size: int, c_text: str = "C", color: str = "#6BE8FF") -> str:
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 100 100" fill="none">
      <path d="M 32 22 C 21 22 21 28 21 36 L 21 43 C 21 48 16 50 13 50 C 16 50 21 52 21 57 L 21 64 C 21 72 21 78 32 78"
            stroke="{color}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 68 22 C 79 22 79 28 79 36 L 79 43 C 79 48 84 50 87 50 C 84 50 79 52 79 57 L 79 64 C 79 72 79 78 68 78"
            stroke="{color}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="50" y="63" text-anchor="middle" font-family="'Cascadia Mono', monospace" font-weight="700" font-size="38" fill="#F4FAFF">{c_text}</text>
    </svg>"""


def icon_chip(size: int, color: str = "#47F7B2") -> str:
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 100 100" fill="none">
      <rect x="27" y="27" width="46" height="46" rx="10" stroke="{color}" stroke-width="7" fill="rgba(71,247,178,0.12)"/>
      <rect x="40" y="40" width="20" height="20" rx="4" fill="{color}"/>
      <rect x="37" y="13" width="6.5" height="12" rx="3" fill="{color}"/>
      <rect x="56.5" y="13" width="6.5" height="12" rx="3" fill="{color}"/>
      <rect x="37" y="75" width="6.5" height="12" rx="3" fill="{color}"/>
      <rect x="56.5" y="75" width="6.5" height="12" rx="3" fill="{color}"/>
      <rect x="13" y="37" width="12" height="6.5" rx="3" fill="{color}"/>
      <rect x="13" y="56.5" width="12" height="6.5" rx="3" fill="{color}"/>
      <rect x="75" y="37" width="12" height="6.5" rx="3" fill="{color}"/>
      <rect x="75" y="56.5" width="12" height="6.5" rx="3" fill="{color}"/>
    </svg>"""


def icon_os_layers(size: int, color1: str = "#C7AEFF", color2: str = "#5FE5FF") -> str:
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 100 100" fill="none">
      <path d="M 50 18 L 84 35 L 50 52 L 16 35 Z" fill="rgba(199,174,255,0.22)" stroke="{color1}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 18 52 L 50 68 L 82 52" stroke="{color2}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 18 68 L 50 84 L 82 68" stroke="#47F7B2" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>"""


# ---------------------------------------------------------------------------
# Glass-01: Floating Cloud Arc (Central Glass Base + 4 Rising Round Glass Icons)
# ---------------------------------------------------------------------------
GLASS_01_HTML = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.orb-c   {{ left: 196px; top: 311px; width: 148px; height: 148px; box-shadow: inset 0 2px 10px rgba(107,232,255,0.45), 0 0 42px rgba(41,211,255,0.32); border-color: rgba(107,232,255,0.52); }}
.orb-ai  {{ left: 362px; top: 172px; width: 156px; height: 156px; box-shadow: inset 0 2px 10px rgba(255,216,117,0.45), 0 0 46px rgba(255,176,32,0.34); border-color: rgba(255,210,105,0.56); }}
.orb-sys {{ left: 562px; top: 172px; width: 156px; height: 156px; box-shadow: inset 0 2px 10px rgba(199,174,255,0.45), 0 0 46px rgba(177,148,255,0.34); border-color: rgba(199,174,255,0.54); }}
.orb-hw  {{ left: 736px; top: 311px; width: 148px; height: 148px; box-shadow: inset 0 2px 10px rgba(71,247,178,0.45), 0 0 42px rgba(61,245,167,0.32); border-color: rgba(71,247,178,0.52); }}

.hub-wrap {{
  position: absolute;
  left: 256px; top: 492px; width: 568px; height: 326px;
  border-radius: 76px;
  padding: 6px;
  background: linear-gradient(135deg, #29D3FF 0%, #3DF5A7 50%, #FFB020 100%);
  box-shadow: 0 20px 65px rgba(41, 211, 255, 0.28);
}}
.hub-inner {{
  width: 100%; height: 100%;
  border-radius: 70px;
  background: linear-gradient(165deg, rgba(22, 30, 46, 0.94) 0%, rgba(8, 12, 20, 0.98) 100%);
  box-shadow: inset 0 2px 18px rgba(255, 255, 255, 0.16);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 8px;
}}
.brand {{
  margin-top: 14px;
  font-size: 56px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #F4F2EA;
}}
.brand span {{ color: #29D3FF; }}
</style></head><body>
  <div class="bg-mesh"></div>

  <!-- Glowing upward energy/data arcs connecting center hub to floating cloud orbs -->
  <svg width="1080" height="1080" viewBox="0 0 1080 1080" style="position:absolute;inset:0">
    <defs>
      <filter id="arcGlow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1280" height="1280">
        <feGaussianBlur stdDeviation="8" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#arcGlow)" fill="none" stroke-linecap="round" stroke-opacity="0.72">
      <path d="M 380 500 Q 330 430 270 385" stroke="#29D3FF" stroke-width="5"/>
      <path d="M 485 495 Q 460 390 440 250" stroke="#FFB020" stroke-width="5"/>
      <path d="M 595 495 Q 620 390 640 250" stroke="#B194FF" stroke-width="5"/>
      <path d="M 700 500 Q 750 430 810 385" stroke="#3DF5A7" stroke-width="5"/>
    </g>
    <!-- Subtle floating glass bokeh particles -->
    <circle cx="540" cy="368" r="7" fill="#5FE5FF" opacity="0.65"/>
    <circle cx="345" cy="272" r="5" fill="#FFD875" opacity="0.55"/>
    <circle cx="735" cy="272" r="5" fill="#47F7B2" opacity="0.55"/>
  </svg>

  <!-- Floating Glass Satellite Bubbles -->
  <div class="glass-orb orb-c">{icon_c_braces(88)}</div>
  <div class="glass-orb orb-ai">{icon_ai_nodes(92)}</div>
  <div class="glass-orb orb-sys">{icon_os_layers(92)}</div>
  <div class="glass-orb orb-hw">{icon_chip(88)}</div>

  <!-- Central Glass Main Base -->
  <div class="hub-wrap">
    <div class="hub-inner">
      <svg width="215" height="128" viewBox="0 0 220 130" fill="none">
        <defs>
          <linearGradient id="p1" x1="20" y1="15" x2="200" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#84F5FF"/>
            <stop offset="55%" stop-color="#29D3FF"/>
            <stop offset="100%" stop-color="#3DF5A7"/>
          </linearGradient>
        </defs>
        <path d="M 42 22 L 98 64 L 42 106" stroke="url(#p1)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="114" y="88" width="76" height="24" rx="12" fill="url(#p1)"/>
      </svg>
      <div style="width:430px;height:2px;background:linear-gradient(90deg,transparent,rgba(41,211,255,0.45),rgba(255,176,32,0.45),transparent);margin-top:8px"></div>
      <div class="brand">thelinux<span>dev</span></div>
    </div>
  </div>
</body></html>"""


# ---------------------------------------------------------------------------
# Glass-02: Heavy Glass Hub + 3 Oversized Floating Glass Spheres (48px Clarity)
# ---------------------------------------------------------------------------
GLASS_02_HTML = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.orb-left   {{ left: 210px; top: 218px; width: 184px; height: 184px; box-shadow: inset 0 3px 14px rgba(107,232,255,0.48), 0 0 54px rgba(41,211,255,0.34); border: 3px solid rgba(107,232,255,0.58); }}
.orb-center {{ left: 440px; top: 130px; width: 200px; height: 200px; box-shadow: inset 0 3px 16px rgba(255,216,117,0.52), 0 0 60px rgba(255,176,32,0.38); border: 3.5px solid rgba(255,214,112,0.62); }}
.orb-right  {{ left: 686px; top: 218px; width: 184px; height: 184px; box-shadow: inset 0 3px 14px rgba(71,247,178,0.48), 0 0 54px rgba(61,245,167,0.34); border: 3px solid rgba(71,247,178,0.58); }}

.hub-wrap {{
  position: absolute;
  left: 256px; top: 448px; width: 568px; height: 416px;
  border-radius: 108px;
  padding: 8px;
  background: linear-gradient(135deg, #29D3FF 0%, #B194FF 52%, #FFB020 100%);
  box-shadow: 0 22px 72px rgba(41, 211, 255, 0.30);
}}
.hub-inner {{
  width: 100%; height: 100%;
  border-radius: 100px;
  background: linear-gradient(160deg, rgba(24, 30, 48, 0.92) 0%, rgba(7, 10, 18, 0.98) 100%);
  box-shadow: inset 0 3px 20px rgba(255, 255, 255, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}}
.brand {{
  margin-top: 22px;
  font-size: 58px;
  font-weight: 700;
  color: #F4F2EA;
}}
.brand span {{ color: #FFB020; }}
</style></head><body>
  <div class="bg-mesh"></div>

  <svg width="1080" height="1080" viewBox="0 0 1080 1080" style="position:absolute;inset:0">
    <defs>
      <filter id="beamGlow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1280" height="1280">
        <feGaussianBlur stdDeviation="10" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#beamGlow)" fill="none" stroke-linecap="round" stroke-opacity="0.75">
      <path d="M 410 454 L 325 380" stroke="#29D3FF" stroke-width="6"/>
      <path d="M 540 448 L 540 330" stroke="#FFB020" stroke-width="6"/>
      <path d="M 670 454 L 755 380" stroke="#3DF5A7" stroke-width="6"/>
    </g>
  </svg>

  <div class="glass-orb orb-left">{icon_c_braces(114)}</div>
  <div class="glass-orb orb-center">{icon_ai_nodes(122)}</div>
  <div class="glass-orb orb-right">{icon_chip(114)}</div>

  <div class="hub-wrap">
    <div class="hub-inner">
      <svg width="290" height="190" viewBox="0 0 290 190" fill="none">
        <defs>
          <linearGradient id="p2" x1="30" y1="20" x2="260" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="60%" stop-color="#6FE8FF"/>
            <stop offset="100%" stop-color="#B194FF"/>
          </linearGradient>
        </defs>
        <path d="M 58 26 L 145 92 L 58 158" stroke="url(#p2)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="158" y="130" width="96" height="34" rx="17" fill="#3DF5A7"/>
      </svg>
      <div style="width:440px;height:2.5px;background:linear-gradient(90deg,transparent,rgba(41,211,255,0.45),rgba(255,176,32,0.45),transparent);margin-top:8px"></div>
      <div class="brand">thelinux<span>dev</span></div>
    </div>
  </div>
</body></html>"""


# ---------------------------------------------------------------------------
# Glass-03: Tiered Minimal Glass Squircle + Floating Inner Glass Icon Cloud
# ---------------------------------------------------------------------------
GLASS_03_HTML = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.outer-frame {{
  position: absolute;
  left: 196px; top: 190px; width: 688px; height: 688px;
  border-radius: 170px;
  padding: 12px;
  background: linear-gradient(135deg, #29D3FF 0%, #B194FF 52%, #FFB020 100%);
  box-shadow: 0 0 85px rgba(41, 211, 255, 0.30);
}}
.outer-glass {{
  width: 100%; height: 100%;
  border-radius: 158px;
  background: linear-gradient(160deg, rgba(25, 31, 48, 0.92) 0%, rgba(8, 11, 18, 0.97) 100%);
  box-shadow: inset 0 3px 22px rgba(255, 255, 255, 0.16);
  position: relative;
  overflow: hidden;
}}
.top-cloud {{
  position: absolute;
  left: 36px; right: 36px; top: 44px; height: 196px;
  border-radius: 86px;
  background: radial-gradient(ellipse at 50% 45%, rgba(41,211,255,0.14), rgba(177,148,255,0.08) 60%, transparent 100%);
  border: 1.5px solid rgba(255,255,255,0.10);
}}
.mini-orb {{
  position: absolute;
  width: 118px; height: 118px;
  border-radius: 50%;
  background: linear-gradient(145deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04));
  backdrop-filter: blur(18px);
  border: 2px solid rgba(255,255,255,0.28);
  box-shadow: inset 0 2px 8px rgba(255,255,255,0.26), 0 12px 26px rgba(0,0,0,0.45);
  display: flex; align-items: center; justify-content: center;
}}
.m-c   {{ left: 54px;  top: 96px; border-color: rgba(107,232,255,0.52); box-shadow: inset 0 2px 8px rgba(107,232,255,0.35), 0 0 28px rgba(41,211,255,0.25); }}
.m-ai  {{ left: 194px; top: 56px; border-color: rgba(255,214,112,0.58); box-shadow: inset 0 2px 8px rgba(255,214,112,0.38), 0 0 32px rgba(255,176,32,0.28); }}
.m-hw  {{ left: 352px; top: 56px; border-color: rgba(71,247,178,0.55); box-shadow: inset 0 2px 8px rgba(71,247,178,0.35), 0 0 28px rgba(61,245,167,0.25); }}
.m-sys {{ left: 492px; top: 96px; border-color: rgba(199,174,255,0.55); box-shadow: inset 0 2px 8px rgba(199,174,255,0.35), 0 0 28px rgba(177,148,255,0.25); }}

.core-zone {{
  position: absolute;
  left: 0; right: 0; top: 245px;
  display: flex;
  flex-direction: column;
  align-items: center;
}}
.brand {{
  margin-top: 22px;
  font-size: 58px;
  font-weight: 700;
  color: #F4F2EA;
}}
.brand span {{ color: #29D3FF; }}
</style></head><body>
  <div class="bg-mesh"></div>

  <div class="outer-frame">
    <div class="outer-glass">
      <div class="top-cloud"></div>

      <!-- Subtle glowing data links from top floating orbs down to main >_ prompt -->
      <svg width="664" height="664" viewBox="0 0 664 664" style="position:absolute;inset:0">
        <g fill="none" stroke-width="3.5" stroke-opacity="0.52" stroke-linecap="round">
          <path d="M 113 214 Q 170 280 265 315" stroke="#29D3FF"/>
          <path d="M 253 174 Q 290 250 315 290" stroke="#FFB020"/>
          <path d="M 411 174 Q 375 250 350 290" stroke="#3DF5A7"/>
          <path d="M 551 214 Q 495 280 400 315" stroke="#B194FF"/>
        </g>
      </svg>

      <!-- 4 Floating Glass Tokens at Top -->
      <div class="mini-orb m-c">{icon_c_braces(72)}</div>
      <div class="mini-orb m-ai">{icon_ai_nodes(74)}</div>
      <div class="mini-orb m-hw">{icon_chip(72)}</div>
      <div class="mini-orb m-sys">{icon_os_layers(72)}</div>

      <!-- Main Central >_ + Handle -->
      <div class="core-zone">
        <svg width="310" height="205" viewBox="0 0 310 205" fill="none">
          <defs>
            <linearGradient id="p3" x1="35" y1="20" x2="275" y2="185" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="55%" stop-color="#6FE8FF"/>
              <stop offset="100%" stop-color="#3DF5A7"/>
            </linearGradient>
          </defs>
          <path d="M 65 24 L 160 98 L 65 172" stroke="url(#p3)" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="172" y="140" width="106" height="36" rx="18" fill="url(#p3)"/>
        </svg>
        <div style="width:450px;height:2.5px;background:linear-gradient(90deg,transparent,rgba(41,211,255,0.45),rgba(255,176,32,0.45),transparent);margin-top:16px"></div>
        <div class="brand">thelinux<span>dev</span></div>
      </div>
    </div>
  </div>
</body></html>"""


def build_preview(items: list[tuple[str, Path]], out_path: Path):
    W, H = 1320, 620
    canvas = Image.new("RGB", (W, H), "#090B10")
    draw = ImageDraw.Draw(canvas)

    def circle_crop(img: Image.Image, size: int) -> Image.Image:
        im = img.resize((size, size), Image.LANCZOS).convert("RGBA")
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
        out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        out.paste(im, (0, 0), mask)
        return out

    draw.text((48, 28), "Glassmorphism Floating-Stack Logos (@thelinuxdev)", fill="#F2EFE6", font_size=28)
    for idx, (label, path) in enumerate(items):
        cx = 220 + idx * 440
        src = Image.open(path)
        big = circle_crop(src, 280)
        draw.ellipse((cx - 146, 94, cx + 146, 386), outline="#29D3FF", width=3)
        canvas.paste(big, (cx - 140, 100), big)
        small = circle_crop(src, 48)
        canvas.paste(small, (cx - 95, 430), small)
        draw.text((cx - 35, 444), "@thelinuxdev", fill="#C6C6CC", font_size=20)
        draw.text((cx - 165, 515), label, fill="#FFB020", font_size=21)

    canvas.save(out_path, type="PNG")
    print("Saved preview:", out_path)


def main():
    specs = [
        ("Logo-Glass-01-Floating-Cloud.png", GLASS_01_HTML, "01 · Glass Base + Cloud Arc"),
        ("Logo-Glass-02-Orbital-Triad.png", GLASS_02_HTML, "02 · Glass Hub + 3 Giant Orbs"),
        ("Logo-Glass-03-Tiered-Squircle.png", GLASS_03_HTML, "03 · Tiered Minimal Glass"),
    ]
    items = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chromium", args=["--headless=new"])
        page = b.new_page(viewport={"width": 1080, "height": 1080}, device_scale_factor=1)
        for fname, html, label in specs:
            page.set_content(html, wait_until="load")
            page.evaluate("() => document.fonts.ready")
            out = OUT_DIR / fname
            page.screenshot(path=str(out), type="png")
            items.append((label, out))
            print("Rendered:", out)
        b.close()

    build_preview(items, OUT_DIR / "Brand-Glass-UX-Preview.png")


if __name__ == "__main__":
    main()
