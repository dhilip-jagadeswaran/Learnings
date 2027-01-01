#!/usr/bin/env python3
"""Render a 3D Volumetric Glassmorphism Instagram logo for @thelinuxdev:
- Foundation: 3D Semiconductor Silicon Wafer & Gold-Pinned Microchip Die
- Floating 3D Refractive Glass Spheres above:
  1. Linux (minimalist cyber Tux emblem inside glass)
  2. AI (3D glowing neural synapse network inside glass)
  3. Programming (glowing < / > & C/kernel code layers inside glass)
"""
import base64
import os
from pathlib import Path
from PIL import Image, ImageDraw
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

FONT_B64 = base64.b64encode(
    (NM / "@fontsource/cascadia-mono/files/cascadia-mono-latin-700-normal.woff2").read_bytes()
).decode()

HTML = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{
  font-family: 'Cascadia Mono';
  font-weight: 700;
  font-style: normal;
  src: url('/nm/@fontsource/cascadia-mono/files/cascadia-mono-latin-700-normal.woff2') format('woff2');
}}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
html, body {{
  width: 1080px; height: 1080px; overflow: hidden;
  background: #04060b; position: relative;
  font-family: 'Cascadia Mono', monospace;
}}
#c {{ display: block; width: 1080px; height: 1080px; }}
.badge {{
  position: absolute;
  left: 50%;
  bottom: 112px;
  transform: translateX(-50%);
  padding: 12px 38px;
  border-radius: 999px;
  background: linear-gradient(155deg, rgba(16, 24, 38, 0.88), rgba(6, 9, 16, 0.94));
  border: 2.5px solid rgba(41, 211, 255, 0.72);
  box-shadow: inset 0 1px 8px rgba(255,255,255,0.18), 0 0 32px rgba(41, 211, 255, 0.32);
  font-size: 48px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #F4F2EA;
  white-space: nowrap;
}}
.badge span {{ color: #FFB020; }}
</style></head><body>
<canvas id="c" width="1080" height="1080"></canvas>
<div class="badge">thelinux<span>dev</span></div>
<script type="importmap">
{{
  "imports": {{
    "three": "/nm/three/build/three.module.js",
    "three/addons/": "/nm/three/examples/jsm/"
  }}
}}
</script>
<script type="module">
import * as THREE from 'three';
import {{ RoundedBoxGeometry }} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {{ EffectComposer }} from 'three/addons/postprocessing/EffectComposer.js';
import {{ RenderPass }} from 'three/addons/postprocessing/RenderPass.js';
import {{ UnrealBloomPass }} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {{ OutputPass }} from 'three/addons/postprocessing/OutputPass.js';
import {{ RoomEnvironment }} from 'three/addons/environments/RoomEnvironment.js';

const W = 1080, H = 1080;
const renderer = new THREE.WebGLRenderer({{ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }});
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#04060b');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.035).texture;
scene.environmentIntensity = 0.85;

// Camera frames semicon base at bottom-center + 3 floating glass orbs rising inside IG circle safe zone
const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 100);
camera.position.set(0, 4.4, 18.8);
camera.lookAt(0, 1.35, 0);

scene.add(new THREE.HemisphereLight('#88ccff', '#070910', 0.75));
const key = new THREE.DirectionalLight('#ffffff', 2.8);
key.position.set(7, 15, 11);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);

const cyanLight = new THREE.PointLight('#29d3ff', 85, 25, 1.7);
cyanLight.position.set(-5.2, 5.4, 4.8);
scene.add(cyanLight);

const amberLight = new THREE.PointLight('#ffb020', 95, 25, 1.7);
amberLight.position.set(0.5, 7.2, 3.8);
scene.add(amberLight);

const emeraldLight = new THREE.PointLight('#3df5a7', 75, 25, 1.7);
emeraldLight.position.set(5.2, 5.2, 4.2);
scene.add(emeraldLight);

// ---------------------------------------------------------------------------
// 1. SEMICONDUCTOR SILICON WAFER + CHIP FOUNDATION (bottom-center)
// ---------------------------------------------------------------------------
function waferTexture() {{
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  // Iridescent dark silicon wafer base
  const grad = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  grad.addColorStop(0, '#132a42');
  grad.addColorStop(0.55, '#0b1828');
  grad.addColorStop(1, '#060c16');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 1024);

  // Lithography die grid across wafer
  g.strokeStyle = 'rgba(41, 211, 255, 0.28)';
  g.lineWidth = 2;
  const step = 64;
  for (let x = 64; x < 1024; x += step) {{
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, x); g.lineTo(1024, x); g.stroke();
  }}
  // Gold radial bus traces
  g.strokeStyle = 'rgba(255, 176, 32, 0.42)';
  g.lineWidth = 3;
  for (let i = 0; i < 36; i++) {{
    const a = (i / 36) * Math.PI * 2;
    g.beginPath();
    g.moveTo(512 + Math.cos(a) * 190, 512 + Math.sin(a) * 190);
    g.lineTo(512 + Math.cos(a) * 455, 512 + Math.sin(a) * 455);
    g.stroke();
  }}
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}}

function dieSurfaceTexture() {{
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#090e18';
  g.fillRect(0, 0, 1024, 1024);

  // Outer silicon bezel
  g.strokeStyle = '#29d3ff';
  g.lineWidth = 10;
  g.beginPath(); g.roundRect(40, 40, 944, 944, 96); g.stroke();

  // Subtle internal lithography blocks around center die
  g.strokeStyle = 'rgba(61, 245, 167, 0.32)';
  g.lineWidth = 4;
  for (let r = 0; r < 4; r++) {{
    for (let col = 0; col < 4; col++) {{
      if ((r === 1 || r === 2) && (col === 1 || col === 2)) continue;
      g.strokeRect(110 + col * 208, 110 + r * 208, 178, 178);
    }}
  }}

  // Glowing central etched silicon core `>_`
  g.strokeStyle = '#62f0ff';
  g.shadowColor = '#29d3ff';
  g.shadowBlur = 28;
  g.lineWidth = 64;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath(); g.moveTo(285, 345); g.lineTo(465, 512); g.lineTo(285, 679); g.stroke();
  g.strokeStyle = '#3df5a7';
  g.shadowColor = '#3df5a7';
  g.beginPath(); g.moveTo(525, 679); g.lineTo(745, 679); g.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}}

const baseGroup = new THREE.Group();
baseGroup.position.set(0, -1.05, 0);
baseGroup.rotation.y = Math.PI * 0.18;
scene.add(baseGroup);

// Silicon wafer platter
const waferBody = new THREE.Mesh(
  new THREE.CylinderGeometry(4.35, 4.48, 0.34, 80),
  new THREE.MeshStandardMaterial({{ color: '#0b1322', roughness: 0.28, metalness: 0.82 }})
);
baseGroup.add(waferBody);

const waferTop = new THREE.Mesh(
  new THREE.CircleGeometry(4.24, 80),
  new THREE.MeshStandardMaterial({{ map: waferTexture(), roughness: 0.22, metalness: 0.78 }})
);
waferTop.rotation.x = -Math.PI / 2;
waferTop.position.y = 0.18;
baseGroup.add(waferTop);

// Rim neon ring around wafer
const waferRim = new THREE.Mesh(
  new THREE.TorusGeometry(4.25, 0.055, 16, 128),
  new THREE.MeshBasicMaterial({{ color: new THREE.Color('#29d3ff').multiplyScalar(1.35) }})
);
waferRim.rotation.x = Math.PI / 2;
waferRim.position.y = 0.18;
baseGroup.add(waferRim);

// Gold IC QFP pins around the chip
const goldMat = new THREE.MeshStandardMaterial({{ color: '#ffc552', roughness: 0.18, metalness: 0.95 }});
for (let i = -3; i <= 3; i++) {{
  for (const s of [-1, 1]) {{
    const pinZ = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.20, 0.72, 2, 0.05), goldMat);
    pinZ.position.set(i * 0.52, 0.26, s * 2.22);
    baseGroup.add(pinZ);
    const pinX = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.20, 0.20, 2, 0.05), goldMat);
    pinX.position.set(s * 2.22, 0.26, i * 0.52);
    baseGroup.add(pinX);
  }}
}}

// Smoked crystal glass heatspreader housing + glowing silicon die face
const chipHousing = new THREE.Mesh(
  new RoundedBoxGeometry(3.9, 0.52, 3.9, 4, 0.20),
  new THREE.MeshPhysicalMaterial({{
    color: '#101b2e',
    roughness: 0.12,
    metalness: 0.2,
    transmission: 0.55,
    thickness: 0.8,
    ior: 1.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  }})
);
chipHousing.position.y = 0.45;
baseGroup.add(chipHousing);

const dieTop = new THREE.Mesh(
  new THREE.PlaneGeometry(3.35, 3.35),
  new THREE.MeshBasicMaterial({{ map: dieSurfaceTexture() }})
);
dieTop.rotation.x = -Math.PI / 2;
dieTop.position.y = 0.72;
baseGroup.add(dieTop);

// ---------------------------------------------------------------------------
// 2. FLOATING REFRACTIVE 3D GLASS ORB HELPER
// ---------------------------------------------------------------------------
function makeGlassSphere(radius, tintHex) {{
  const g = new THREE.Group();

  // Deep obsidian smoked-glass interior disc so emblems inside have 100% contrast
  const backDisc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.96, 64),
    new THREE.MeshBasicMaterial({{ color: '#040812', transparent: true, opacity: 0.88, depthWrite: false }})
  );
  backDisc.lookAt(camera.position);
  backDisc.renderOrder = 0;
  g.add(backDisc);

  // Thin dark smoked-crystal glass shell (sharp studio rim specular without milky center wash)
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    new THREE.MeshPhysicalMaterial({{
      color: '#0a1424',
      roughness: 0.06,
      metalness: 0.08,
      transparent: true,
      opacity: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.4,
      reflectivity: 0.95,
      depthWrite: false
    }})
  );
  shell.renderOrder = 3;
  g.add(shell);

  // Crisp glowing colored neon Fresnel rim around the dark glass orb
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.0, 0.042, 18, 96),
    new THREE.MeshBasicMaterial({{ color: new THREE.Color(tintHex), transparent: true, opacity: 0.92 }})
  );
  ring.lookAt(camera.position);
  ring.renderOrder = 4;
  g.add(ring);
  return g;
}}

// ---------------------------------------------------------------------------
// ORB A (LEFT): LINUX — Clean Sleek Cyber-Tux Emblem inside Crystal Cyan Orb
// ---------------------------------------------------------------------------
function tuxTexture() {{
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);

  // Soft aura
  const aura = g.createRadialGradient(256, 256, 20, 256, 256, 220);
  aura.addColorStop(0, 'rgba(41, 211, 255, 0.30)');
  aura.addColorStop(1, 'rgba(41, 211, 255, 0)');
  g.fillStyle = aura; g.fillRect(0, 0, 512, 512);

  g.save();
  g.translate(256, 258);

  // Outer penguin silhouette (clean modern geometric Tux)
  g.fillStyle = '#0d1828';
  g.strokeStyle = '#68f2ff';
  g.lineWidth = 10;
  g.shadowColor = '#29d3ff';
  g.shadowBlur = 18;

  // Body + Head silhouette
  g.beginPath();
  g.moveTo(0, -148);
  g.bezierCurveTo(64, -148, 84, -95, 76, -48);
  g.bezierCurveTo(106, -8, 128, 54, 108, 108);
  g.bezierCurveTo(86, 138, 42, 146, 0, 146);
  g.bezierCurveTo(-42, 146, -86, 138, -108, 108);
  g.bezierCurveTo(-128, 54, -106, -8, -76, -48);
  g.bezierCurveTo(-84, -95, -64, -148, 0, -148);
  g.closePath();
  g.fill();
  g.stroke();

  // Glowing frosty white belly patch
  g.shadowBlur = 10;
  g.fillStyle = '#dffaff';
  g.beginPath();
  g.ellipse(0, 42, 64, 88, 0, 0, Math.PI * 2);
  g.fill();

  // Minimal cyber eyes
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(-26, -86, 13, 18, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(26, -86, 13, 18, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#061426';
  g.beginPath(); g.arc(-23, -84, 6.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(23, -84, 6.5, 0, Math.PI * 2); g.fill();

  // Glowing amber beak
  g.fillStyle = '#ffb020';
  g.shadowColor = '#ffb020';
  g.shadowBlur = 14;
  g.beginPath();
  g.moveTo(-26, -56);
  g.quadraticCurveTo(0, -68, 26, -56);
  g.quadraticCurveTo(0, -28, -26, -56);
  g.closePath();
  g.fill();

  // Minimal amber feet
  g.beginPath(); g.ellipse(-52, 138, 32, 14, -0.18, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(52, 138, 32, 14, 0.18, 0, Math.PI * 2); g.fill();
  g.restore();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}}

const linuxOrb = makeGlassSphere(1.42, '#7ceeff');
linuxOrb.position.set(-3.35, 2.75, 0.4);
scene.add(linuxOrb);

const tuxPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(2.25, 2.25),
  new THREE.MeshBasicMaterial({{ map: tuxTexture(), transparent: true, depthWrite: false }})
);
tuxPlane.lookAt(camera.position.clone().sub(linuxOrb.position));
tuxPlane.position.z = 0.25;
tuxPlane.renderOrder = 2;
linuxOrb.add(tuxPlane);

// ---------------------------------------------------------------------------
// ORB B (CENTER TOP): AI — Crisp 3D Multi-Node Neural Matrix Inside Glass
// ---------------------------------------------------------------------------
const aiOrb = makeGlassSphere(1.58, '#ffb838');
aiOrb.position.set(0, 4.15, -0.15);
scene.add(aiOrb);

const neuralGroup = new THREE.Group();
neuralGroup.renderOrder = 2;
aiOrb.add(neuralGroup);

// Generate 18 crisp synaptic neurons arranged inside sphere
const pts = [];
for (let i = 0; i < 18; i++) {{
  const phi = Math.acos(1 - 2 * (i + 0.5) / 18);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  const r = (i % 3 === 0) ? 0.52 : 0.96;
  pts.push(new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  ));
}}
const nucleus = new THREE.Mesh(
  new THREE.SphereGeometry(0.18, 24, 24),
  new THREE.MeshBasicMaterial({{ color: new THREE.Color('#ffe082').multiplyScalar(1.25) }})
);
nucleus.renderOrder = 2;
neuralGroup.add(nucleus);

const neuronMat = new THREE.MeshBasicMaterial({{ color: new THREE.Color('#ffb020').multiplyScalar(1.2) }});
const axonMat = new THREE.MeshBasicMaterial({{ color: new THREE.Color('#5ef0ff').multiplyScalar(1.0), transparent: true, opacity: 0.78 }});

for (let i = 0; i < pts.length; i++) {{
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), neuronMat);
  n.position.copy(pts[i]);
  n.renderOrder = 2;
  neuralGroup.add(n);
  if (i % 2 === 0) {{
    const curve = new THREE.LineCurve3(new THREE.Vector3(0,0,0), pts[i]);
    const tMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.016, 6, false), axonMat);
    tMesh.renderOrder = 1;
    neuralGroup.add(tMesh);
  }}
  for (let j = i + 1; j < pts.length; j++) {{
    if (pts[i].distanceTo(pts[j]) < 1.05) {{
      const curve = new THREE.LineCurve3(pts[i], pts[j]);
      const tMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.014, 6, false), axonMat);
      tMesh.renderOrder = 1;
      neuralGroup.add(tMesh);
    }}
  }}
}}

// ---------------------------------------------------------------------------
// ORB C (RIGHT): PROGRAMMING — Crisp Glowing Code < / > & C Lines Inside Glass
// ---------------------------------------------------------------------------
function codeTexture() {{
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);

  // Subtle emerald matrix glow behind code
  const aura = g.createRadialGradient(256, 256, 20, 256, 256, 210);
  aura.addColorStop(0, 'rgba(61, 245, 167, 0.28)');
  aura.addColorStop(1, 'rgba(61, 245, 167, 0)');
  g.fillStyle = aura; g.fillRect(0, 0, 512, 512);

  // Faint multi-line syntax texture behind hero symbol
  g.font = '700 22px "Cascadia Mono", monospace';
  g.fillStyle = 'rgba(130, 245, 210, 0.42)';
  const lines = [
    '#include <linux/init.h>',
    'int main(void) {{',
    '  uint32_t *reg = 0x10;',
    '  return boot_core();',
    '}}'
  ];
  lines.forEach((ln, idx) => g.fillText(ln, 76, 128 + idx * 34));

  // Crisp glowing foreground `< / >` code badge
  g.strokeStyle = '#4bffba';
  g.shadowColor = '#3df5a7';
  g.shadowBlur = 22;
  g.lineWidth = 24;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // `<`
  g.beginPath(); g.moveTo(182, 232); g.lineTo(116, 290); g.lineTo(182, 348); g.stroke();
  // `>`
  g.beginPath(); g.moveTo(330, 232); g.lineTo(396, 290); g.lineTo(330, 348); g.stroke();
  // `/`
  g.strokeStyle = '#ffffff';
  g.beginPath(); g.moveTo(282, 216); g.lineTo(230, 364); g.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}}

const codeOrb = makeGlassSphere(1.42, '#6effc8');
codeOrb.position.set(3.35, 2.75, 0.4);
scene.add(codeOrb);

const codePlane = new THREE.Mesh(
  new THREE.PlaneGeometry(2.25, 2.25),
  new THREE.MeshBasicMaterial({{ map: codeTexture(), transparent: true, depthWrite: false }})
);
codePlane.lookAt(camera.position.clone().sub(codeOrb.position));
codePlane.position.z = 0.25;
codePlane.renderOrder = 2;
codeOrb.add(codePlane);

// ---------------------------------------------------------------------------
// 3. SUBTLE FLOATING ENERGY MOTES (No balloon strings)
// ---------------------------------------------------------------------------
const moteColors = ['#29d3ff', '#ffb020', '#3df5a7', '#9f85ff'];
const motes = [
  [-2.35, 0.75, 0.45, 0.06], [-2.75, 1.25, 0.35, 0.045],
  [-0.15, 1.15, 0.15, 0.06], [0.22, 1.85, -0.05, 0.045],
  [2.35, 0.75, 0.45, 0.06],  [2.75, 1.25, 0.35, 0.045],
  [-1.75, 3.65, 0.1, 0.05],  [1.75, 3.65, 0.1, 0.05],
  [-1.25, 1.95, 0.25, 0.035],[1.25, 1.95, 0.25, 0.035]
];
motes.forEach(([x, y, z, r], i) => {{
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r, 12, 12),
    new THREE.MeshBasicMaterial({{ color: moteColors[i % moteColors.length], transparent: true, opacity: 0.82 }})
  );
  m.position.set(x, y, z);
  scene.add(m);
}});

// Minimal bloom so dark crystal Tux & Code edges stay needle-sharp
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.14, 0.30, 0.88));
composer.addPass(new OutputPass());

function warm() {{
  composer.render();
  if (++warm.n < 4) requestAnimationFrame(warm);
  else window.__done = true;
}}
warm.n = 0;
requestAnimationFrame(warm);
</script></body></html>"""


def build_preview(hero_path: Path, out_path: Path):
    canvas = Image.new("RGB", (920, 560), "#07090e")
    draw = ImageDraw.Draw(canvas)

    def circle_crop(img: Image.Image, size: int) -> Image.Image:
        im = img.resize((size, size), Image.LANCZOS).convert("RGBA")
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
        out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        out.paste(im, (0, 0), mask)
        return out

    src = Image.open(hero_path)
    draw.text((40, 24), "3D Semicon + Floating Glass Ecosystem (Linux · AI · Code)", fill="#F4F2EA", font_size=24)

    big = circle_crop(src, 360)
    draw.ellipse((64, 86, 436, 458), outline="#29D3FF", width=3)
    canvas.paste(big, (70, 92), big)

    small = circle_crop(src, 64)
    canvas.paste(small, (520, 230), small)
    draw.text((602, 248), "@thelinuxdev", fill="#F4F2EA", font_size=26)
    draw.text((520, 326), "4 pillars unified:", fill="#FFB020", font_size=20)
    draw.text((520, 358), "- Base: Semicon wafer & die", fill="#C6CCD8", font_size=18)
    draw.text((520, 386), "- Left Orb: Linux (Tux)", fill="#C6CCD8", font_size=18)
    draw.text((520, 414), "- Center Orb: 3D AI Neural Net", fill="#C6CCD8", font_size=18)
    draw.text((520, 442), "- Right Orb: Code / < />", fill="#C6CCD8", font_size=18)

    canvas.save(out_path, type="PNG")


def main():
    out = OUT_DIR / "Logo-3D-Glass-Ecosystem.png"
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chromium", args=GL_ARGS)
        page = b.new_page(viewport={"width": 1080, "height": 1080}, device_scale_factor=1)

        def serve(route):
            url = route.request.url
            if "/nm/" in url:
                f = NM / url.split("/nm/", 1)[1].split("?")[0]
                if f.is_file():
                    return route.fulfill(body=f.read_bytes(), content_type=TYPES.get(f.suffix, "application/octet-stream"))
                return route.fulfill(status=404, body="")
            return route.fulfill(body=HTML, content_type="text/html")

        page.route("http://logo3d.local/**", serve)
        page.goto("http://logo3d.local/index.html")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_function("window.__done", timeout=30000)
        page.screenshot(path=str(out), type="png")
        b.close()
        print("Rendered:", out)

    prev = OUT_DIR / "Brand-3D-Ecosystem-Preview.png"
    build_preview(out, prev)
    print("Preview:", prev)


if __name__ == "__main__":
    main()
