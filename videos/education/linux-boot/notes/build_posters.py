#!/usr/bin/env python3
"""Build 10 4:5 (1080x1350) Instagram carousel posters from Linux-Boot-Notes.pdf
in the exact visual style of videos/education/linux-boot (3D stations, Libre Franklin,
Cascadia Mono, #050507 obsidian stage, and per-step neon palette).
"""
import base64
import html
import json
import os
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

NOTES = Path(__file__).resolve().parent
EP = NOTES.parent
SCRIPTS = EP / "scripts"
OUT_DIR = NOTES / "posters"
NM = SCRIPTS.parents[2] / "node_modules"  # shared: run npm install in videos/

sys.path.insert(0, str(SCRIPTS))
import render  # noqa: E402


def _b64(path: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"


def capture_3d_stills(p, tmpdir: Path) -> dict[str, str]:
    tl = json.loads((SCRIPTS / "timeline.json").read_text(encoding="utf-8"))
    targets = {
        "hook": ("open", 0.0),
        "power": ("power", 0.65),
        "uefi": ("uefi", "2. boot list", -0.3),
        "grub": ("grub", "kernel", 1.8),
        "kernel": ("kernel", "drivers", 0.8),
        "initramfs": ("initramfs", "driver", 0.9),
        "systemd": ("systemd", "side by side", 1.1),
        "login": ("login", "desktop", 0.9),
    }
    st = render.Stage(p, palette="C")
    st.page.add_style_tag(content="""
        #rail, #kicker, #title, #chip, #term, #stamp, #cap, #handle, #cta, #follow, #rw, #batontag, #chart {
            opacity: 0 !important;
            visibility: hidden !important;
        }
    """)
    out = {}
    for name, spec in targets.items():
        t = render.still_time(tl, spec)
        png = st.shot(t, fmt="png")
        dest = tmpdir / f"{name}.png"
        dest.write_bytes(png)
        out[name] = _b64(dest, "image/png")
        print(f"Captured 3D still: {name} (t={t:.2f}s)")
    st.browser.close()
    return out


def font_face_css() -> str:
    faces = [
        ("Libre Franklin", 600, NM / "@fontsource/libre-franklin/files/libre-franklin-latin-600-normal.woff2"),
        ("Libre Franklin", 800, NM / "@fontsource/libre-franklin/files/libre-franklin-latin-800-normal.woff2"),
        ("Libre Franklin", 900, NM / "@fontsource/libre-franklin/files/libre-franklin-latin-900-normal.woff2"),
        ("Cascadia Mono", 500, NM / "@fontsource/cascadia-mono/files/cascadia-mono-latin-500-normal.woff2"),
        ("Cascadia Mono", 600, NM / "@fontsource/cascadia-mono/files/cascadia-mono-latin-600-normal.woff2"),
        ("Cascadia Mono", 700, NM / "@fontsource/cascadia-mono/files/cascadia-mono-latin-700-normal.woff2"),
    ]
    blocks = []
    for fam, wt, path in faces:
        blocks.append(
            f"@font-face {{ font-family: '{fam}'; font-weight: {wt}; font-style: normal; "
            f"src: url('{_b64(path, 'font/woff2')}') format('woff2'); }}"
        )
    return "\n".join(blocks)


PALETTE = {
    "uefi": "#ffb020",
    "grub": "#b194ff",
    "kernel": "#29d3ff",
    "initramfs": "#ff6d9b",
    "systemd": "#b6ff3b",
    "login": "#6aa8ff",
    "warm": "#ffc480",
    "ok": "#3df5a7",
    "red": "#ff4a3d",
}

STEPS = [
    ("uefi", "UEFI"),
    ("grub", "GRUB"),
    ("kernel", "Kernel"),
    ("initramfs", "initramfs"),
    ("systemd", "systemd"),
    ("login", "Login"),
]


def rail_html(active_idx: int) -> str:
    items = []
    for idx, (sid, label) in enumerate(STEPS):
        c = PALETTE[sid]
        if idx < active_idx:
            cls = "done"
            style = f"--sc:{c};border-top-color:{c};color:#f2efe6;"
        elif idx == active_idx:
            cls = "now"
            style = f"--sc:{c};border-top-color:{c};color:{c};text-shadow:0 0 14px {c};"
        else:
            cls = ""
            style = "border-top-color:#262630;color:#626272;"
        items.append(f'<div class="{cls}" style="{style}">{html.escape(label)}</div>')
    return f'<div class="rail">{"".join(items)}</div>'


def base_css(fonts_css: str) -> str:
    return fonts_css + """
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body {
  width: 1080px;
  height: 1350px;
  overflow: hidden;
  background: #050507;
  color: #f2efe6;
  font-family: 'Libre Franklin', sans-serif;
}
.poster {
  position: relative;
  width: 1080px;
  height: 1350px;
  padding: 46px 60px 42px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background:
    radial-gradient(ellipse 90% 55% at 50% 42%, color-mix(in srgb, var(--a) 13%, transparent), transparent 72%),
    linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px),
    #050507;
  background-size: 100% 100%, 48px 48px, 48px 48px, 100% 100%;
}
.top-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font: 700 22px/1 'Cascadia Mono', monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--a);
  background: rgba(16, 16, 22, 0.92);
  border: 2px solid color-mix(in srgb, var(--a) 55%, transparent);
  border-radius: 999px;
  padding: 10px 20px;
}
.pill::before {
  content: '';
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--a);
  box-shadow: 0 0 12px var(--a);
}
.top-right {
  font: 700 22px/1 'Cascadia Mono', monospace;
  color: #c6c6cc;
  letter-spacing: 0.04em;
}
.rail {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}
.rail div {
  flex: 1;
  text-align: center;
  font: 700 21px/1.2 'Cascadia Mono', monospace;
  padding-top: 12px;
  border-top: 6px solid #262630;
  white-space: nowrap;
}
.hero-head {
  text-align: center;
}
.hero-head.left {
  text-align: left;
}
.h1 {
  font: 900 66px/1.1 'Libre Franklin', sans-serif;
  letter-spacing: -0.025em;
  color: #f2efe6;
}
.h1-xl {
  font: 900 84px/1.07 'Libre Franklin', sans-serif;
  letter-spacing: -0.03em;
}
.t2 {
  display: inline-block;
  background: var(--a);
  color: #0b0b10;
  border-radius: 12px;
  padding: 3px 22px 6px;
  margin-top: 8px;
  box-shadow: 0 0 28px color-mix(in srgb, var(--a) 35%, transparent);
}
.sub {
  margin-top: 14px;
  font: 600 26px/1.38 'Libre Franklin', sans-serif;
  color: #c6c6cc;
}
.hero-3d {
  position: relative;
  width: 100%;
  height: 360px;
  border-radius: 22px;
  overflow: hidden;
  border: 2px solid color-mix(in srgb, var(--a) 42%, #24242e);
  background: #050507;
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.72);
  margin: 18px 0;
}
.hero-3d img {
  position: absolute;
  left: 50%;
  width: 720px;
  height: 1280px;
  transform: translateX(-50%);
  object-fit: cover;
}
.hero-3d::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(5,5,7,0.45) 0%, transparent 22%, transparent 78%, rgba(5,5,7,0.7) 100%);
  pointer-events: none;
}
.badge-3d {
  position: absolute;
  left: 18px;
  bottom: 16px;
  z-index: 2;
  font: 700 20px/1 'Cascadia Mono', monospace;
  color: #0b0b10;
  background: var(--a);
  padding: 7px 14px;
  border-radius: 8px;
}
.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.card {
  position: relative;
  background: rgba(16, 16, 22, 0.94);
  border: 2px solid color-mix(in srgb, var(--a) 55%, #272733);
  border-radius: 18px;
  padding: 20px 22px;
}
.card.subtle {
  border-color: #272733;
}
.card-tag {
  display: inline-block;
  font: 700 19px/1 'Cascadia Mono', monospace;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #0b0b10;
  background: var(--a);
  border-radius: 7px;
  padding: 5px 12px;
  margin-bottom: 12px;
}
.card-tag.warn {
  background: #ff4a3d;
  color: #0b0b10;
}
.card-tag.warm {
  background: #ffc480;
  color: #0b0b10;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font: 600 23px/1.36 'Libre Franklin', sans-serif;
  color: #e6e3dc;
}
.list b {
  color: var(--a);
  font-weight: 800;
}
.list code, .mono {
  font-family: 'Cascadia Mono', monospace;
  font-weight: 600;
  color: #ffc480;
  background: rgba(255, 196, 128, 0.1);
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 21px;
}
.term {
  position: relative;
  background: #0d0d12;
  border: 2px solid var(--a);
  border-radius: 16px;
  padding: 24px 22px 18px;
  font: 500 22px/1.44 'Cascadia Mono', monospace;
  color: #f2efe6;
}
.term-label {
  position: absolute;
  right: 16px;
  top: -15px;
  background: var(--a);
  color: #0b0b10;
  font: 700 19px/1.3 'Cascadia Mono', monospace;
  border-radius: 8px;
  padding: 2px 12px;
}
.term .cmd { color: var(--a); font-weight: 700; }
.term .cmt { color: #8c8c9c; }
.callout {
  margin-top: 14px;
  background: rgba(255, 196, 128, 0.08);
  border: 2px solid rgba(255, 196, 128, 0.45);
  border-radius: 14px;
  padding: 14px 20px;
  font: 600 22px/1.38 'Libre Franklin', sans-serif;
  color: #f2efe6;
}
.callout b { color: #ffc480; }
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(16, 16, 22, 0.94);
  border: 1.5px solid #2a2a36;
  border-radius: 16px;
  padding: 15px 22px;
  margin-top: 16px;
}
.foot-l {
  font: 600 22px/1 'Cascadia Mono', monospace;
  color: var(--a);
}
.foot-r {
  font: 700 22px/1 'Cascadia Mono', monospace;
  background: #ffc480;
  color: #0b0b10;
  padding: 9px 18px;
  border-radius: 10px;
}
/* Cover Slide 00 */
.cover-stage {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.cover-tux {
  position: relative;
  width: 740px;
  height: 450px;
  margin: 14px 0 8px;
  overflow: hidden;
  -webkit-mask-image: radial-gradient(ellipse 76% 76% at 50% 50%, #000 58%, transparent 100%);
  mask-image: radial-gradient(ellipse 76% 76% at 50% 50%, #000 58%, transparent 100%);
}
.cover-tux img {
  position: absolute;
  left: 50%;
  top: -345px;
  width: 760px;
  height: 1351px;
  transform: translateX(-50%);
}
.stamp {
  display: inline-block;
  margin-top: -26px;
  position: relative;
  z-index: 3;
  font: 900 52px/1.12 'Libre Franklin', sans-serif;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  background: #ff4a3d;
  color: #0b0b10;
  border-radius: 12px;
  padding: 6px 32px;
  outline: 4px solid #ff4a3d;
  outline-offset: 6px;
  box-shadow: 0 14px 38px rgba(0,0,0,0.85);
}
/* Multi-step rows (slides 2, 9, 10) */
.rows {
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: rgba(16, 16, 22, 0.94);
  border: 2px solid color-mix(in srgb, var(--rc) 70%, #262630);
  border-left: 10px solid var(--rc);
  border-radius: 14px;
  padding: 14px 20px;
}
.row-l {
  font: 700 23px/1.2 'Cascadia Mono', monospace;
  color: var(--rc);
  min-width: 260px;
  white-space: nowrap;
}
.row-r {
  font: 600 21px/1.3 'Libre Franklin', sans-serif;
  color: #f2efe6;
  text-align: right;
  flex: 1;
}
.row-r code {
  font-family: 'Cascadia Mono', monospace;
  color: #ffc480;
  font-size: 21px;
}
"""


def build_slides(stills: dict[str, str]) -> list[tuple[str, str]]:
    slides = []

    # 00: Cover / Hook
    slides.append((
        "Poster-00-Your-PC-Cant-Find-Linux.png",
        f"""
        <div class="poster" style="--a:{PALETTE['uefi']}">
          <div class="top-meta">
            <div class="pill">LINUX BOOT · 6 STEPS</div>
            <div class="top-right">@thelinuxdev · 1 / 10</div>
          </div>
          <div class="cover-stage">
            <div class="h1 h1-xl">Your PC can't</div>
            <div class="h1 h1-xl t2">find Linux</div>
            <div class="sub" style="max-width:780px;margin-top:18px;">How a PC goes from pressing power to your desktop, step by step.</div>
            <div class="cover-tux">
              <img src="{stills['hook']}" alt="Worried penguin">
            </div>
            <div class="stamp">NOT FOUND</div>
          </div>
          <div class="foot">
            <div class="foot-l">6 runners · UEFI to login</div>
            <div class="foot-r">Swipe &rarr;</div>
          </div>
        </div>
        """
    ))

    # 01: Big Picture (Relay Race + Power)
    slides.append((
        "Poster-01-Relay-Race-Big-Picture.png",
        f"""
        <div class="poster" style="--a:{PALETTE['warm']}">
          <div class="top-meta">
            <div class="pill">THE BIG PICTURE</div>
            <div class="top-right">@thelinuxdev · 2 / 10</div>
          </div>
          <div class="hero-head left">
            <div class="h1">One button starts a <span class="t2">6-runner relay</span></div>
            <div class="sub">No single program knows everything, so each step hands off to the next.</div>
          </div>
          <div class="hero-3d" style="height:245px;margin:14px 0;">
            <img src="{stills['power']}" style="top:-495px;" alt="Power button PCB">
            <div class="badge-3d">PRESS POWER</div>
          </div>
          <div class="rows">
            <div class="row" style="--rc:{PALETTE['uefi']}">
              <div class="row-l">1. UEFI</div>
              <div class="row-r">Motherboard chip opens <code>.efi</code> boot file on <code>/boot/efi</code></div>
            </div>
            <div class="row" style="--rc:{PALETTE['grub']}">
              <div class="row-l">2. GRUB</div>
              <div class="row-r">Bootloader loads kernel + initramfs from <code>/boot</code> into RAM</div>
            </div>
            <div class="row" style="--rc:{PALETTE['kernel']}">
              <div class="row-l">3. Kernel</div>
              <div class="row-r">Sets up CPU, memory &amp; drivers, then starts <code>/init</code></div>
            </div>
            <div class="row" style="--rc:{PALETTE['initramfs']}">
              <div class="row-l">4. initramfs</div>
              <div class="row-r">Loads disk driver, unlocks encryption &amp; mounts real <code>/</code></div>
            </div>
            <div class="row" style="--rc:{PALETTE['systemd']}">
              <div class="row-l">5. systemd</div>
              <div class="row-r">Starts background services side by side (network, sound)</div>
            </div>
            <div class="row" style="--rc:{PALETTE['login']}">
              <div class="row-l">6. Login</div>
              <div class="row-r">PAM checks password against <code>/etc/shadow</code>, opens desktop</div>
            </div>
          </div>
          <div class="foot">
            <div class="foot-l">All inspect commands are read-only</div>
            <div class="foot-r">Step 1: UEFI &rarr;</div>
          </div>
        </div>
        """
    ))

    # 02: Step 1 UEFI
    slides.append((
        "Poster-02-Step-1-UEFI.png",
        f"""
        <div class="poster" style="--a:{PALETTE['uefi']}">
          <div>
            <div class="top-meta">
              <div class="pill">STEP 1 · FIRMWARE</div>
              <div class="top-right">@thelinuxdev · 3 / 10</div>
            </div>
            {rail_html(0)}
            <div class="hero-head">
              <div class="h1">UEFI wakes hardware</div>
              <div class="h1 t2">&amp; reads the boot list</div>
            </div>
          </div>
          <div class="hero-3d" style="height:350px;">
            <img src="{stills['uefi']}" style="width:620px;height:1102px;top:-405px;" alt="UEFI hardware check">
            <div class="badge-3d">MOTHERBOARD CHIP · POST</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-tag">What happens</div>
              <div class="list">
                <div>1. Checks CPU, RAM, disk &amp; keyboard (<b>POST</b>).</div>
                <div>2. Reads saved <b>BootOrder</b> on the chip.</div>
                <div>3. Opens the <code>.efi</code> file on the FAT <b>EFI System Partition</b> (often via <code>shimx64.efi</code>).</div>
              </div>
            </div>
            <div class="card subtle">
              <div class="card-tag warn">If it breaks</div>
              <div class="list">
                <div><b>"No boot device":</b> check disk in firmware setup.</div>
                <div><b>Wrong OS boots:</b> press <code>F12</code> / <code>F11</code> / <code>F9</code> / <code>Esc</code> for boot menu.</div>
                <div><b>No USB fallback:</b> tries <code>BOOTX64.EFI</code>.</div>
              </div>
            </div>
          </div>
          <div class="term" style="margin-top:14px;">
            <div class="term-label">SEE IT LIVE</div>
            <div><span class="cmd">ls /sys/firmware/efi</span>      <span class="cmt"># exists = booted with UEFI</span></div>
            <div><span class="cmd">efibootmgr</span>                <span class="cmt"># NVRAM boot list &amp; BootOrder</span></div>
            <div><span class="cmd">findmnt /boot/efi</span>         <span class="cmt"># where the .efi boot files sit</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">Hands off to: Bootloader</div>
            <div class="foot-r">Step 2: GRUB &rarr;</div>
          </div>
        </div>
        """
    ))

    # 03: Step 2 GRUB
    slides.append((
        "Poster-03-Step-2-GRUB-Bootloader.png",
        f"""
        <div class="poster" style="--a:{PALETTE['grub']}">
          <div>
            <div class="top-meta">
              <div class="pill">STEP 2 · BOOTLOADER</div>
              <div class="top-right">@thelinuxdev · 4 / 10</div>
            </div>
            {rail_html(1)}
            <div class="hero-head">
              <div class="h1">GRUB loads two boxes</div>
              <div class="h1 t2">into your memory</div>
            </div>
          </div>
          <div class="hero-3d" style="height:350px;">
            <img src="{stills['grub']}" style="width:650px;height:1155px;top:-395px;" alt="GRUB loads kernel and initramfs">
            <div class="badge-3d">DISK &rarr; RAM</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-tag">What happens</div>
              <div class="list">
                <div>1. UEFI starts <b>GRUB</b> (reads <code>grub.cfg</code>).</div>
                <div>2. Loads kernel (<code>vmlinuz</code>) and <b>initramfs</b> into RAM.</div>
                <div>3. Passes boot flags (<code>root=</code>, <code>ro</code>, <code>quiet splash</code>).</div>
              </div>
            </div>
            <div class="card subtle">
              <div class="card-tag warn">If it breaks</div>
              <div class="list">
                <div><b><code>grub&gt;</code> prompt:</b> menu file missing, repair via live USB.</div>
                <div><b>Update broke boot:</b> pick <i>Advanced options</i> for older kernel.</div>
                <div><b>Hidden menu?</b> tap <code>Esc</code> on Ubuntu.</div>
              </div>
            </div>
          </div>
          <div class="term" style="margin-top:14px;">
            <div class="term-label">SEE IT LIVE</div>
            <div><span class="cmd">cat /proc/cmdline</span>       <span class="cmt"># boot flags passed to kernel</span></div>
            <div><span class="cmd">ls -lh /boot</span>            <span class="cmt"># vmlinuz kernels &amp; initramfs</span></div>
            <div><span class="cmd">sudo grep "^menuentry" /boot/grub/grub.cfg</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">Bonus: EFI stub can skip GRUB</div>
            <div class="foot-r">Step 3: Kernel &rarr;</div>
          </div>
        </div>
        """
    ))

    # 04: Step 3 Kernel
    slides.append((
        "Poster-04-Step-3-Kernel-Control.png",
        f"""
        <div class="poster" style="--a:{PALETTE['kernel']}">
          <div>
            <div class="top-meta">
              <div class="pill">STEP 3 · KERNEL</div>
              <div class="top-right">@thelinuxdev · 5 / 10</div>
            </div>
            {rail_html(2)}
            <div class="hero-head">
              <div class="h1">The Linux kernel</div>
              <div class="h1 t2">takes control</div>
            </div>
          </div>
          <div class="hero-3d" style="height:350px;">
            <img src="{stills['kernel']}" style="width:630px;height:1120px;top:-375px;" alt="Linux kernel control">
            <div class="badge-3d">UNPACKS &rarr; STARTS /INIT</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-tag">What happens</div>
              <div class="list">
                <div>1. Unpacks itself, sets up RAM, scheduler &amp; interrupts.</div>
                <div>2. Starts <b>built-in</b> drivers (disk modules wait in <code>/lib/modules/</code>).</div>
                <div>3. Unpacks initramfs &amp; starts <code>/init</code> as <b>PID 1</b>.</div>
              </div>
            </div>
            <div class="card subtle">
              <div class="card-tag warn">If it breaks</div>
              <div class="list">
                <div><b>Kernel panic:</b> missing initramfs or wrong <code>root=</code> UUID.</div>
                <div><b>Frozen on logo:</b> press <code>e</code> in GRUB, delete <code>quiet splash</code>, then <code>Ctrl+X</code> to see live boot logs.</div>
              </div>
            </div>
          </div>
          <div class="term" style="margin-top:14px;">
            <div class="term-label">SEE IT LIVE</div>
            <div><span class="cmd">uname -r</span>                       <span class="cmt"># running kernel version</span></div>
            <div><span class="cmd">modinfo -F filename nvme</span>       <span class="cmt"># module path or (builtin)</span></div>
            <div><span class="cmd">journalctl -k -b</span>               <span class="cmt"># kernel ring buffer logs</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">Wait: can it read your disk?</div>
            <div class="foot-r">The trap &rarr;</div>
          </div>
        </div>
        """
    ))

    # 05: Step 4 initramfs
    slides.append((
        "Poster-05-Step-4-Initramfs-Spare-Key.png",
        f"""
        <div class="poster" style="--a:{PALETTE['initramfs']}">
          <div>
            <div class="top-meta">
              <div class="pill">STEP 4 · THE SPARE KEY</div>
              <div class="top-right">@thelinuxdev · 6 / 10</div>
            </div>
            {rail_html(3)}
            <div class="hero-head">
              <div class="h1">Car keys in the car?</div>
              <div class="h1 t2">initramfs opens it</div>
            </div>
          </div>
          <div class="hero-3d" style="height:350px;">
            <img src="{stills['initramfs']}" style="width:620px;height:1102px;top:-365px;" alt="initramfs holds disk driver">
            <div class="badge-3d">TEMP RAM FILESYSTEM</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-tag">Why it exists</div>
              <div class="list">
                <div>The disk driver can sit on the locked disk itself.</div>
                <div><b>initramfs</b> is already in RAM: <code>udev</code> loads early drivers, unlocks LUKS, starts LVM &amp; mounts real <code>/</code>, then <b>switches root</b>.</div>
              </div>
            </div>
            <div class="card subtle">
              <div class="card-tag warn">Distro builders &amp; shell</div>
              <div class="list">
                <div><b>Debian/Ubuntu:</b> <code>initramfs-tools</code></div>
                <div><b>Fedora / Arch:</b> <code>dracut</code> / <code>mkinitcpio</code></div>
                <div><b>Stuck at <code>(initramfs)</code>?</b> match <code>/proc/cmdline</code> against <code>/dev/disk/by-uuid</code>.</div>
              </div>
            </div>
          </div>
          <div class="term" style="margin-top:14px;">
            <div class="term-label">PEEK INSIDE</div>
            <div><span class="cmd">sudo lsinitramfs /boot/initrd.img-$(uname -r) | grep nvme</span></div>
            <div><span class="cmd">sudo lsinitrd | grep nvme</span>      <span class="cmt"># Fedora / dracut systems</span></div>
            <div><span class="cmd">lsblk -f</span>                       <span class="cmt"># disks, UUIDs &amp; mount points</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">Real disk becomes / (still PID 1)</div>
            <div class="foot-r">Step 5: systemd &rarr;</div>
          </div>
        </div>
        """
    ))

    # 06: Step 5 systemd
    slides.append((
        "Poster-06-Step-5-Systemd-Services.png",
        f"""
        <div class="poster" style="--a:{PALETTE['systemd']}">
          <div>
            <div class="top-meta">
              <div class="pill">STEP 5 · SHIFT MANAGER</div>
              <div class="top-right">@thelinuxdev · 7 / 10</div>
            </div>
            {rail_html(4)}
            <div class="hero-head">
              <div class="h1">systemd starts your</div>
              <div class="h1 t2">services side by side</div>
            </div>
          </div>
          <div class="hero-3d" style="height:350px;">
            <img src="{stills['systemd']}" style="width:550px;height:978px;top:-308px;" alt="systemd starts services in parallel">
            <div class="badge-3d">PID 1 · PARALLEL UNITS</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-tag">Units &amp; targets</div>
              <div class="list">
                <div>1. Mounts extra disks from <code>/etc/fstab</code>.</div>
                <div>2. Runs independent <code>.service</code> units in parallel.</div>
                <div>3. Reaches <code>graphical.target</code> (or <code>multi-user.target</code> on servers).</div>
              </div>
            </div>
            <div class="card subtle">
              <div class="card-tag warn">If boot hangs</div>
              <div class="list">
                <div><b>Emergency mode:</b> bad <code>/etc/fstab</code> disk, check <code>journalctl -xb</code>.</div>
                <div><b>Slow boot?</b> <code>blame</code> shows unit duration; <code>critical-chain</code> shows what waited.</div>
              </div>
            </div>
          </div>
          <div class="term" style="margin-top:14px;">
            <div class="term-label">MEASURE BOOT</div>
            <div><span class="cmd">ps -p 1 -o comm=</span>               <span class="cmt"># proves PID 1 is systemd</span></div>
            <div><span class="cmd">systemd-analyze critical-chain</span> <span class="cmt"># true bottleneck chain</span></div>
            <div><span class="cmd">systemctl --failed</span>             <span class="cmt"># services that broke on boot</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">One service starts the login screen</div>
            <div class="foot-r">Step 6: Login &rarr;</div>
          </div>
        </div>
        """
    ))

    # 07: Step 6 Login + PAM + Desktop
    slides.append((
        "Poster-07-Step-6-Login-PAM-Desktop.png",
        f"""
        <div class="poster" style="--a:{PALETTE['login']}">
          <div>
            <div class="top-meta">
              <div class="pill">STEP 6 · LOGIN &amp; SESSION</div>
              <div class="top-right">@thelinuxdev · 8 / 10</div>
            </div>
            {rail_html(5)}
            <div class="hero-head">
              <div class="h1">PAM checks the hash,</div>
              <div class="h1 t2">your desktop opens</div>
            </div>
          </div>
          <div class="hero-3d" style="height:350px;">
            <img src="{stills['login']}" style="width:590px;height:1049px;top:-370px;" alt="Linux desktop opened">
            <div class="badge-3d">GREETER &rarr; PAM &rarr; SESSION</div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-tag">What happens</div>
              <div class="list">
                <div>1. Greeter runs: <b>GDM</b>, <b>SDDM</b> or <b>LightDM</b>.</div>
                <div>2. <b>PAM</b> compares password hash in <code>/etc/shadow</code> (never decrypted).</div>
                <div>3. <code>logind</code> opens your session &amp; <code>systemd --user</code> starts desktop apps.</div>
              </div>
            </div>
            <div class="card subtle">
              <div class="card-tag warn">If login fails</div>
              <div class="list">
                <div><b>Black screen:</b> press <code>Ctrl+Alt+F3</code> and check <code>display-manager</code> logs.</div>
                <div><b>Login loop:</b> check full disk (<code>df -h</code>) or home folder ownership (<code>ls -ld ~</code>).</div>
              </div>
            </div>
          </div>
          <div class="term" style="margin-top:14px;">
            <div class="term-label">SEE IT LIVE</div>
            <div><span class="cmd">systemctl status display-manager</span>     <span class="cmt"># GDM / SDDM / LightDM</span></div>
            <div><span class="cmd">echo $XDG_SESSION_TYPE</span>               <span class="cmt"># wayland, x11 or tty</span></div>
            <div><span class="cmd">journalctl -b -u display-manager</span>     <span class="cmt"># login screen logs</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">6 steps complete: you are in</div>
            <div class="foot-r">Debug map &rarr;</div>
          </div>
        </div>
        """
    ))

    # 08: Troubleshooting Map (Where did it stop?)
    slides.append((
        "Poster-08-Where-Did-It-Stop-Debug.png",
        f"""
        <div class="poster" style="--a:{PALETTE['red']}">
          <div class="top-meta">
            <div class="pill">TROUBLESHOOTING MAP</div>
            <div class="top-right">@thelinuxdev · 9 / 10</div>
          </div>
          <div class="hero-head left">
            <div class="h1">Boot stuck? Match what</div>
            <div class="h1">you see to the <span class="t2">exact step</span></div>
            <div class="sub">Read the screen first. Every error points to one stage in the chain.</div>
          </div>
          <div class="rows" style="margin-top:16px;">
            <div class="row" style="--rc:{PALETTE['uefi']}">
              <div class="row-l">"No boot device"</div>
              <div class="row-r"><b>Step 1 (UEFI)</b> · Check disk &amp; BootOrder (<code>F12/F11/F9</code>)</div>
            </div>
            <div class="row" style="--rc:{PALETTE['grub']}">
              <div class="row-l">grub&gt; / rescue&gt;</div>
              <div class="row-r"><b>Step 2 (GRUB)</b> · Missing config or boot partition</div>
            </div>
            <div class="row" style="--rc:{PALETTE['kernel']}">
              <div class="row-l">Kernel panic</div>
              <div class="row-r"><b>Step 3 (Kernel)</b> · Pick older kernel or check <code>root=</code></div>
            </div>
            <div class="row" style="--rc:{PALETTE['initramfs']}">
              <div class="row-l">(initramfs) shell</div>
              <div class="row-r"><b>Step 4 (initramfs)</b> · Disk UUID mismatch or wrong LUKS key</div>
            </div>
            <div class="row" style="--rc:{PALETTE['systemd']}">
              <div class="row-l">Emergency mode</div>
              <div class="row-r"><b>Step 5 (systemd)</b> · Bad <code>/etc/fstab</code> mount (<code>journalctl -xb</code>)</div>
            </div>
            <div class="row" style="--rc:{PALETTE['login']}">
              <div class="row-l">Black / login loop</div>
              <div class="row-r"><b>Step 6 (Login)</b> · <code>Ctrl+Alt+F3</code>, check <code>df -h</code> &amp; logs</div>
            </div>
          </div>
          <div class="term" style="margin-top:16px;">
            <div class="term-label">READ BOOT ERRORS</div>
            <div><span class="cmd">journalctl -b -p err</span>     <span class="cmt"># errors from current boot only</span></div>
            <div><span class="cmd">journalctl -b -1</span>         <span class="cmt"># previous boot (before the reboot)</span></div>
            <div><span class="cmd">sudo dmesg --level=err</span>   <span class="cmt"># kernel errors only</span></div>
          </div>
          <div class="foot">
            <div class="foot-l">Screenshot this before your next update</div>
            <div class="foot-r">Full script &rarr;</div>
          </div>
        </div>
        """
    ))

    # 09: Full 6-Command Sheet + CTA
    slides.append((
        "Poster-09-Boot-Cheatsheet-Inspect.png",
        f"""
        <div class="poster" style="--a:{PALETTE['ok']}">
          <div class="top-meta">
            <div class="pill">SAFE INSPECTION SHEET</div>
            <div class="top-right">@thelinuxdev · 10 / 10</div>
          </div>
          <div class="hero-head left">
            <div class="h1">One command per step</div>
            <div class="h1 t2">100% read-only</div>
            <div class="sub">Run these 6 lines on any Linux PC to trace the whole boot chain live.</div>
          </div>
          <div class="term" style="margin-top:18px;font-size:21px;line-height:1.58;padding:26px 24px 20px;">
            <div class="term-label">INSPECT_BOOT.SH</div>
            <div><span class="cmt"># 1. UEFI firmware &amp; boot list</span></div>
            <div><span class="cmd">[ -d /sys/firmware/efi ] &amp;&amp; echo "UEFI"; efibootmgr</span></div>
            <div style="margin-top:8px;"><span class="cmt"># 2. Bootloader command line</span></div>
            <div><span class="cmd">cat /proc/cmdline</span></div>
            <div style="margin-top:8px;"><span class="cmt"># 3. Running kernel version</span></div>
            <div><span class="cmd">uname -r</span></div>
            <div style="margin-top:8px;"><span class="cmt"># 4. Kernel + initramfs files on disk</span></div>
            <div><span class="cmd">ls -lh /boot/init*</span></div>
            <div style="margin-top:8px;"><span class="cmt"># 5. PID 1 &amp; boot timing</span></div>
            <div><span class="cmd">ps -p 1 -o comm=; systemd-analyze</span></div>
            <div style="margin-top:8px;"><span class="cmt"># 6. Login screen service</span></div>
            <div><span class="cmd">systemctl is-active display-manager</span></div>
          </div>
          <div class="callout">
            <b>Privacy check:</b> <code>efibootmgr</code> and <code>lsblk -f</code> print disk UUIDs and serials. Hide them before sharing screenshots.
          </div>
          <div class="card" style="margin-top:14px;text-align:center;border-color:#ffc480;padding:20px 24px;">
            <div style="font:900 34px/1.15 'Libre Franklin', sans-serif;color:#f2efe6;">
              Comment <span style="background:#ffc480;color:#0b0b10;padding:2px 14px;border-radius:8px;font-family:'Cascadia Mono',monospace;">"BOOT"</span> for the 10-page PDF Notes
            </div>
            <div style="margin-top:10px;font:600 23px/1.3 'Libre Franklin', sans-serif;color:#c6c6cc;">
              Save for your next debug session · Send to a friend learning Linux
            </div>
          </div>
          <div class="foot">
            <div class="foot-l">Follow @thelinuxdev</div>
            <div class="foot-r">Save + Send · 10 / 10</div>
          </div>
        </div>
        """
    ))

    return slides


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    fonts_css = font_face_css()
    css = base_css(fonts_css)

    with sync_playwright() as p:
        with tempfile.TemporaryDirectory() as td:
            stills = capture_3d_stills(p, Path(td))
        slides = build_slides(stills)

        browser = p.chromium.launch(channel="chromium", args=["--headless=new"])
        page = browser.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=1)
        for fname, body_html in slides:
            doc = f"<!doctype html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{body_html}</body></html>"
            page.set_content(doc, wait_until="load")
            page.evaluate("() => document.fonts.ready")
            out_path = OUT_DIR / fname
            page.screenshot(path=str(out_path), type="png")
            print(f"Rendered {out_path}")
        browser.close()


if __name__ == "__main__":
    main()
