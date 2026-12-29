#!/usr/bin/env python3
"""Render 3 high-fi universal Tech / AI / C / Embedded / Linux Instagram profile logos
(1080x1080) plus a simulated Instagram mobile circle-crop UX sheet.
"""
import io
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

OUT_DIR = Path("/home/djagade/Dhilip/Learning/videos/brand")
OUT_DIR.mkdir(parents=True, exist_ok=True)
NM = Path("/home/djagade/Dhilip/Learning/videos/education/linux-boot/scripts/_tmp/node_modules")

NVIDIA_ICD = "/usr/share/glvnd/egl_vendor.d/10_nvidia.json"
if os.path.exists(NVIDIA_ICD):
    os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", NVIDIA_ICD)
GL_ARGS = ["--use-angle=gl-egl", "--ignore-gpu-blocklist", "--enable-gpu"]

TYPES = {
    ".js": "text/javascript",
    ".html": "text/html",
    ".css": "text/css",
    ".woff2": "font/woff2",
    ".png": "image/png",
}


# ---------------------------------------------------------------------------
# Logo 01: Obsidian Silicon Core + Terminal `>_` + AI Spark (Vector Precision)
# ---------------------------------------------------------------------------
LOGO_01_HTML = """<!doctype html>
<html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1080px;overflow:hidden;background:#050507}
</style></head><body>
<svg viewBox="0 0 1080 1080" width="1080" height="1080" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="48%" r="54%">
      <stop offset="0%" stop-color="#102940" stop-opacity="0.95"/>
      <stop offset="48%" stop-color="#08101a" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="1"/>
    </radialGradient>

    <linearGradient id="ringGrad" gradientUnits="userSpaceOnUse" x1="160" y1="160" x2="920" y2="920">
      <stop offset="0%" stop-color="#29D3FF"/>
      <stop offset="52%" stop-color="#3DF5A7"/>
      <stop offset="100%" stop-color="#FFB020"/>
    </linearGradient>

    <linearGradient id="dieFill" gradientUnits="userSpaceOnUse" x1="284" y1="284" x2="796" y2="796">
      <stop offset="0%" stop-color="#181f2c"/>
      <stop offset="55%" stop-color="#0d121a"/>
      <stop offset="100%" stop-color="#070a10"/>
    </linearGradient>

    <linearGradient id="promptGrad" gradientUnits="userSpaceOnUse" x1="370" y1="420" x2="700" y2="660">
      <stop offset="0%" stop-color="#6DF2FF"/>
      <stop offset="55%" stop-color="#29D3FF"/>
      <stop offset="100%" stop-color="#3DF5A7"/>
    </linearGradient>

    <linearGradient id="sparkGrad" gradientUnits="userSpaceOnUse" x1="-70" y1="-70" x2="70" y2="70">
      <stop offset="0%" stop-color="#FFE48F"/>
      <stop offset="50%" stop-color="#FFB020"/>
      <stop offset="100%" stop-color="#FF6B2C"/>
    </linearGradient>

    <filter id="softGlow" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="1680">
      <feGaussianBlur stdDeviation="14" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>

    <filter id="tightGlow" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="1680">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>

    <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#ffffff" stroke-opacity="0.03" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="1080" height="1080" fill="#050507"/>
  <rect width="1080" height="1080" fill="url(#bgGlow)"/>
  <rect width="1080" height="1080" fill="url(#grid)"/>

  <!-- Outer halo -->
  <circle cx="540" cy="540" r="434" fill="none" stroke="url(#ringGrad)" stroke-width="3" stroke-opacity="0.25"/>
  <circle cx="540" cy="540" r="406" fill="none" stroke="url(#ringGrad)" stroke-width="11" stroke-opacity="0.9"
          stroke-dasharray="470 58 175 58 470 58 175 58" stroke-linecap="round" filter="url(#tightGlow)"/>

  <!-- Hardware silicon pins (4 sides) -->
  <g stroke="url(#ringGrad)" stroke-width="14" stroke-linecap="round" opacity="0.92">
    <line x1="416" y1="224" x2="416" y2="278"/>
    <line x1="478" y1="208" x2="478" y2="278"/>
    <line x1="540" y1="200" x2="540" y2="278"/>
    <line x1="602" y1="208" x2="602" y2="278"/>
    <line x1="664" y1="224" x2="664" y2="278"/>

    <line x1="416" y1="802" x2="416" y2="856"/>
    <line x1="478" y1="802" x2="478" y2="872"/>
    <line x1="540" y1="802" x2="540" y2="880"/>
    <line x1="602" y1="802" x2="602" y2="872"/>
    <line x1="664" y1="802" x2="664" y2="856"/>

    <line x1="224" y1="416" x2="278" y2="416"/>
    <line x1="208" y1="478" x2="278" y2="478"/>
    <line x1="200" y1="540" x2="278" y2="540"/>
    <line x1="208" y1="602" x2="278" y2="602"/>
    <line x1="224" y1="664" x2="278" y2="664"/>

    <line x1="802" y1="416" x2="856" y2="416"/>
    <line x1="802" y1="478" x2="872" y2="478"/>
    <line x1="802" y1="540" x2="880" y2="540"/>
    <line x1="802" y1="602" x2="872" y2="602"/>
    <line x1="802" y1="664" x2="856" y2="664"/>
  </g>

  <!-- Central silicon package -->
  <rect x="284" y="284" width="512" height="512" rx="94" fill="url(#dieFill)" stroke="url(#ringGrad)" stroke-width="9"/>
  <rect x="312" y="312" width="456" height="456" rx="70" fill="none" stroke="#ffffff" stroke-opacity="0.09" stroke-width="2"/>

  <!-- Bold Terminal `>_` -->
  <path d="M 386 432 L 516 538 L 386 644"
        fill="none" stroke="url(#promptGrad)" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"
        filter="url(#softGlow)"/>
  <path d="M 386 432 L 516 538 L 386 644"
        fill="none" stroke="#EFFDFF" stroke-opacity="0.5" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>

  <rect x="520" y="620" width="184" height="48" rx="24" fill="url(#promptGrad)" filter="url(#softGlow)"/>
  <rect x="532" y="638" width="160" height="12" rx="6" fill="#EFFDFF" fill-opacity="0.55"/>

  <!-- Luminous 4-point AI Neural Spark -->
  <g transform="translate(652, 434)" filter="url(#tightGlow)">
    <path d="M 0 -72 Q 11 -11 72 0 Q 11 11 0 72 Q -11 11 -72 0 Q -11 -11 0 -72 Z" fill="url(#sparkGrad)"/>
    <circle cx="0" cy="0" r="15" fill="#FFF7DF"/>
  </g>

  <circle cx="362" cy="362" r="9" fill="#29D3FF" opacity="0.8"/>
  <circle cx="718" cy="718" r="9" fill="#FFB020" opacity="0.9"/>
</svg>
</body></html>
"""


# ---------------------------------------------------------------------------
# Logo 02: 3D Obsidian Chip & Floating Neural Core (Three.js + UnrealBloom)
# ---------------------------------------------------------------------------
LOGO_02_HTML = """<!doctype html>
<html><head><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/nm/three/build/three.module.js","three/addons/":"/nm/three/examples/jsm/"}}</script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1080px;overflow:hidden;background:#050507}
canvas{width:1080px;height:1080px;display:block}
</style></head><body>
<canvas id="c" width="1080" height="1080"></canvas>
<script type="module">
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1080, H = 1080;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#050507');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.65;

const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 200);
camera.position.set(0, 9.4, 16.5);
camera.lookAt(0, 0.55, 0);

scene.add(new THREE.HemisphereLight('#86b8ff', '#07080e', 0.65));
const key = new THREE.DirectionalLight('#ffffff', 2.4);
key.position.set(8, 16, 10);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);

const cyanPt = new THREE.PointLight('#29d3ff', 75, 28, 1.8);
cyanPt.position.set(-4.5, 5.2, 4.5);
scene.add(cyanPt);

const warmPt = new THREE.PointLight('#ffb020', 80, 28, 1.8);
warmPt.position.set(4.5, 4.8, -3.2);
scene.add(warmPt);

// PCB texture with radial copper traces
function pcbTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#091420'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = '#1b5d7a'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x0 = 512 + Math.cos(a) * 180, y0 = 512 + Math.sin(a) * 180;
    const x1 = 512 + Math.cos(a) * 440, y1 = 512 + Math.sin(a) * 440;
    g.globalAlpha = i % 3 === 0 ? 0.8 : 0.35;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.fillStyle = i % 4 === 0 ? '#ffb020' : '#29d3ff';
    g.beginPath(); g.arc(x1, y1, 6, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const root = new THREE.Group();
root.rotation.y = Math.PI * 0.19;
scene.add(root);

// Circular dark PCB base
const baseMat = new THREE.MeshStandardMaterial({ color: '#0d1522', roughness: 0.45, metalness: 0.35 });
const disc = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.2, 0.36, 72), baseMat);
disc.receiveShadow = true;
root.add(disc);

const topPlate = new THREE.Mesh(
  new THREE.CircleGeometry(4.95, 72),
  new THREE.MeshStandardMaterial({ map: pcbTex(), roughness: 0.42, metalness: 0.45 })
);
topPlate.rotation.x = -Math.PI / 2;
topPlate.position.y = 0.19;
topPlate.receiveShadow = true;
root.add(topPlate);

// Glowing outer halo ring on board
const halo = new THREE.Mesh(
  new THREE.TorusGeometry(4.78, 0.065, 16, 128),
  new THREE.MeshBasicMaterial({ color: new THREE.Color('#29d3ff').multiplyScalar(1.45) })
);
halo.rotation.x = Math.PI / 2;
halo.position.y = 0.2;
root.add(halo);

// Gold pins around central processor
const goldMat = new THREE.MeshStandardMaterial({ color: '#f5b841', roughness: 0.25, metalness: 0.92 });
for (let i = -3; i <= 3; i++) {
  for (const s of [-1, 1]) {
    const p1 = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.22, 0.72, 2, 0.06), goldMat);
    p1.position.set(i * 0.62, 0.26, s * 2.55);
    root.add(p1);
    const p2 = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.22, 0.24, 2, 0.06), goldMat);
    p2.position.set(s * 2.55, 0.26, i * 0.62);
    root.add(p2);
  }
}

// Brushed obsidian silicon package
const pkg = new THREE.Mesh(
  new RoundedBoxGeometry(4.5, 0.62, 4.5, 4, 0.24),
  new THREE.MeshStandardMaterial({ color: '#131924', roughness: 0.3, metalness: 0.78 })
);
pkg.position.y = 0.52;
pkg.castShadow = true;
pkg.receiveShadow = true;
root.add(pkg);

// Top etched terminal `>_` face texture
function dieFace() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#0c111a'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = '#29d3ff'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(42, 42, 940, 940, 110); g.stroke();
  // Bold `>_`
  g.strokeStyle = '#4be8ff'; g.lineWidth = 84; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = '#29d3ff'; g.shadowBlur = 32;
  g.beginPath(); g.moveTo(230, 310); g.lineTo(445, 512); g.lineTo(230, 714); g.stroke();
  g.beginPath(); g.moveTo(510, 714); g.lineTo(790, 714); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const face = new THREE.Mesh(
  new THREE.PlaneGeometry(3.85, 3.85),
  new THREE.MeshBasicMaterial({ map: dieFace() })
);
face.rotation.x = -Math.PI / 2;
face.position.y = 0.84;
root.add(face);

// Floating glowing AI Neural Core above top-right of die
const aiGroup = new THREE.Group();
aiGroup.position.set(1.55, 2.55, -0.85);
aiGroup.scale.setScalar(0.88);
scene.add(aiGroup);

const core = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.62, 0),
  new THREE.MeshStandardMaterial({
    color: '#ffb020', emissive: '#ff7a00', emissiveIntensity: 1.15, roughness: 0.2, metalness: 0.55
  })
);
core.rotation.set(0.2, 0.5, 0.1);
aiGroup.add(core);

const orb1 = new THREE.Mesh(
  new THREE.TorusGeometry(1.15, 0.04, 12, 64),
  new THREE.MeshBasicMaterial({ color: new THREE.Color('#29d3ff').multiplyScalar(1.6) })
);
orb1.rotation.set(1.1, 0.4, 0.2);
aiGroup.add(orb1);

const orb2 = new THREE.Mesh(
  new THREE.TorusGeometry(1.15, 0.035, 12, 64),
  new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb020').multiplyScalar(1.5) })
);
orb2.rotation.set(-0.9, -0.5, 0.4);
aiGroup.add(orb2);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.36, 0.45, 0.92));
composer.addPass(new OutputPass());
composer.render();
requestAnimationFrame(() => {
  composer.render();
  requestAnimationFrame(() => {
    composer.render();
    window.__done = true;
  });
});
</script></body></html>
"""


# ---------------------------------------------------------------------------
# Logo 03: Minimalist Dark-Glass Monogram `{ >_ }` + AI Node (Ultra-Crisp 36px UX)
# ---------------------------------------------------------------------------
LOGO_03_HTML = """<!doctype html>
<html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1080px;overflow:hidden;background:#050507}
</style></head><body>
<svg viewBox="0 0 1080 1080" width="1080" height="1080" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="studio" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#191632" stop-opacity="0.95"/>
      <stop offset="50%" stop-color="#0b0d17" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="1"/>
    </radialGradient>

    <linearGradient id="glass" gradientUnits="userSpaceOnUse" x1="210" y1="210" x2="870" y2="870">
      <stop offset="0%" stop-color="#1c2235"/>
      <stop offset="55%" stop-color="#0f1320"/>
      <stop offset="100%" stop-color="#090b12"/>
    </linearGradient>

    <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="210" y1="210" x2="870" y2="870">
      <stop offset="0%" stop-color="#29D3FF"/>
      <stop offset="50%" stop-color="#B194FF"/>
      <stop offset="100%" stop-color="#FFB020"/>
    </linearGradient>

    <linearGradient id="sym" gradientUnits="userSpaceOnUse" x1="300" y1="360" x2="780" y2="720">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="60%" stop-color="#BEEFFF"/>
      <stop offset="100%" stop-color="#29D3FF"/>
    </linearGradient>

    <linearGradient id="node" gradientUnits="userSpaceOnUse" x1="600" y1="330" x2="740" y2="470">
      <stop offset="0%" stop-color="#FFE694"/>
      <stop offset="55%" stop-color="#FFB020"/>
      <stop offset="100%" stop-color="#FF5E57"/>
    </linearGradient>

    <filter id="glow" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="1680">
      <feGaussianBlur stdDeviation="16" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="1080" height="1080" fill="#050507"/>
  <rect width="1080" height="1080" fill="url(#studio)"/>

  <!-- Clean app-icon rounded tile sitting strictly inside IG circle crop -->
  <rect x="216" y="216" width="648" height="648" rx="164" fill="url(#glass)" stroke="url(#rim)" stroke-width="14" filter="url(#glow)"/>
  <rect x="242" y="242" width="596" height="596" rx="142" fill="none" stroke="#ffffff" stroke-opacity="0.1" stroke-width="3"/>

  <!-- Ultra-clean oversized C-bracket + Prompt + AI Node (maximizes legibility at 36px) -->
  <!-- Left brace `{` minimalist bar & chevron -->
  <path d="M 358 394 L 516 540 L 358 686"
        fill="none" stroke="url(#sym)" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>

  <!-- Solid underscore / prompt bar -->
  <rect x="518" y="654" width="224" height="62" rx="31" fill="url(#sym)" filter="url(#glow)"/>

  <!-- Bold AI Star / Kernel Spark top-right -->
  <g transform="translate(668, 420)" filter="url(#glow)">
    <path d="M 0 -92 Q 15 -15 92 0 Q 15 15 0 92 Q -15 15 -92 0 Q -15 -15 0 -92 Z" fill="url(#node)"/>
    <circle cx="0" cy="0" r="20" fill="#FFF8E3"/>
  </g>
</svg>
</body></html>
"""


def build_ux_preview(paths: list[tuple[str, Path]], out_path: Path):
    """Create a dark preview strip showing each logo at 280px IG profile circle & 48px feed icon."""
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

    draw.text((48, 28), "Instagram Profile & Mobile Feed Circle UX Comparison", fill="#F2EFE6", font_size=28)
    for idx, (label, path) in enumerate(paths):
        cx = 220 + idx * 440
        src = Image.open(path)
        # Profile-size circle (280px)
        big = circle_crop(src, 280)
        draw.ellipse((cx - 146, 94, cx + 146, 386), outline="#29D3FF", width=3)
        canvas.paste(big, (cx - 140, 100), big)
        # Small comment/feed avatar circle (48px)
        small = circle_crop(src, 48)
        canvas.paste(small, (cx - 95, 430), small)
        draw.text((cx - 35, 444), "@thelinuxdev", fill="#C6C6CC", font_size=20)
        draw.text((cx - 135, 515), label, fill="#FFB020", font_size=22)

    canvas.save(out_path, type="PNG")
    print("Saved UX preview:", out_path)


def main():
    paths = []
    with sync_playwright() as p:
        # 01 & 03: crisp vector renders
        b = p.chromium.launch(channel="chromium", args=["--headless=new"])
        page = b.new_page(viewport={"width": 1080, "height": 1080}, device_scale_factor=1)
        for fname, html_doc, label in [
            ("Logo-01-Silicon-Terminal.png", LOGO_01_HTML, "01 · Silicon Terminal"),
            ("Logo-03-Minimal-Prism-Mark.png", LOGO_03_HTML, "03 · Minimal Glass UX"),
        ]:
            page.set_content(html_doc, wait_until="load")
            out = OUT_DIR / fname
            page.screenshot(path=str(out), type="png")
            paths.append((label, out))
            print("Rendered:", out)
        b.close()

        # 02: real Three.js 3D hardware render
        b3 = p.chromium.launch(channel="chromium", args=GL_ARGS)
        p3 = b3.new_page(viewport={"width": 1080, "height": 1080}, device_scale_factor=1)

        def serve(route):
            url = route.request.url
            if "/nm/" in url:
                f = NM / url.split("/nm/", 1)[1].split("?")[0]
                if f.is_file():
                    return route.fulfill(body=f.read_bytes(), content_type=TYPES.get(f.suffix, "application/octet-stream"))
                return route.fulfill(status=404, body="")
            return route.fulfill(body=LOGO_02_HTML, content_type="text/html")

        p3.route("http://logo.local/**", serve)
        p3.goto("http://logo.local/index.html")
        p3.wait_for_function("window.__done", timeout=30000)
        out2 = OUT_DIR / "Logo-02-3D-Obsidian-Chip.png"
        p3.screenshot(path=str(out2), type="png")
        b3.close()
        paths.insert(1, ("02 · 3D Obsidian Chip", out2))
        print("Rendered:", out2)

    build_ux_preview(paths, OUT_DIR / "Brand-UX-Circle-Preview.png")


if __name__ == "__main__":
    main()
