import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TL = await (await fetch('/timeline.json')).json();
await document.fonts.load('800 100px Bric', 'ABC');
const $ = (s) => document.querySelector(s);
const C = { yellow: '#FFC72C', blue: '#2563FF', cream: '#F6F0E4', mint: '#A9E8CB', red: '#FF4F3D', ink: '#15171C', white: '#FFFFFF', orange: '#FF8A1F' };
const line = (id) => TL.lines.find((l) => l.id === id);
const at = (id, i) => line(id).words[i].t;

// ---------- timing helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, d) => clamp((t - a) / d);
const lerp = (a, b, k) => a + (b - a) * k;
const out = (x) => 1 - (1 - x) ** 3;
const inn = (x) => x ** 3;
const io = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2);
const wob = (t, a, amp, f = 5, decay = 6) => (t < a ? 0 : amp * Math.sin((t - a) * f * 6.283) * Math.exp(-(t - a) * decay));
const arc = (k, h) => 4 * h * k * (1 - k);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 100);
const key = new THREE.DirectionalLight('#fff', 2.3);
key.position.set(-5, 11, 9);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 10, bottom: -8, near: 1, far: 34 });
key.shadow.radius = 7; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
scene.add(key);
const rim = new THREE.DirectionalLight('#fff', 0.8); rim.position.set(6, 5, -6); scene.add(rim);
const FLOOR = -2.6;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true; floor.material.depthWrite = false; scene.add(floor);

// ---------- building blocks ----------
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, ...o });
const metal = mat('#D5D9E0', { metalness: 0.95, roughness: 0.25 });
const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (w, h, d, r = 0.12) => new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const group = (parent) => { const g = new THREE.Group(); parent.add(g); return g; };
const F = (px) => `800 ${px}px Bric`;

function panel(w, h, px, draw, opts = {}) { // flat drawn surface; draw(ctx, W, H, arg) reruns when arg changes
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, ...opts }));
  let last;
  m.redraw = (arg) => { const k = JSON.stringify(arg) ?? ''; if (k === last) return; last = k; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.save(); draw(c, cv.width, cv.height, arg); c.restore(); tex.needsUpdate = true; };
  return m;
}
const label = (text, h, color, w = 4) => {
  const p = panel(w, h, 180, (c, W, H, a) => { c.font = F(H * 0.78); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '-3px'; c.fillText(a, W / 2, H * 0.53); });
  p.redraw(text); return p;
};
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };

function penguin(parent) { // feet at y = 0, about 2.5 tall
  const root = group(parent), sq = group(root), ink = mat('#1B1E26', { roughness: 0.35 }), white = mat('#FFFFFF'), org = mat(C.orange);
  const prof = [[0, .1], [.55, .1], [.86, .32], [.98, .75], [.93, 1.2], [.78, 1.6], [.72, 1.85], [.68, 2.12], [.5, 2.4], [.25, 2.54], [0, 2.57]].map((p) => new THREE.Vector2(...p));
  add(sq, new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60).map((p) => (p.x = Math.max(0, p.x), p)), 64), ink).scale.z = 0.88;
  const belly = add(sq, new THREE.SphereGeometry(1, 48, 32), white, 0, .83, .29); belly.scale.set(.76, .74, .66);
  const head = group(sq); head.position.y = 1.98;
  const eyes = [-1, 1].map((s) => {
    const patch = add(head, new THREE.SphereGeometry(.3, 32, 24), white, s * .235, .08, .4); patch.scale.set(.95, 1.12, .62);
    const e = group(head); e.position.set(s * .2, .1, .585);
    add(e, new THREE.SphereGeometry(.125, 24, 16), mat('#0B0C10', { roughness: .15 })).scale.set(1, 1.2, .5);
    add(e, new THREE.SphereGeometry(.04, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), .035, .06, .065);
    return e;
  });
  const beak = add(head, new THREE.ConeGeometry(.17, .42, 32), org, 0, -.12, .74); beak.rotation.x = Math.PI / 2; beak.scale.set(1.25, 1, .75);
  const scarf = add(sq, new THREE.TorusGeometry(.7, .13, 20, 60), mat(C.red, { roughness: .8, clearcoat: 0 }), 0, 1.6, .03); scarf.rotation.x = Math.PI / 2; scarf.scale.y = .93;
  const tail = add(sq, box(.3, .75, .14, .07), scarf.material, .42, 1.28, .68); tail.rotation.set(-.2, .3, .2);
  const flip = [-1, 1].map((s) => { const p = group(sq); p.position.set(s * .8, 1.52, 0); const f = add(p, new THREE.SphereGeometry(.5, 32, 20), ink, s * .06, -.5, 0); f.scale.set(.26, 1.12, .56); return p; });
  const feet = [-1, 1].map((s) => { const f = add(root, new THREE.SphereGeometry(.3, 24, 16), org, s * .4, .1, .4); f.scale.set(1, .42, 1.35); return f; });
  // pose: s squash (+ = flat), l/r flipper lift in radians, look -1..1
  root.pose = (t, { x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0, s = 0, l = .25, r = .25, look = 0, scale = 1, walk = 0 } = {}) => {
    root.position.set(x, y, z); root.rotation.set(rx, ry, rz + walk * Math.sin(t * 26) * .09); root.scale.setScalar(scale);
    const breathe = Math.sin(t * 5) * .012 + s;
    sq.scale.set(1 + breathe * .6, 1 - breathe, 1 + breathe * .6);
    flip[0].rotation.z = -l; flip[1].rotation.z = r;
    const blink = (t * .43 + .35) % 1 < .045 ? .1 : 1;
    eyes.forEach((e, i) => { e.scale.y = blink; e.position.x = (i ? 1 : -1) * .2 + look * .07; });
    head.rotation.y = look * .35;
    feet.forEach((f, i) => { f.position.y = .1 + walk * Math.max(0, Math.sin(t * 26 + i * Math.PI)) * .22; });
  };
  root.pose(0); return root;
}

function windowsBuddy(parent) { // four-pane block with a face, bottom at y = 0
  const g = group(parent), b = mat(C.blue), pane = mat('#8FC1FF', { roughness: .15 });
  add(g, box(2.1, 2.1, 1.3, .3), b, 0, 1.15, 0);
  for (const x of [-.45, .45]) for (const y of [.7, 1.6]) add(g, box(.76, .76, .12, .1), pane, x, y, .64);
  const eyes = [-1, 1].map((s) => { const e = add(g, new THREE.SphereGeometry(.15, 24, 16), mat('#0B0C10', { roughness: .15 }), s * .42, 1.62, .72); add(e, new THREE.SphereGeometry(.045, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), .05, .06, .12); return e; });
  const smile = add(g, new THREE.TorusGeometry(.26, .055, 12, 32, Math.PI), mat('#0B0C10'), 0, 1.1, .74); smile.rotation.z = Math.PI;
  for (const s of [-1, 1]) add(g, box(.5, .3, .8, .14), mat('#123FB8'), s * .5, .13, .15);
  const arm = group(g); arm.position.set(1.0, 1.1, .2); add(arm, new THREE.CapsuleGeometry(.14, .75, 8, 20), b, 0, .34, 0);
  g.pose = (t, { arm: a = 2.4, s = 0 } = {}) => { arm.rotation.z = -a; const k = s + Math.sin(t * 5 + 1) * .01; g.scale.set(1 + k * .5, 1 - k, 1); eyes.forEach((e) => { e.scale.y = (t * .37 + .6) % 1 < .045 ? .1 : 1; }); };
  return g;
}

function usbStick(parent) {
  const g = group(parent), body = group(g), plug = group(g);
  add(body, box(1.7, 2.7, .72, .26), mat('#2B2F3A'), 0, 1.35, 0);
  add(body, box(1.2, .16, .74, .05), mat(C.red), 0, .55, 0);
  const l = label('USB', .8, '#fff', 1.6); l.position.set(0, 1.45, .372); body.add(l);
  add(plug, box(1.16, 1.05, .46, .05), metal, 0, 3.15, 0);
  for (const s of [-1, 1]) add(plug, box(.24, .24, .03, .02), mat('#23262E'), s * .27, 3.3, .23);
  return { g, body, plug };
}

function laptop(parent, draw) { // bottom at y = 0
  const g = group(parent), shell = mat('#C9CED8', { metalness: .55, roughness: .35 });
  add(g, box(5.3, .22, 3.3, .1), shell, 0, .11, 0);
  const keys = panel(4.7, 1.7, 100, (c, W, H) => { rr(c, 0, 0, W, H, 18, '#2A2E38'); for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) rr(c, 12 + k * 32, 10 + r * 31, 27, 26, 5, '#454B59'); });
  keys.redraw(); keys.rotation.x = -Math.PI / 2; keys.position.set(0, .226, -.45); g.add(keys);
  const lid = group(g); lid.position.set(0, .2, -1.6); lid.rotation.x = -.2;
  add(lid, box(5.3, 3.5, .16, .08), mat('#1D2028'), 0, 1.75, 0);
  const s = panel(5, 3.2, 230, draw); s.position.set(0, 1.77, .085); lid.add(s);
  g.screen = s; return g;
}
const mini = (c, x, y, k) => { // small drawn penguin for screens
  c.save(); c.translate(x, y); c.scale(k, k);
  const el = (X, Y, a, b, f) => { c.beginPath(); c.ellipse(X, Y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); };
  el(0, 0, 60, 78, '#1B1E26'); el(0, 22, 44, 52, '#fff'); el(-18, -34, 17, 20, '#fff'); el(18, -34, 17, 20, '#fff'); el(-14, -32, 7, 9, '#000'); el(14, -32, 7, 9, '#000');
  el(0, -16, 14, 9, C.orange); el(-26, 76, 22, 9, C.orange); el(26, 76, 22, 9, C.orange); c.restore();
};
const panes = (c, x, y, s, f) => { for (const i of [0, 1]) for (const j of [0, 1]) rr(c, x + i * s * .53, y + j * s * .53, s * .47, s * .47, s * .05, f); };

function burst(parent, n, colors) {
  const g = group(parent), geo = box(.2, .3, .05, .02);
  const bits = Array.from({ length: n }, (_, i) => add(g, geo, mat(colors[i % colors.length])));
  g.fire = (t, t0, x, y, z, power = 1) => { const d = t - t0; g.visible = d > 0 && d < 1.6; if (!g.visible) return; bits.forEach((b, i) => { const a = rnd(i) * 6.283, v = (2 + rnd(i + 50) * 4) * power, up = (6 + rnd(i + 99) * 6) * power; b.position.set(x + Math.cos(a) * v * d, y + up * d - 11 * d * d, z + Math.sin(a) * v * d * .7 + d); b.rotation.set(d * 9 * rnd(i + 7), d * 11 * rnd(i + 3), i); b.scale.setScalar(clamp(1.6 - d)); }); };
  return g;
}

// ---------- scenes ----------
const SC = [];
const define = (id, bg, dir, build) => { const g = group(scene); const start = id === 'hook' ? 0 : line(id).start - .06; SC.push({ id, bg, dir, g, start, tick: build(g, start) }); };

let quake = 0;
define('hook', C.yellow, 0, (g) => { // a heavy LINUX block crushes the stick on the first word, "Stop"
  const usb = usbStick(g), blk = group(g), p = penguin(g), ask = 0, hit = at('hook', 0) + .1, cheer = at('hook', 6), H = 2.3, FLAT = .34, TOP = 4.7;
  add(blk, box(4.9, H, 2.8, .2), mat('#1B1E26', { metalness: .35, roughness: .5 }), 0, H / 2, 0);
  add(blk, box(5.1, .22, 3, .08), metal, 0, .13, 0);
  const l = label('LINUX', 1.7, '#fff', 4.8); l.position.set(0, H / 2 + .1, 1.412); blk.add(l);
  const crack = panel(9, 5, 120, (c, W, Hh) => { c.strokeStyle = '#6B4E00'; c.lineCap = 'round'; for (let i = 0; i < 13; i++) { let a = i / 13 * 6.283 + rnd(i) * .3, x = W / 2, y = Hh / 2; for (let k = 0; k < 7; k++) { const n = 34 + rnd(i * 9 + k) * 46; c.lineWidth = 11 - k * 1.5; c.beginPath(); c.moveTo(x, y); a += (rnd(i * 5 + k * 3) - .5) * .9; x += Math.cos(a) * n * 1.3; y += Math.sin(a) * n * .8; c.lineTo(x, y); c.stroke(); } } });
  crack.redraw(); crack.rotation.x = -Math.PI / 2; crack.position.set(0, FLOOR + .01, .8); g.add(crack);
  const dust = Array.from({ length: 16 }, () => add(g, new THREE.SphereGeometry(.42, 20, 14), new THREE.MeshBasicMaterial({ color: '#FFF3CF', transparent: true }))); dust.forEach((o) => { o.castShadow = false; });
  const bits = burst(g, 9, ['#2B2F3A', '#C9CED8', C.red]);
  return (t) => {
    const d = Math.max(0, t - hit), fall = inn(seg(t, hit - .3, .3)), crush = seg(t, hit - .03, .06);
    const low = t < hit - .03 ? lerp(12, TOP, seg(t, hit - .3, .27) ** 2) : lerp(TOP, FLAT, crush), y = FLOOR + low + (d ? .16 * Math.abs(Math.sin(d * 17)) * Math.exp(-d * 9) : 0);
    blk.position.set(0, y, 0); blk.rotation.z = d ? .035 * Math.exp(-d * 5) * Math.sin(d * 24) : 0;
    const k = Math.min(1, low / TOP); usb.g.position.set(0, FLOOR + (d ? 0 : arc(seg(t, ask - .05, .34), .45)), .1); usb.g.scale.set(1.27 * (1 + (1 - k) * .75), 1.27 * k, 1.27 * (1 + (1 - k) * 1.1)); usb.g.rotation.y = d ? 0 : Math.sin(t * 3) * .35; usb.g.rotation.z = d ? 0 : Math.sin(t * 60) * .012 * fall;
    crack.visible = d > 0; crack.scale.setScalar(lerp(.5, 1, out(seg(t, hit, .12))));
    dust.forEach((o, i) => { const a = i / 16 * 6.283, q = out(clamp(d / .8)), e = 2.3 + q * (1.6 + rnd(i) * 1.4); o.visible = d > 0 && d < .8; o.position.set(Math.cos(a) * e, FLOOR + .25 + q * (.3 + rnd(i + 20) * .7), Math.sin(a) * e * .8 + .6); o.scale.setScalar(.5 + q * (.7 + rnd(i + 40))); o.material.opacity = .6 * (1 - q); });
    bits.fire(t, hit, 0, FLOOR + .3, 1.3, .62);
    const up = io(seg(t, cheer - .12, .3)); p.pose(t, { x: 0, y: y + H + (d ? arc(seg(t, hit + .02, .34), .5) + arc(seg(t, cheer - .05, .36), .18) : .3), z: .2, scale: .8, s: d ? wob(t, hit + .36, .2, 4, 7) : -.12, l: d ? lerp(.35, 2.4, up) : 2.4, r: d ? lerp(.35, 2.4, up) : 2.4 });
    blk.visible = p.visible = t > hit - .3; // no stray shadow before the drop
    quake = d ? .42 * Math.exp(-d * 9) * Math.cos(d * 46) : 0;
  };
});


// real screenshot and official video of the app (MIT, github.com/Arjun-Ingole/hop), name covered
const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
const pad = (n) => String(n).padStart(3, '0');
const SHOT = await load('/clips/shot.png');
const FILM = { a: await Promise.all(Array.from({ length: 153 }, (_, i) => load(`/clips/a${pad(i + 1)}.jpg`))) };
const mixRect = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k) * 4) / 4);
function screen(parent, w, h) { // white framed screen; show(image name, crop) and an optional cursor
  const g = group(parent); add(g, box(w + .18, h + .18, .2, .2), mat('#fff'));
  const p = panel(w, h, 220, (c, W, H, { src, n, r, cur, gb, a, k: share }) => {
    c.beginPath(); c.roundRect(0, 0, W, H, 30); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    if (src === 'undo') { // share = Linux part of the disk
      const L = 70, R = W - 70, x = lerp(R, L, share), y = 130, h = H - 260; c.textBaseline = 'middle'; c.letterSpacing = '-4px';
      rr(c, L, y, R - L, h, 34, '#D3D6DC'); c.save(); c.beginPath(); c.roundRect(L, y, R - L, h, 34); c.clip(); c.fillStyle = C.orange; c.fillRect(x, y, R - x, h); c.fillStyle = '#fff'; if (share > 0) c.fillRect(x - 8, y, 8, h); c.font = F(110); c.fillText('Linux', x + 65, H * .51); c.restore();
      c.fillStyle = C.ink; c.font = F(110); c.fillText('Windows', L + 50, H * .51); return;
    }
    const im = src === 'shot' ? SHOT : FILM[src][n], k = W / r[2]; c.imageSmoothingQuality = 'high'; c.setTransform(k, 0, 0, k, -r[0] * k, -r[1] * k); c.drawImage(im, 0, 0);
    if (src === 'a') c.drawImage(im, 880, 385, 8, 160, 892, 385, 150, 160); // cover the app's mascot with the clean strip beside it
    if (src === 'shot') { c.fillStyle = '#fff'; c.fillRect(185, 100, 110, 50); } // app name stays hidden
    if (gb) { // bar drawn over the real screenshot: 3.2 px per GB, ends on its own 120 GB
      const dx = (120 - gb) * 3.2, x = 1344 + dx; c.fillStyle = '#EBEBF0'; c.fillRect(1200, 720, 420, 168);
      c.fillStyle = '#E2542A'; c.beginPath(); c.roundRect(x, 720, 1728 - x, 168, [0, 24, 24, 0]); c.fill(); c.fillStyle = '#F4B49C'; c.fillRect(1297 + dx, 720, 47, 168); rr(c, 1313 + dx, 766, 15, 76, 8, '#fff');
      c.fillStyle = '#fff'; c.letterSpacing = '0px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '600 38px Inter'; c.fillText('Ubuntu', 1376 + dx, 806); c.font = '500 34px Inter'; c.fillText(`${Math.round(gb)} GB`, 1376 + dx, 853);
    }
    if (cur) { const q = cur[2]; c.translate(cur[0], cur[1]); c.scale(q, q); c.beginPath(); [[0, 0], [0, 62], [15, 48], [26, 74], [38, 69], [27, 44], [47, 44]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = '#111'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fill(); }
  });
  p.position.z = .105; g.add(p); g.show = (o) => p.redraw(o); g.position.y = -.25; return g;
}
define('app', C.blue, 1, (g, t0) => { // the whole real app window stays up for the full sentence; the mystery box pops in below it
  const w = screen(g, 6, 3.82), p = penguin(g), bx = group(g), S = 1.35, smart = at('app', 6), want = at('app', 8), say = at('app', 9);
  add(bx, box(S, S, S * .8, .14), mat(C.yellow)); const q = label('?', 1, C.ink, 1.2); q.position.set(0, .06, S * .4 + .02); bx.add(q);
  return (t) => {
    const k = io(seg(t, t0 + .5, 3)), a = back(seg(t, smart - .15, .4)), up = back(seg(t, smart + .1, .4)), hop = arc(seg(t, want - .04, .36), .3), cheer = io(seg(t, say - .1, .3));
    w.show({ src: 'shot', n: 0, r: mixRect([80, 80, 1760, 1120], [150, 150, 1620, 1031], k) });
    w.scale.setScalar(lerp(.86, 1, out(seg(t, t0, .3)))); w.position.set(0, .55, 0); w.rotation.set(0, Math.sin((t - t0) * 1.6) * .1, 0);
    bx.visible = a > 0; bx.scale.setScalar(Math.max(.001, a)); bx.position.set(.75, FLOOR + S / 2 + hop, 1.2); bx.rotation.set(0, Math.sin((t - smart) * 1.8) * .3, wob(t, want, .08, 4, 4));
    p.visible = up > 0; p.pose(t, { x: -.85, y: FLOOR, z: 1.2, scale: Math.max(.001, .56 * up), look: .6, l: lerp(.3, 2.4, cheer), r: lerp(.3, 2.4, cheer) });
  };
});
define('why', C.yellow, 1, (g, t0) => { // a slow laptop gets fast, then its switches turn on
  const slowAt = at('why', 0) + .1, fast = at('why', 6), ctl = at('why', 8), p = penguin(g);
  const old = laptop(g, (c, W, H, k) => { // k = loading bar 0..1, then 2..5 = switches on
    if (k >= 2) {
      c.fillStyle = '#E9FBF1'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) { const on = i < k - 2, y = H * (.14 + i * .27), h = H * .18; rr(c, W * .12, y + h * .3, W * .42, h * .4, h * .2, '#B9D9C8'); rr(c, W * .66, y, h * 2, h, h / 2, on ? '#12A66A' : '#C9C4B8'); rr(c, W * .66 + (on ? h * 1.1 : h * .1), y + h * .1, h * .8, h * .8, h * .4, '#fff'); }
      return;
    }
    const done = k >= 1; c.fillStyle = done ? '#E9FBF1' : '#E9E6DF'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '-4px';
    c.fillStyle = C.ink; c.font = F(150); c.fillText(done ? 'Fast!' : 'Loading', W / 2, H * .38);
    rr(c, W * .12, H * .64, W * .76, 70, 35, '#C9C4B8'); rr(c, W * .12, H * .64, Math.max(70, W * .76 * k), 70, 35, done ? '#12A66A' : '#8A8375');
  });
  return (t) => {
    const a = out(seg(t, slowAt - .06, .3)); old.visible = a > 0;
    p.pose(t, { x: lerp(0, 1.75, a), y: FLOOR, z: -.9, scale: 1.05, look: a > 0 ? -.35 : 0, l: .3, r: lerp(.3, 2.2, out(seg(t, fast, .25))) });
    old.position.set(-.75, FLOOR + .5, .3); old.rotation.set(.04, .16, 0); old.scale.setScalar(Math.max(.001, .8 * a));
    old.screen.redraw(t > ctl - .12 ? 2 + clamp(Math.floor((t - ctl) / .12) + 1, 0, 3) : Math.round((.08 + .14 * seg(t, slowAt, fast - slowAt) + .78 * io(seg(t, fast - .12, .22))) * 100) / 100);
  };
});
define('pick', C.blue, 1, (g, t0) => { // logos flip by and stop on Ubuntu
  const w = screen(g, 6, 4.25), cut = [[0, 12, 24], [1, 63, 76], [2, 115, 134], [3, 146, 148]].map(([i, a, b]) => [lerp(at('pick', 0), at('pick', 4), i / 3) - .03, a, b]);
  return (t) => { const [s, a, b] = cut.findLast((c) => t >= c[0]) ?? [t, 12, 12]; w.show({ src: 'a', n: Math.min(b, a + Math.floor((t - s) * 24)), r: [25, 142, 1010, 715] }); };
});
const BAR = [1040, 640, 784, 555];
define('drag', C.blue, 1, (g, t0) => {
  const w = screen(g, 6, 4.25), go = at('drag', 0), end = at('drag', 6) + .3;
  return (t) => { const gb = Math.round(lerp(84, 120, io(seg(t, go + .15, end - go - .35))) * 4) / 4; w.show({ src: 'shot', n: 0, r: BAR, gb, cur: [1306 + (120 - gb) * 3.2, 800, 1.5] }); };
});
define('click', C.blue, 1, (g, t0) => {
  const w = screen(g, 6, 4.25), go = at('click', 5) - .35, hit = at('click', 6) + .05, key = group(g), when = at('click', 3);
  add(key, box(5.6, .95, .2, .2), mat(C.red)); const kl = label('Save BitLocker key too', .7, '#fff', 5.5); kl.position.z = .11; key.add(kl); key.position.set(0, -2.75, .35);
  return (t) => { key.scale.setScalar(Math.max(.001, out(seg(t, when - .05, .25)))); const m = io(seg(t, go, hit - go - .06)), q = 1.5 * (1 - .22 * Math.exp(-Math.abs(t - hit) * 14)); w.show({ src: 'shot', n: 0, gb: 120, r: mixRect(BAR, [1060, 690, 720, 510], io(seg(t, go, 1))), cur: [lerp(1306, 1640, m), lerp(800, 1105, m), q].map((v) => Math.round(v * 100) / 100) }); w.scale.setScalar(1 - .02 * Math.exp(-Math.max(0, t - hit) * 9) * (t > hit)); };
});
define('trick', C.yellow, 1, (g, t0) => { // the installer hops off the USB stick onto the PC's own disk
  const usb = usbStick(g), show = at('trick', 3), app = at('trick', 12), hop = at('trick', 14), land = at('trick', 19), bye = land + .4, D = 1.35, TOP = 2.75;
  const disk = group(g); add(disk, box(3, D, 1.6, .16), mat(C.blue)); const dl = label('Your disk', .72, '#fff', 2.9); dl.position.z = .815; disk.add(dl);
  const card = group(g); add(card, box(2.5, 1.15, .26, .2), mat('#fff'));
  const cp = panel(2.3, .95, 200, (c, W, H) => { mini(c, 78, H * .5, .95); c.fillStyle = C.ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.letterSpacing = '-2px'; c.font = F(68); c.fillText('Linux', 165, H * .32); c.fillText('installer', 165, H * .7); }); cp.redraw(); cp.position.z = .14; card.add(cp);
  return (t) => {
    const m = io(seg(t, app - .1, .45)), h = io(seg(t, hop, land - hop)), gone = inn(seg(t, bye, .3)), ux = lerp(0, -1.55, m), dx = lerp(1.15, 0, io(seg(t, bye, .4)));
    usb.g.visible = gone < 1; usb.g.scale.setScalar(Math.max(.001, .95 * out(seg(t, t0, .35)) * (1 - gone))); usb.g.position.set(ux, FLOOR + 1.05, 0); usb.g.rotation.set(0, .12, 0);
    disk.visible = m > 0; disk.scale.setScalar(Math.max(.001, m)); disk.position.set(dx, FLOOR + D / 2, 0); disk.rotation.y = -.08;
    const a = back(seg(t, show - .06, .35)); card.visible = a > 0; card.scale.setScalar(Math.max(.001, a));
    card.position.set(lerp(ux, dx, h), FLOOR + lerp(TOP, D, h) + .6 + arc(h, .7), .3); card.rotation.z = Math.sin(h * Math.PI) * -.12;
  };
});
define('boot', C.blue, 1, (g, t0) => {
  const inst = at('boot', 6), keep = at('boot', 9);
  const lap = laptop(g, (c, W, H, a) => {
    if (a < 0) { c.fillStyle = '#05070B'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, H / 2, 80, a * -9, a * -9 + 4.2); c.stroke(); return; }
    c.fillStyle = '#FFF6E6'; c.fillRect(0, 0, W, H); mini(c, 215, H * .42, 2.1); c.textBaseline = 'alphabetic'; c.letterSpacing = '-4px'; c.fillStyle = C.ink; c.font = F(128); c.fillText('Install', 420, 290); c.fillText('Linux', 420, 420); c.font = F(76); c.fillStyle = '#5F594E'; c.textAlign = 'right'; c.fillText('Example only', W - 60, 120); c.textAlign = 'left';
    rr(c, 90, 500, W - 180, 170, 40, a > .5 ? C.blue : '#E4D8C0'); c.fillStyle = a > .5 ? '#fff' : C.ink; c.font = F(104); c.fillText('Keep Windows', 270, 622); // the viewer has to choose this
    rr(c, 130, 540, 90, 90, 22, '#fff'); if (a > .5) { c.strokeStyle = C.blue; c.lineWidth = 18; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(152, 586); c.lineTo(170, 606); c.lineTo(202, 564); c.stroke(); }
  });
  return (t) => { lap.position.set(0, FLOOR + .5, 0); lap.rotation.set(.04, .16 - seg(t, t0, 3) * .28, 0); lap.scale.setScalar(1.1); lap.screen.redraw(t < inst ? -Math.round((t - t0) * 30) / 30 - .01 : t < keep ? 0 : 1); };
});

define('both', `linear-gradient(90deg, ${C.blue} 50%, ${C.yellow} 50%)`, -1, (g, t0) => {
  const w = windowsBuddy(g), p = penguin(g), five = at('both', 6);
  const spark = Array.from({ length: 5 }, () => add(g, box(.08, .34, .08, .04), mat(C.orange)));
  const pads = [[-1.65, '#fff', 'Windows', C.ink], [1.65, C.ink, 'Linux', '#fff']].map(([x, col, n, tc]) => { const q = group(g); q.position.set(x, FLOOR + .55, 0); add(q, box(2.9, 1.1, 2.3, .22), mat(col)); const l = label(n, .72, tc, 2.8); l.position.set(0, 0, 1.16); q.add(l); return q; });
  return (t) => {
    const a = out(seg(t, t0 - .1, .4)), lx = at('both', 3), b = seg(t, lx - .35, .35), d = t - five;
    // high five: arms wind up, meet at x = 0 on the word "both", recoil once and stay together
    const gap = d < 0 ? 1 - inn(seg(t, five - .16, .16)) : .3 * Math.abs(Math.sin(d * 13)) * Math.exp(-d * 9), up = out(seg(t, lx - .1, .3));
    pads[1].scale.setScalar(Math.max(.001, out(seg(t, lx - .55, .4)))); pads[0].scale.setScalar(Math.max(.001, a));
    const lean = d < 0 ? 0 : .07 * Math.exp(-d * 6);
    w.position.set(-1.43, FLOOR + 1.1, 0); w.scale.setScalar(Math.max(.001, a)); w.pose(t, { arm: lerp(2.6, .72 - gap * .35, up), s: lean }); w.scale.multiplyScalar(Math.max(.001, a));
    p.pose(t, { x: 1.77, y: FLOOR + 1.1, z: .2, scale: Math.max(.001, .98 * out(b)), s: lean, l: lerp(.3, 1.73 + gap * .75, up), r: .3 });
    spark.forEach((o, i) => { const q = seg(t, five, .3), n = (i - 2) * .5; o.visible = q > 0 && q < 1; o.position.set(Math.sin(n) * (.35 + q * .6), FLOOR + 2.85 + Math.cos(n) * (.35 + q * .6), .5); o.rotation.z = -n; o.scale.set(1, 1 - q, 1); });
  };
});

define('undo', C.blue, -1, (g, t0) => { // the Linux part slides away and Windows gets the space back
  const w = screen(g, 6, 2.6), p = penguin(g), go = at('undo', 4), end = at('undo', 9) + .15, warn = group(g);
  add(warn, box(5.4, .95, .2, .2), mat(C.red)); const wl = label('Deletes Linux files', .72, '#fff', 5.2); wl.position.z = .11; warn.add(wl); warn.position.set(0, -2.35, .3);
  return (t) => { const up = out(seg(t, t0 + .1, .4)); warn.scale.setScalar(Math.max(.001, out(seg(t, go - .05, .25)))); p.pose(t, { x: lerp(1.5, -1.2, io(seg(t, go, end - go))), y: lerp(-1, .55, up), z: -1, scale: .95, look: lerp(.4, -.4, seg(t, go, end - go)), l: .3, r: .3 + 2 * io(seg(t, end, .3)) }); w.show({ src: 'undo', k: Math.round(.38 * (1 - io(seg(t, go, end - go))) * 400) / 400 }); };
});
define('cta', C.yellow, -1, (g, t0) => {
  const bub = group(g), p = penguin(g), word = at('cta', 1), tap = at('cta', 16), swap = at('cta', 12) - .1;
  const fol = group(g), base = add(fol, box(4.6, 1.5, .5, .45), mat(C.blue)), fl = panel(4.4, 1.3, 200, (c, W, H, a) => { c.font = F(170); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '-4px'; c.fillText(a, W / 2, H * .53); }); fl.position.z = .262; fol.add(fl); const done = mat(C.ink), mat0 = base.material;
  add(bub, box(5.5, 2.1, .5, .5), mat('#fff'));
  const txt = panel(5.2, 1.8, 200, (c, W, H, a) => { c.textBaseline = 'middle'; c.letterSpacing = '-4px'; if (!a.n) { c.font = F(120); c.fillStyle = '#A2A7B3'; c.fillText('Comment...', 60, H * .52); return; } c.font = F(258); c.fillStyle = C.ink; const s = 'LINUX'.slice(0, a.n); c.fillText(s, 60, H * .54); if (a.c) rr(c, 74 + c.measureText(s).width, H * .2, 14, H * .6, 7, C.blue); }); txt.position.z = .262; bub.add(txt);
  const send = group(bub); const sb = add(send, new THREE.CylinderGeometry(.58, .58, .3, 48), mat(C.blue)); sb.rotation.x = Math.PI / 2;
  const arrow = panel(.8, .8, 200, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(80, 128); c.lineTo(80, 34); c.moveTo(38, 74); c.lineTo(80, 32); c.lineTo(122, 74); c.stroke(); }); arrow.redraw(); arrow.position.z = .16; send.add(arrow); send.position.set(2.6, -.95, .4);
  const cards = [['The app link', C.blue, at('cta', 6)], ['Safe steps', C.ink, at('cta', 10)]].map(([n, col, when], i) => { const c = group(g); add(c, box(3.3, 1.05, .32, .3), mat(col)); const l = label(n, .62, '#fff', 3.4); l.position.z = .17; c.add(l); c.when = when; c.i = i; return c; });
  return (t) => {
    const k = out(seg(t, t0 - .1, .3)), sent = word + .62; bub.scale.setScalar(Math.max(.001, k)); bub.position.set(0, 1.0 + Math.sin(t * 2.2) * .05, 0); bub.rotation.set(-.04, .12 - seg(t, t0, 4) * .2, 0);
    fol.visible = t > swap; fol.position.set(1.3, -1.5, .9); fol.scale.setScalar(Math.max(.001, .74 * out(seg(t, swap, .3))) * (1 - .1 * Math.exp(-Math.abs(t - tap) * 14))); fl.redraw(t < tap ? 'Follow' : 'Following'); base.material = t < tap ? mat0 : done;
    txt.redraw({ n: Math.floor(clamp((t - word + .1) / .5) * 5), c: Math.floor(t * 3.4) % 2 }); send.scale.setScalar(1 - .25 * Math.exp(-Math.abs(t - sent) * 16));
    cards.forEach((c) => { const a = out(seg(t, c.when - .06, .22)) * (1 - inn(seg(t, swap - .15, .2))); c.visible = a > 0; c.scale.setScalar(Math.max(.001, a)); c.position.set(lerp(1.8, 1.3, a), -1.0 - c.i * 1.2, .7 + c.i * .15); c.rotation.set(0, -.16, lerp(0, c.i ? .025 : -.025, a)); });
    g.position.x -= .2; const pt = t > word - .1 && t < sent; p.pose(t, { x: -1.8, y: FLOOR, z: .9, scale: .98, ry: .25, l: .3, r: pt ? 2.2 + Math.sin(t * 12) * .12 : t < at('cta', 6) || t > swap ? 1.5 : .5 + Math.sin(t * 5) * .15, look: .6 });
  };
});

// ---------- words ----------
const TX = { // chunks of [word or phrase, pill style]
  hook: [[['Stop!', 'r']], [['You'], ["don't"], ['need'], ['USB', 'r']], [['for'], ['Linux', 'i']]],
  app: [[['A'], ['free', 'i'], ['Windows app', 'i']], [['installs'], ['it,']], [['with'], ['one'], ['smart trick', 'i']]],
  why: [[['Linux'], ['is'], ['free,', 'i']], [['and'], ['gives'], ['you']], [['speed', 'i'], ['and'], ['control', 'i']]],
  pick: [[['Pick'], ['your'], ['Linux,']], [['like'], ['Ubuntu', 'i']]],
  drag: [[['Drag'], ['this'], ['bar', 'i'], ['to'], ['give'], ['it'], ['space']]],
  click: [[['Back up', 'i'], ['your'], ['files,']], [['then'], ['click'], ['Install', 'i']]],
  trick: [[['Now,'], ['the'], ['trick.', 'i']], [['Normally,'], ['the'], ['Linux installer', 'i']], [['is'], ['on'], ['a'], ['USB stick', 'r']], [['This'], ['app'], ['puts'], ['it'], ['on']], [['your own disk', 'i']]],
  boot: [[['Restart', 'i'], ['your'], ['PC,']], [['and'], ['Linux setup', 'i'], ['starts']], [['Choose'], ['to'], ['keep Windows', 'i']]],
  both: [[['Finish', 'n'], ['the', 'n'], ['setup,', 'n']], [['and', 'n'], ['you', 'n'], ['have', 'n'], ['both', 'i']]],
  undo: [[["Don't"], ['like'], ['it?']], [['Press'], ['Undo,', 'i']], [['and'], ['Windows', 'i']], [['gets'], ['its'], ['space'], ['back']]],
  cta: [[['Comment', '', 12]], [['Follow'], ['@thelinuxdev', 'i', 4]], [['for'], ['more'], ['easy'], ['Linux tricks', 'i']]],
};
const PILL = { i: ['#15171C', '#fff'], r: ['#FF4F3D', '#fff'], y: ['#FFC72C', '#15171C'], b: ['#2563FF', '#fff'], w: ['#fff', '#2563FF'], u: ['#E95420', '#fff'], m: ['#3F8A24', '#fff'], f: ['#3C6EB4', '#fff'], n: ['#fff', '#15171C'] };
const chunks = [];
for (const s of SC) {
  let i = 0;
  TX[s.id].forEach((ws) => {
    const el = document.createElement('div'); el.className = 'chunk'; el.style.color = s.bg === C.blue ? '#fff' : C.ink;
    const spans = ws.map(([w, st, n = w.split(' ').length]) => { const e = document.createElement('span'); e.textContent = w; if (st) { e.className = 'k'; [e.style.background, e.style.color] = PILL[s.bg === C.blue ? 'n' : st]; if (s.id === 'both') e.style.transform = 'rotate(-2deg)'; } el.append(e); const t = at(s.id, i); i += n; return { e, t }; });
    $('#text').append(el); chunks.push({ el, spans, t: spans[0].t - .06 });
  });
  if (s.id !== 'cta' && i !== line(s.id).words.length) throw new Error('words of ' + s.id + ': ' + i);
}
chunks[0].t = -1;
chunks.forEach((c, i) => { c.end = i + 1 < chunks.length ? chunks[i + 1].t : 1e9; });

window.renderAt = (t) => {
  const n = SC.findLastIndex((s) => t >= s.start), cur = SC[n];
  $('#over').style.background = cur.bg;
  quake = 0; SC.forEach((s, i) => { s.g.visible = i === n; if (i === n) { const live = s.id === 'hook' ? 0 : 1; s.g.position.set(0, Math.sin(t * 2.1) * .05 * live, 0); s.g.rotation.set(0, Math.sin(t * 1.3) * .07 * live, Math.sin(t * 1.7) * .008 * live); s.tick(t); } });
  floor.material.opacity = .2;
  cam.position.set(0, 2.6 + quake, 22.2); cam.lookAt(0, .62 + quake, 0); $('#text').style.transform = `translateY(${Math.round(quake * 60)}px)`;
  renderer.render(scene, cam);
  const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // wait for the GPU before capture
  for (const c of chunks) {
    const on = t >= c.t && t < c.end; c.el.style.display = on ? 'flex' : 'none'; if (!on) continue;
    for (const { e, t: said } of c.spans) e.style.opacity = lerp(c.t < 0 ? .5 : 0, 1, seg(t, said - .05, .06)); // each word lights up as it is spoken
  }
  $('#handle').style.opacity = cur.id === 'cta' ? seg(t, cur.start + .5, .3) : 0;
};
window.cover = () => { // the landing moment, with the hook on it
  window.renderAt(line('hook').end + .02); $('#text').innerHTML = '<div class="chunk" style="font-size:150px"><span>Linux.</span><span class="k" style="background:#FF4F3D;color:#fff;transform:rotate(-2deg)">No USB.</span></div>'; $('#text').style.top = '330px';
};
window.renderAt(0);
window.ready = true;
