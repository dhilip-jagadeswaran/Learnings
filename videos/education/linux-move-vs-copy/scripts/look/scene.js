// Look test only: three stills of the "Files" world (the disk is a warehouse). renderAt(0|1|2) picks the still.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
await document.fonts.load('800 100px Sora', 'ABC');
const GOLD = '#ffb52e', BLUE = '#3f8cff', GREEN = '#2fd98b';
const R = new THREE.WebGLRenderer({ canvas: document.querySelector('#gl'), antialias: true, preserveDrawingBuffer: true });
R.setSize(1080, 1920, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping;
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, metalness: .1, ...o });
const glow = (c, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const mesh = (p, g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; p.add(o); return o; };
const box = (w, h, d, r = .04) => new RoundedBoxGeometry(w, h, d, 3, r);
const rnd = (i) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
function sign(p, w, h, draw, x, y, z) {
  const c = document.createElement('canvas'); c.width = w * 260; c.height = h * 260; const g = c.getContext('2d'); g.textBaseline = 'middle'; draw(g, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(x, y, z); p.add(m); return m;
}
const rr = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); };
const say = (g, s, x, y, px, f = '#fff', a = 'left') => { g.font = `800 ${px}px Sora`; g.fillStyle = f; g.textAlign = a; g.fillText(s, x, y); };
function stage(bg, near, far) { const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.fog = new THREE.Fog(bg, near, far); s.environment = env; s.environmentIntensity = .3; return s; }
function sun(s, c, k, x, y, z, r = 14) { const l = new THREE.DirectionalLight(c, k); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: 80 }); l.shadow.bias = -.0004; l.shadow.normalBias = .03; s.add(l); }

// 1. the moment everyone knows: laptop on a desk in the evening
function desk() {
  const s = stage('#1b1a38', 14, 40); sun(s, '#ffb27a', 2.6, -6, 7, 5);
  mesh(s, box(16, .3, 8), mat('#6b4028', { roughness: .45 }), 0, -.15, 0);
  mesh(s, new THREE.PlaneGeometry(50, 30), mat('#2b2a55'), 0, 8, -7);
  mesh(s, box(5.6, 5.2, .1), glow('#ff8a4d', .75), 1.6, 6.4, -6.9); for (const x of [-1.2, 1.6, 4.4]) mesh(s, box(.12, 5.4, .2), mat('#1a1833'), x, 6.4, -6.8); mesh(s, box(5.8, .12, .2), mat('#1a1833'), 1.6, 6.4, -6.8);
  for (let i = 0; i < 9; i++) { const h = .8 + rnd(i) * 2; mesh(s, box(.56, h, .1), mat('#35254f'), -.8 + i * .6, 3.85 + h / 2, -6.82); }
  const L = new THREE.Group(); s.add(L); L.rotation.y = .06;
  mesh(L, box(4.5, .14, 3, .06), mat('#aab0bd', { metalness: .8, roughness: .3 }), 0, .1, .7);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) mesh(L, box(.27, .05, .25, .02), mat('#20242e'), -1.9 + c * .316, .19, -.3 + r * .3);
  mesh(L, box(1.4, .02, .75, .01), mat('#8f95a3', { metalness: .7 }), 0, .18, 1.62);
  const lid = new THREE.Group(); lid.position.set(0, .15, -.8); lid.rotation.x = -.2; L.add(lid);
  mesh(lid, box(4.5, 3.1, .1, .05), mat('#20242e', { metalness: .6 }), 0, 1.55, 0);
  sign(lid, 4.3, 2.9, (g, W, H) => {
    rr(g, 0, 0, W, H, 18, '#eef2fb');
    const row = (y, t, k, c, r) => { say(g, t, 70, y, 84, '#141a2e'); say(g, r, W - 70, y, 66, c, 'right'); rr(g, 70, y + 70, W - 140, 60, 30, '#cfd7ea'); rr(g, 70, y + 70, Math.max(60, (W - 140) * k), 60, 30, c); };
    say(g, 'holiday-videos   50 GB', 70, 95, 50, '#5b6582'); row(235, 'Move', 1, '#17a566', 'Done'); row(510, 'Copy', .04, '#e0532b', '10 min left');
  }, 0, 1.55, .06);
  const p = new THREE.PointLight('#cfe0ff', 9, 9); p.position.set(0, 2, 2); s.add(p);
  mesh(s, new THREE.CylinderGeometry(.42, .36, .9, 40), mat('#d8543f', { roughness: .3 }), 2.75, .45, 1.7); mesh(s, new THREE.TorusGeometry(.26, .07, 12, 32), mat('#d8543f', { roughness: .3 }), 3.2, .47, 1.7); mesh(s, new THREE.CylinderGeometry(.37, .37, .02, 40), mat('#2a140c'), 2.75, .9, 1.7);
  const c = new THREE.PerspectiveCamera(36, 1080 / 1920, .1, 100); c.position.set(1.3, 3.7, 14.6); c.lookAt(.25, 2.15, 0); return [s, c, 'Move 50 GB: <b>one second.</b><br>Copy it: <b>minutes.</b>'];
}
// the disk: a warehouse. gold = your data, blue = the index desk
function warehouse(s) {
  mesh(s, new THREE.PlaneGeometry(60, 90), mat('#59637c', { roughness: .32, metalness: .25 }), 0, 0, -25).rotation.x = -Math.PI / 2;
  for (const x of [-1.95, 1.95]) mesh(s, box(.09, .02, 70, .01), glow(GOLD, .8), x, .02, -22);
  const cr = box(1.12, .86, 1.12, .05), kinds = ['#b9834d', '#a87442', '#c7925a'].map((c) => mat(c, { roughness: .8 })), tape = mat('#e9d3a4'), post = mat('#2f57a8', { metalness: .5, roughness: .4 }), beam = mat('#e2762c', { metalness: .4, roughness: .4 });
  const mine = [];
  for (const side of [-1, 1]) for (let b = 0; b < 12; b++) {
    const z = 1 - b * 3.1, x = side * 3.5;
    for (const dz of [-1.5, 1.5]) for (const dx of [-.62, .62]) mesh(s, box(.12, 8, .12, .02), post, x + dx, 4, z + dz);
    for (let l = 0; l < 6; l++) {
      for (const dx of [-.62, .62]) mesh(s, box(.1, .14, 3, .02), beam, x + dx, .35 + l * 1.3, z);
      for (let k = 0; k < 2; k++) { const i = b * 40 + l * 4 + k + (side > 0 ? 999 : 0); if (rnd(i) < .12) continue;
        const y = .86 + l * 1.3, zz = z - .7 + k * 1.4, gold = side < 0 && l < 3 && b > 0 && b < 4;
        const c = mesh(s, cr, gold ? mat(GOLD, { emissive: GOLD, emissiveIntensity: .55 }) : kinds[i % 3], x, y, zz); if (gold) mine.push(c); else mesh(s, box(1.14, .1, .2, .01), tape, x, y + .1, zz); }
    }
  }
  for (let i = 0; i < 9; i++) { mesh(s, box(2.6, .08, .35, .03), glow('#fff1d6', 2.4), 0, 9.2, 1 - i * 4.4); const l = new THREE.PointLight('#ffdcae', 34, 15); l.position.set(0, 8.4, 1 - i * 4.4); s.add(l); }
  return mine;
}
function robot(s, x, z, r) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; s.add(g);
  mesh(g, box(1.1, .5, 1.4, .12), mat('#f2f4f8', { roughness: .3 }), 0, .42, 0); for (const a of [-.5, .5]) for (const b of [-.45, .45]) mesh(g, new THREE.CylinderGeometry(.2, .2, .16, 24), mat('#15181f'), a, .2, b).rotation.z = Math.PI / 2;
  mesh(g, box(.14, 1.5, .14), mat('#2a3040'), 0, 1.3, -.45); mesh(g, box(.8, .5, .45, .16), mat('#f2f4f8', { roughness: .3 }), 0, 2.1, -.4); mesh(g, box(.62, .28, .05, .1), mat('#0a0d16'), 0, 2.1, -.16); for (const a of [-.14, .14]) mesh(g, new THREE.SphereGeometry(.055, 16, 16), glow('#62d2ff', 2.4), a, 2.1, -.12);
  return g; }
const card = (p, name, to, x, y, z, k = 1) => { const m = sign(p, 2.1 * k, .92 * k, (g, W, H) => { rr(g, 0, 0, W, H, 34, '#fff8e8'); rr(g, 0, 0, W, H * .4, 34, GOLD); say(g, name, W / 2, H * .22, H * .22, '#1c1508', 'center'); say(g, to, W / 2, H * .7, H * .24, '#1c1508', 'center'); }, x, y, z); return m; };
function aisle() {
  const s = stage('#141d36', 12, 48); sun(s, '#ffe3bd', 1.1, 5, 14, 9, 20); warehouse(s);
  const r = robot(s, .5, -4.6, -.35); mesh(r, box(.9, .7, .9, .05), mat(GOLD, { emissive: GOLD, emissiveIntensity: .7 }), 0, 1.03, .22);
  const c = new THREE.PerspectiveCamera(58, 1080 / 1920, .1, 100); c.position.set(.9, 2.3, 4.4); c.lookAt(-.35, 3.0, -8); return [s, c, 'Your disk is a warehouse.<br><b>Gold</b> is your video.'];
}
function index() {
  const s = stage('#141d36', 10, 46); sun(s, '#ffe3bd', 1.2, 4, 12, 9, 20); warehouse(s);
  mesh(s, box(3.3, 1.1, 1, .08), mat('#24428a', { roughness: .4 }), 0, .55, .4); mesh(s, box(3.5, .12, 1.2, .05), mat('#e8ecf6', { roughness: .3 }), 0, 1.15, .4);
  for (const [x, n] of [[-.92, 'Downloads'], [.92, 'Videos']]) { mesh(s, box(1.62, 1.75, .1, .05), mat('#20376f'), x, 2.45, .1); sign(s, 1.5, 1.62, (g, W, H) => { rr(g, 0, 0, W, H, 26, '#0e1a3c'); say(g, n, W / 2, 62, 58, '#9fc2ff', 'center'); for (let i = 0; i < 2; i++) { g.strokeStyle = '#3f5fa8'; g.lineWidth = 5; g.setLineDash([16, 12]); g.beginPath(); g.roundRect(26, 125 + i * 142, W - 52, 112, 18); g.stroke(); } }, x, 2.45, .17); }
  const a = card(s, 'holiday.mp4', 'Shelf 42', .32, 2.66, .55, .62); a.rotation.z = -.09;
  for (let i = 0; i < 7; i++) { const m = mesh(s, new THREE.SphereGeometry(.035 - i * .003, 12, 12), glow(GOLD, 1.8), -.42 - i * .1, 2.58 - i * .02, .5); m.castShadow = false; }
  robot(s, 0, -2.4, 0); for (const [i, x] of [-.95, 0, .95].entries()) mesh(s, box(.8, .62, .7, .05), mat(GOLD, { emissive: GOLD, emissiveIntensity: .55 }), x, .34, 1.35);
  const c = new THREE.PerspectiveCamera(44, 1080 / 1920, .1, 100); c.position.set(.3, 2.9, 9.3); c.lookAt(0, 1.95, 0); return [s, c, 'Move: only the <b>label</b> moves.<br>The boxes stay.'];
}
const shots = [desk, aisle, index].map((f) => f());
window.renderAt = (i) => { const [s, c, t] = shots[i]; const C = new EffectComposer(R, new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 })); C.addPass(new RenderPass(s, c)); C.addPass(new UnrealBloomPass(new THREE.Vector2(1080, 1920), .22, .5, 1)); C.addPass(new OutputPass()); C.render(); C.dispose(); document.querySelector('#cap').innerHTML = t; };
window.renderAt(0); window.ready = true;
