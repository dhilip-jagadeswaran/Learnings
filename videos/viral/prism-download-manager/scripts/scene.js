// Mystery download app reel: black stage, everything drawn in light. The app's name and logo are never shown.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const TL = await (await fetch('/timeline.json')).json();
await document.fonts.load('800 100px Sora', 'ABC');
const $ = (s) => document.querySelector(s);
const line = (id) => TL.lines.find((l) => l.id === id), at = (id, i) => line(id).words[i].t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, k) => a + (b - a) * k;
const out = (x) => 1 - (1 - x) ** 3, inn = (x) => x ** 3, io = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
const wob = (t, a, amp, f = 5, dec = 6) => (t < a ? 0 : amp * Math.sin((t - a) * f * 6.283) * Math.exp(-(t - a) * dec));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const RED = '#FF3B47', GREEN = '#2FE39A', BLUE = '#37A8FF', VIO = '#8B6BFF', RAIN = ['#FF4F5E', '#FF9A1F', '#FFD84A', '#2FE39A', '#37A8FF', '#9B7BFF'];

const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#06060b');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, .1, 100);
const key = new THREE.DirectionalLight('#fff', 1.6); key.position.set(-4, 7, 9); scene.add(key);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(1080, 1920), .38, .5, 1)); composer.addPass(new OutputPass());

const glow = (c, k = 2.2, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), ...o }); // above 1 = blooms
const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6, metalness: .2, ...o });
const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
const box = (w, h, d, r = .12) => new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const group = (p) => { const g = new THREE.Group(); p.add(g); return g; };
const F = (px) => `800 ${px}px Sora`;
const pop = (o, k) => { o.visible = k > 0; o.scale.setScalar(Math.max(.001, k)); };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
function panel(w, h, px, draw, k = 1) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(k, k, k) })); let last;
  m.redraw = (a) => { const q = JSON.stringify(a) ?? ''; if (q === last) return; last = q; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.save(); c.textBaseline = 'middle'; c.letterSpacing = '-3px'; draw(c, cv.width, cv.height, a); c.restore(); tex.needsUpdate = true; };
  return m;
}
const text = (p, s, h, col, w, k = 1) => { const m = panel(w, h, 180, (c, W, H, a) => { c.font = F(H * .7); c.fillStyle = col; c.textAlign = 'center'; c.fillText(a, W / 2, H * .53); }, k); m.redraw(s); p.add(m); return m; };
function bar(p, w = 5.8, h = .46) { // light tube
  const g = group(p); add(g, box(w + .16, h + .16, .3, .3), mat('#15151f'));
  const f = panel(w, h, 180, (c, W, H, { k, col }) => { rr(c, 0, 0, W, H, H / 2, '#20202c'); if (k > 0) rr(c, 0, 0, Math.max(H, W * k), H, H / 2, col); }, 1.45); f.position.z = .16; g.add(f);
  g.set = (k, col) => f.redraw({ k: Math.round(k * 400) / 400, col }); return g;
}
const EDGE = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)).attributes.position.array;
function mystery(p, s = 1.7) { // the hidden app: a glass cube with glowing edges and a "?"
  const g = group(p); add(g, box(s, s, s, .1), new THREE.MeshPhysicalMaterial({ color: '#1b1636', roughness: .12, clearcoat: 1, transparent: true, opacity: .78 }));
  g.edges = []; for (let i = 0; i < EDGE.length; i += 6) { const a = new THREE.Vector3(...EDGE.slice(i, i + 3)).multiplyScalar(s), b = new THREE.Vector3(...EDGE.slice(i + 3, i + 6)).multiplyScalar(s), m = add(g, new THREE.CylinderGeometry(.026, .026, a.distanceTo(b), 8), glow(RAIN[(i / 6) % 6], 1.9)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); g.edges.push(m); }
  for (const [r, z] of [[0, 1], [Math.PI / 2, 1], [-Math.PI / 2, 1], [Math.PI, 1]]) { const h = group(g); h.rotation.y = r; const q = text(h, '?', s * .95, '#fff', s * .9, 1.02); q.position.z = s / 2 + .03; }
  return g;
}
function sparks(p, n, cols) { const bits = Array.from({ length: n }, (_, i) => add(p, box(.1, .1, .1, .02), glow(cols[i % cols.length], 2.4))); return (t, t0, x, y, w = 0, pw = 1) => bits.forEach((b, i) => { const d = t - t0; b.visible = d > 0 && d < 1.1; const a = rnd(i) * 6.283, v = (1.5 + rnd(i + 40) * 5) * pw; b.position.set(x + (rnd(i + 9) - .5) * w + Math.cos(a) * v * d, y + Math.abs(Math.sin(a)) * v * d * 1.3 - 5 * d * d, .6 + rnd(i + 70) * 2 * d); b.scale.setScalar(Math.max(.001, 1.2 - d)); b.rotation.set(d * 9, d * 7, i); }); }

// background: deep colour that follows the story, slow light rays, floating dust
const MOOD = { idm: ['#1a7fc0', '#1c4fd0'], pay: ['#c04a1a', '#a01840'], real: ['#3a2be0', '#0f8aa0'], hook: ['#123a9c', '#3a1a8c'], dead: ['#b3122a', '#5a0f3c'], turn: ['#5a2be0', '#1c4fd0'], lanes: ['#1c55d8', '#7a2bd0'], take: ['#1668d8', '#3a2bc0'], video: ['#8a2bd0', '#c02a6a'], drop: ['#0f8a6a', '#1c4fc0'], lost: ['#a8501a', '#7a1a2c'], price: ['#3a3be0', '#a02bb0'], name: ['#6a2be0', '#b02a8a'], cta: ['#1c5fe0', '#7a2be0'] };
for (const k in MOOD) MOOD[k] = MOOD[k].map((c) => new THREE.Color(c));
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: `varying vec2 v; uniform float t; uniform vec3 a, b;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
    void main(){ vec2 p = vec2((v.x - .5) * .5625, v.y - .5);
      float g1 = exp(-dot(p - vec2(-.16 + .05 * sin(t * .5), .3), p - vec2(-.16 + .05 * sin(t * .5), .3)) * 9.), g2 = exp(-dot(p - vec2(.2 + .05 * cos(t * .4), -.22), p - vec2(.2 + .05 * cos(t * .4), -.22)) * 7.);
      vec3 c = mix(vec3(.006, .006, .022), vec3(.012, .008, .04), v.y) + a * g1 * .42 + b * g2 * .5;
      vec2 q = p - vec2(-.42, .62); float an = atan(q.y, q.x), ray = pow(.5 + .5 * sin(an * 26. + t * .35), 5.) * .6 + pow(.5 + .5 * sin(an * 15. - t * .22 + 1.7), 7.); // light falling from the top left
      c += mix(a, b, v.x) * ray * .2 * exp(-length(q) * 1.25);
      gl_FragColor = vec4(c + (h(v * 1000. + fract(t)) - .5) * .003, 1.); }` }));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
const dust = Array.from({ length: 70 }, (_, i) => { const m = add(scene, new THREE.SphereGeometry(.02 + rnd(i) * .035, 10, 8), glow('#cfd6ff', .5 + rnd(i + 3) * .7, { transparent: true, opacity: .25 + rnd(i + 8) * .5 })); return m; });
function backdrop(t, id) {
  const feel = id === 'hook' && t > at('hook', 3) + .04 ? 'dead' : id === 'drop' && t > at('drop', 8) + .15 && t < at('drop', 13) ? 'lost' : id, m = MOOD[feel];
  const since = feel === 'dead' ? t - at('hook', 3) - .04 : feel === 'lost' ? t - at('drop', 8) - .15 : id === 'drop' && t >= at('drop', 13) ? t - at('drop', 13) : t - line(id).start + .1;
  const prev = feel === 'dead' ? 'hook' : feel === 'lost' ? 'drop' : id === 'hook' ? 'hook' : id === 'drop' && t >= at('drop', 13) ? 'lost' : id === 'idm' ? 'dead' : SC[SC.findIndex((s) => s.id === id) - 1].id, e = io(clamp(since / (feel === 'dead' ? .2 : .6)));
  sky.material.uniforms.t.value = t; sky.material.uniforms.a.value.copy(MOOD[prev][0]).lerp(m[0], e); sky.material.uniforms.b.value.copy(MOOD[prev][1]).lerp(m[1], e);
  dust.forEach((o, i) => { const sp = .12 + rnd(i + 20) * .3; o.position.set((rnd(i + 11) - .5) * 9 + Math.sin(t * .6 + i) * .25, ((rnd(i + 12) * 13 + t * sp) % 13) - 5.8, -5 + rnd(i + 13) * 4); });
}
const SC = []; const define = (id, build) => { const g = group(scene), start = id === 'hook' ? 0 : line(id).start - .1; SC.push({ id, g, start, tick: build(g, start) }); };
let shake = 0;

define('hook', (g) => { // 99 % dies, breaks into pieces, falls to 0 %
  const die = at('hook', 3) + .04, brk = at('zero', 0), zero = at('zero', 5), b = bar(g), W = 6, H = 2.5, NX = 9, NY = 5;
  const src = panel(W, H, 180, (c, w, h, { s, col }) => { c.font = F(390); c.letterSpacing = '-22px'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(s, w / 2, h * .54); });
  const tiles = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const geo = new THREE.PlaneGeometry(W / NX, H / NY), uv = geo.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, (i + uv.getX(q)) / NX, (j + uv.getY(q)) / NY); const m = new THREE.Mesh(geo, src.material.clone()); m.material.side = THREE.DoubleSide; m.home = [(i + .5) * W / NX - W / 2, (j + .5) * H / NY - H / 2]; g.add(m); tiles.push(m); }
  const nil = panel(W, H, 180, (c, w, h, s) => { c.font = F(390); c.letterSpacing = '-22px'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(s, w / 2, h * .54); }); g.add(nil);
  const fail = group(g); add(fail, box(3.5, .92, .2, .2), mat('#3a0d14')); text(fail, 'Failed', .82, '#FF6B74', 3.3, 1.3).position.z = .12; const sp = sparks(g, 46, [RED, '#FF9A1F', '#fff']);
  return (t) => {
    const dead = t >= die, d = t - brk, n = t < .22 ? 97 : t < .5 ? 98 : 99; src.redraw({ s: `${n}%`, col: dead ? '#FF7A84' : '#fff' }); const hot = dead ? 1.25 + .5 * Math.exp(-(t - die) * 5) : 1;
    tiles.forEach((m, i) => { m.visible = d < 1.3; const q = Math.max(0, d), a = rnd(i) * 6.283, v = 1 + rnd(i + 30) * 3.4; m.material.color.setScalar(hot); m.position.set(m.home[0] * (1 + q * 1.1) + Math.cos(a) * v * q, .85 + m.home[1] + Math.sin(a) * v * q * .8 + 1.4 * q - 7 * q * q, q * (rnd(i + 60) * 4)); m.rotation.set(q * 7 * (rnd(i + 5) - .5), q * 9 * (rnd(i + 6) - .5), q * 5 * (rnd(i + 7) - .5)); });
    const fall = seg(t, brk + .35, zero - brk - .3), k = d < 0 ? lerp(.955, .99, seg(t, 0, .55)) : lerp(.99, 0, inn(seg(t, brk + .1, zero - brk))); b.set(k, dead ? RED : BLUE); b.position.set(0, -1.05, 0);
    nil.visible = fall > 0; nil.redraw(`${Math.round(99 * (1 - out(fall)))}%`); nil.position.set(0, .85 + 1.2 * (1 - out(fall)), 0); nil.scale.setScalar(.8 + .2 * out(fall) + wob(t, zero, .07, 4, 7));
    pop(fail, dead ? back(seg(t, die, .25)) * (1 - inn(seg(t, brk, .2))) : 0); fail.position.set(0, -2.1, .3); fail.rotation.z = -.04 + wob(t, die, .08, 6, 6); sp(t, die, 2.6, -1.05, .5);
    shake = wob(t, die, .22, 11, 6) + wob(t, brk, .12, 11, 7); g.scale.setScalar(1 + .05 * seg(t, 0, die));
  };
});
define('turn', (g, t0) => { // a cube of light folds together; its name stays a secret
  const m = mystery(g, 2.3), free = at('turn', 3), idm = at('turn', 7), pay = at('turn', 10), sp = sparks(g, 40, RAIN), ring = add(g, new THREE.TorusGeometry(2.1, .03, 10, 90), glow(VIO, 2));
  const a = group(g), s = group(g); add(a, box(2.7, .95, .2, .22), mat('#1b1b28')); text(a, 'IDM $', .8, '#fff', 2.6).position.z = .12; const x = add(a, box(2.9, .09, .06, .03), glow(RED, 2.6), 0, 0, .2); add(s, box(2.7, .95, .2, .22), mat('#0d3324')); text(s, 'Free', .8, '#5DFFC0', 2.6, 1.3).position.z = .12;
  return (t) => { const k = out(seg(t, t0, .7)), mv = io(seg(t, idm - .35, .5)); m.position.set(0, lerp(-.1, .55, mv) + Math.sin(t * 2) * .06, 0); m.scale.setScalar(Math.max(.001, k * lerp(1, .82, mv))); m.rotation.set(.32, lerp(-3.4, -.55, k) + (t - t0) * .32, 0);
    m.edges.forEach((e, i) => { const q = 1 - out(seg(t, t0 + i * .02, .5)); e.scale.y = Math.max(.001, 1 - q); }); sp(t, free, 0, .2, .4, .9); const r = seg(t, free - .03, .7); ring.visible = r > 0 && r < 1; ring.scale.setScalar(.5 + out(r) * 1.4); ring.material.color.set(VIO).multiplyScalar(2.4 * (1 - r)); ring.position.y = -.1;
    pop(a, back(seg(t, idm - .1, .3))); a.position.set(-1.5, -2.05, .4); x.scale.x = Math.max(.001, out(seg(t, pay - .05, .22))); x.position.x = -1.45 * (1 - x.scale.x); x.rotation.z = .12; pop(s, back(seg(t, pay, .3))); s.position.set(1.5, -2.05, .4); shake = 0; };
});
define('lanes', (g, t0) => { // one slow packet, then the cube splits the beam into 32
  const N = 32, m = mystery(g, 1.15), cut = at('lanes', 2), num = at('lanes', 6), b = bar(g, 5.8, .5), TOP = 2.35, CY = 1.1, Y0 = -1.6, UP = new THREE.Vector3(0, 1, 0);
  const lead = add(g, new THREE.CylinderGeometry(.045, .045, 1, 10), glow('#fff', 1.6)), slowRay = add(g, new THREE.CylinderGeometry(.03, .03, 1, 10), glow('#8a8a9c', .9)), pk = [0, 1].map(() => add(g, box(.24, .24, .24, .05), glow('#fff', 1.7)));
  const rays = Array.from({ length: N }, (_, i) => { const col = new THREE.Color(RAIN[Math.floor(i / N * 6)]), a = new THREE.Vector3((i - 15.5) * .02, CY - .5, 0), b2 = new THREE.Vector3((i - 15.5) * .183, Y0 + .25, .1), dir = b2.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()); const r = add(g, new THREE.CylinderGeometry(.026, .026, 1, 8), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.15) })); r.quaternion.copy(q); return { r, a, b: b2, len: dir.length(), q, bits: [0, 1].map(() => { const o = add(g, box(.07, .26, .07, .03), new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color('#fff'), .35).multiplyScalar(1.5) })); o.quaternion.copy(q); return o; }) }; });
  const pct = panel(3, .9, 180, (c, W, H, s) => { c.font = F(120); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, W / 2, H * .53); }); g.add(pct); pct.position.set(0, -2.45, .2);
  return (t) => { b.position.y = Y0; m.position.set(0, CY, 0); m.rotation.set(.3, (t - t0) * .8, 0); m.scale.setScalar(1 + wob(t, cut, .16, 4, 5)); lead.scale.y = TOP - CY; lead.position.y = (TOP + CY) / 2; lead.visible = t > cut - .1; const off = 1 - io(seg(t, cut - .1, .2)); slowRay.visible = off > 0; slowRay.scale.set(off, CY - Y0, off); slowRay.position.y = (CY + Y0) / 2;
    pk.forEach((o, i) => { const u = ((t - t0) / 2.6 + i * .5) % 1; pop(o, off * Math.min(1, u * 8, (1 - u) * 8)); o.position.set(0, lerp(CY - .5, Y0 + .3, u), .1); });
    rays.forEach((k, i) => { const h = out(seg(t, cut + Math.abs(i - 15.5) * .02, .35)); k.r.visible = h > 0; k.r.scale.set(1, Math.max(.001, k.len * h), 1); k.r.position.copy(k.a).lerp(k.b, h / 2); k.bits.forEach((o, j) => { const u = (t * 1.7 + rnd(i) + j * .5) % 1; o.visible = h >= 1; o.position.copy(k.a).lerp(k.b, u); }); });
    const v = t < cut ? .03 + .05 * seg(t, t0, cut - t0) : lerp(.08, 1, seg(t, cut + .25, num + .75 - cut)); b.set(v, t < cut ? '#8a8a9c' : v >= 1 ? GREEN : BLUE); pct.redraw(v >= 1 ? 'Done' : `${Math.round(v * 100)}%`); };
});
define('drop', (g, t0) => { // signal goes red, the bar waits, then goes on from the same number
  const gone = at('drop', 8) + .15, go = at('drop', 13), end = at('drop', 15) + .35, b = bar(g), arcs = [.55, .98, 1.41].map((r) => add(g, new THREE.TorusGeometry(r, .1, 12, 48, Math.PI / 2), glow(GREEN))), dot = add(g, new THREE.SphereGeometry(.17, 24, 16), glow(GREEN)), slash = add(g, box(.13, 2.5, .13, .06), glow(RED, 2.4));
  const pct = panel(5.8, 1.1, 180, (c, W, H, { l, r, col }) => { c.font = F(135); c.fillStyle = '#fff'; c.fillText(l, 10, H * .53); c.font = F(84); c.fillStyle = col; c.textAlign = 'right'; c.fillText(r, W - 10, H * .56); }); g.add(pct); const sp = sparks(g, 26, [GREEN, '#fff']);
  return (t) => { const off = t >= gone && t < go, col = off ? RED : GREEN, y = .35; arcs.forEach((o, i) => { o.rotation.z = Math.PI / 4; o.position.set(0, y, 0); const wave = off ? 1.3 : 1 + 1.3 * Math.max(0, Math.sin(t * 7 - i * 1.1)); o.material.color.set(col).multiplyScalar(wave); o.scale.setScalar(1 + wob(t, gone, .06, 6, 6)); }); dot.position.set(0, y, 0); dot.material.color.set(col).multiplyScalar(2);
    const s = t < go ? out(seg(t, gone, .16)) : 1 - out(seg(t, go, .2)); slash.visible = s > 0; slash.scale.y = Math.max(.001, s); slash.position.set(0, y + .75, .25); slash.rotation.z = -.78;
    const v = t < gone ? lerp(.7, .94, seg(t, t0, gone - t0)) : lerp(.94, 1, io(seg(t, go + .1, end - go))); b.position.y = -1.95; b.set(v, off ? '#FFB02E' : v >= 1 ? GREEN : BLUE); pct.position.set(0, -1.05, .1); pct.redraw({ l: `${Math.round(v * 100)}%`, r: off ? 'Waiting' : v >= 1 ? 'Done' : 'Downloading', col: off ? '#FFB02E' : v >= 1 ? '#5DFFC0' : '#8FCBFF' }); sp(t, end, 2.6, -1.9, .4, .7); shake = wob(t, gone, .07, 10, 8); };
});

// real screenshots of the app (MIT licence); the logo in the title bar is painted over
const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
const IMG = { cap: await load('/clips/capture-dark.png'), vid: await load('/clips/video-dark.png'), idm: await load('/clips/idm-main.png'), box: await load('/clips/idm-box.png'), parts: await load('/clips/idm-parts.png'), det: await load('/clips/details-dark.png'), mini: await load('/clips/mini-dark.png') };
const mix = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k) * 4) / 4);
function screen(p, w, h, draw) { const g = group(p); add(g, box(w + .12, h + .12, .16, .16), mat('#2a2a3a')); const s = panel(w, h, 220, (c, W, H, a) => { c.beginPath(); c.roundRect(0, 0, W, H, 28); c.clip(); c.imageSmoothingQuality = 'high'; if (draw) return draw(c, W, H, a); const k = W / a.r[2], im = IMG[a.src]; c.drawImage(im, -a.r[0] * k, -a.r[1] * k, im.width * k, im.height * k); if (a.src === 'cap') { c.fillStyle = '#33343a'; c.fillRect(14 * k, 12 * k, 40 * k, 34 * k); } }); s.position.z = .085; g.add(s); g.show = (a) => s.redraw(a); return g; }
const pointer = (c, x, y, q) => { c.save(); c.translate(x, y); c.scale(q, q); c.beginPath(); [[0, 0], [0, 62], [15, 48], [26, 74], [38, 69], [27, 44], [47, 44]].forEach(([X, Y], i) => (i ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.closePath(); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); };
define('take', (g, t0) => {
  const click = at('take', 1) + .1, tk = at('take', 6), w = screen(g, 5.7, 3.9, (c, W, H, { m, dn }) => { c.fillStyle = '#15151f'; c.fillRect(0, 0, W, H); c.fillStyle = '#242433'; c.fillRect(0, 0, W, 120); ['#FF5F57', '#FEBC2E', '#28C840'].forEach((f, i) => { c.beginPath(); c.arc(60 + i * 48, 60, 15, 0, 7); c.fillStyle = f; c.fill(); }); c.fillStyle = '#a9adbd'; c.font = F(40); c.fillText('Chrome', 230, 62); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = F(112); c.fillText('Big file', W / 2, 290); c.fillStyle = '#a9adbd'; c.font = F(54); c.fillText('3.7 GB', W / 2, 400); rr(c, W / 2 - 340, 500 + dn * 8, 680, 170, 85, dn ? '#1d7fd1' : BLUE); c.fillStyle = '#04121f'; c.font = F(86); c.fillText('Download', W / 2, 587 + dn * 8); pointer(c, lerp(1080, 800, m), lerp(800, 610, m), 2 * (1 - .15 * dn)); });
  const d = screen(g, 5.7, 4.17), q = mystery(g, .95), ring = add(g, new THREE.TorusGeometry(.6, .03, 10, 60), glow(BLUE, 2.4));
  return (t) => { const k = out(seg(t, tk - .15, .45)); w.show({ m: Math.round(io(seg(t, t0 + .1, click - t0 - .15)) * 60) / 60, dn: t > click && t < click + .16 ? 1 : 0 }); w.position.set(0, lerp(-.3, .3, k), -1.2 * k); w.rotation.set(-.1 * k, .1 - .14 * seg(t, t0, 2), 0); const r = seg(t, click, .5); ring.visible = r > 0 && r < 1; ring.position.set(.45, -.85, .4); ring.scale.setScalar(.3 + out(r) * 1.6); ring.material.color.set(BLUE).multiplyScalar(2.4 * (1 - r));
    d.show({ src: 'cap', r: [0, 0, 900, 658] }); d.visible = k > 0; d.position.set(0, -.5, lerp(5, .5, k)); d.scale.setScalar(Math.max(.001, k)); d.rotation.set(lerp(-1.1, 0, k), 0, 0); pop(q, back(seg(t, tk + .1, .4))); q.position.set(2.2, 1.65, 1); q.rotation.set(.3, t * .9, 0); };
});
define('video', (g, t0) => { // the real quality list; a play sign, then the sound as light
  const w = screen(g, 5.7, 3.14), vi = at('video', 2), so = at('video', 5), sh = new THREE.Shape(); sh.moveTo(-.5, -.62); sh.lineTo(-.5, .62); sh.lineTo(.62, 0); sh.closePath(); const pl = add(g, new THREE.ExtrudeGeometry(sh, { depth: .2, bevelSize: .08, bevelThickness: .06, bevelSegments: 5 }), glow(RED, 1.9));
  const N = 30, eq = Array.from({ length: N }, (_, i) => add(g, box(.12, 1, .12, .05), glow(RAIN[Math.floor(i / N * 6)], 1.8), (i - (N - 1) / 2) * .192, -2, .3));
  return (t) => { w.show({ src: 'vid', r: mix([1622, 512, 676, 372], [1622, 738, 676, 372], io(seg(t, at('video', 4) - .1, .5))) }); w.position.set(0, .55, 0); w.rotation.set(0, .12 - .16 * seg(t, t0, 2.4), 0); const s = io(seg(t, so - .25, .35)); pop(pl, back(seg(t, vi - .1, .35)) * (1 - s)); pl.position.set(0, -2, .5); pl.rotation.y = Math.sin((t - vi) * 2.4) * .4;
    eq.forEach((o, i) => { o.visible = s > 0; o.scale.y = Math.max(.05, s * (.25 + .75 * Math.abs(Math.sin(t * 6 + i * .7) * Math.sin(t * 3.1 + i * .33)) * (1.25 - Math.abs(i - 14.5) / 22))); }); };
});
const boxShot = (p, h) => { const m = panel(h * .993, h, 200, (c, W, H) => { c.imageSmoothingQuality = 'high'; c.drawImage(IMG.box, 0, 0, W, H); }); m.redraw(); p.add(m); return m; };
define('idm', (g, t0) => { // IDM for people who never used it: the box, its real window, then its parts
  const name = at('idm', 4), full = at('idm', 5), sp = at('idm', 9), parts = at('idm', 13), b = boxShot(g, 4.2), w = screen(g, 5.8, 3.03), d = screen(g, 5.7, 4.68), hl = group(g);
  for (const [W, H, x, y] of [[5.7, .06, 0, .24], [5.7, .06, 0, -.24], [.06, .54, -2.85, 0], [.06, .54, 2.85, 0]]) add(hl, box(W, H, .06, .02), glow('#FFD84A', 1.5), x, y);
  return (t) => { const k = out(seg(t, full - .1, .4)), m = out(seg(t, sp - .15, .4)); pop(b, back(seg(t, t0, .45)) * lerp(1, .45, k) * (1 - m)); b.position.set(lerp(0, -1.9, k), lerp(-.1, -2.1, k), 1); b.rotation.y = Math.sin(t * 1.6) * .2; b.scale.multiplyScalar(1 + wob(t, name, .1, 4, 6));
    w.show({ src: 'idm', r: [0, 0, 896, 468] }); w.visible = k > 0 && m < 1; w.position.set(-7 * m, .75, lerp(4, 0, k)); w.scale.setScalar(Math.max(.001, k)); w.rotation.y = .14 - .1 * seg(t, full, 2);
    d.show({ src: 'parts', r: [0, 0, 543, 446] }); d.visible = m > 0; d.position.set(lerp(7, 0, m), -.35, 0); d.rotation.y = lerp(-.7, 0, m); pop(hl, back(seg(t, parts + .1, .3))); hl.position.set(0, -.35 + 2.34 - 287 * .0105, .3); };
});
define('pay', (g, t0) => { // the free month runs out
  const run = at('pay', 1), over = at('pay', 3) + .15, pay = at('pay', 7), b = boxShot(g, 3.1), day = group(g), tag = group(g), sp = sparks(g, 30, [RED, '#FF9A1F']); add(day, box(4.2, 1.5, .25, .3), mat('#1b1b28')); const l = panel(4, 1.4, 180, (c, W, H, a) => { c.font = F(150); c.textAlign = 'center'; c.fillStyle = a.o ? '#FF8A92' : '#fff'; c.fillText(`Day ${a.d}`, W / 2, H * .53); }); l.position.z = .14; day.add(l); add(tag, box(4.6, 1.15, .25, .3), mat('#a3142a')); text(tag, 'Pay to use', .95, '#fff', 4.4).position.z = .14;
  return (t) => { b.position.set(0, 1.15, 0); b.rotation.y = Math.sin(t * 1.6) * .2; pop(b, back(seg(t, t0, .4))); b.material.color.setScalar(lerp(1, .4, seg(t, pay - .1, .2))); l.redraw({ d: Math.round(lerp(1, 30, seg(t, run - .1, over - run))), o: t > over }); day.position.set(0, -1.25, .3); day.rotation.z = wob(t, over, .07, 5, 6); pop(day, back(seg(t, t0 + .1, .35)));
    const k = seg(t, pay - .08, .16); tag.visible = k > 0; tag.position.set(0, 1.1, lerp(5, .9, inn(k))); tag.rotation.z = -.1; sp(t, pay + .08, 0, 1.1, 3, .8); shake = wob(t, pay + .08, .12, 10, 7); };
});
define('real', (g, t0) => { // proof: the app's own download window, then its parts up close
  const im = IMG.det, W = im.width, H = im.height, h = 5.8 * H / W, w = screen(g, 5.8, h), zoom = at('real', 7), rim = add(g, box(6.05, h + .25, .1, .16), glow(VIO, 1.2));
  return (t) => { const k = out(seg(t, t0, .5)); w.show({ src: 'det', r: mix([0, 0, W, H], [0, H * .33, W * .65, H * .65], io(seg(t, zoom - .35, .8))) }); for (const o of [w, rim]) { o.position.set(0, -.35, o === rim ? -.12 : 0); o.rotation.set(lerp(-.9, 0, k), .16 - .2 * seg(t, t0, 3.5), 0); o.scale.setScalar(lerp(.7, 1, k) + .03 * seg(t, t0, 3.5)); } };
});
define('price', (g) => { const mi = screen(g, 5.6, 2.44), got = at('price', 5) - .1; // three systems, each underlined by light on its word
  const rows = [['Windows', 0], ['Mac', 1], ['Linux', 3]].map(([s, i], n) => { const r = group(g); r.position.y = 1.35 - n * 1.55; add(r, box(5.5, 1.25, .24, .3), mat('#171722')); const l = text(r, s, 1.05, '#fff', 5.2); l.position.z = .14; const x = add(r, box(5.3, .11, .08, .04), glow(RAIN[n * 2 + 1], 1.7), 0, -.5, .16); return { r, l, x, t: at('price', i), n }; });
  return (t) => { const m = out(seg(t, got, .4)); mi.show({ src: 'mini', r: [0, 0, 1440, 628] }); pop(mi, m); mi.position.set(0, lerp(-5, -1.3, m), 1.3); mi.rotation.y = .1 - .12 * seg(t, got, 1.5); rows.forEach(({ r, l, x, t: w, n }) => { const a = out(seg(t, w - .3, .3)), k = out(seg(t, w + .12, .2)); r.visible = a > 0; r.position.x = lerp(5, 0, a); r.position.z = wob(t, w + .12, .3, 4, 7); r.rotation.y = lerp(-.7, 0, a); x.scale.x = Math.max(.001, k); x.position.x = -2.65 * (1 - k); l.material.color.setScalar(lerp(.6, 1, k)); }); };
});
define('name', (g, t0) => { // letters keep changing, the name never lands
  const m = mystery(g, 2.2), app = at('name', 3), slots = Array.from({ length: 5 }, (_, i) => { const s = group(g); s.position.set((i - 2) * 1.2, -2, .3); add(s, box(1.06, 1.25, .2, .18), mat('#1b1b28')); const l = panel(1, 1.2, 180, (c, W, H, a) => { c.font = F(140); c.textAlign = 'center'; c.fillStyle = a === '?' ? '#fff' : '#77778c'; c.fillText(a, W / 2, H * .53); }, 1); l.position.z = .12; s.add(l); return { s, l }; });
  return (t) => { m.position.set(0, .55 + Math.sin(t * 2) * .07, 0); m.rotation.set(.3, -.5 + (t - t0) * 1.2, 0); m.scale.setScalar(1 + .06 * seg(t, t0, 2)); slots.forEach(({ s, l }, i) => { pop(s, back(seg(t, t0 + .1 + i * .07, .3))); const stop = app + .25 + i * .1; l.redraw(t > stop ? '?' : 'ABCDEFGHKLMNRSTUVWXZ'[Math.floor(rnd(Math.floor(t * 16) + i * 31) * 20)]); s.rotation.x = wob(t, stop, .5, 3, 6); }); };
});
define('cta', (g, t0) => { // comment typed, the DM comes back, then follow
  const word = at('cta', 1), send = at('cta', 4), link = at('cta', 7), steps = at('cta', 12), fw = at('cta', 18) - .1, tap = at('cta', 20) + .2, sent = word + .5;
  const com = group(g); add(com, box(5.7, 1.7, .24, .5), mat('#1c1c2a')); const tx = panel(5.4, 1.5, 180, (c, W, H, a) => { if (!a.n) { c.font = F(82); c.fillStyle = '#77778c'; c.fillText('Add a comment', 50, H * .53); return; } c.font = F(190); c.fillStyle = '#fff'; const s = 'APP'.slice(0, a.n); c.fillText(s, 50, H * .54); if (a.c) rr(c, 70 + c.measureText(s).width, H * .22, 12, H * .56, 6, BLUE); }, 1); tx.position.z = .14; com.add(tx);
  const btn = group(com); const disc = add(btn, new THREE.CylinderGeometry(.52, .52, .16, 48), glow(BLUE, 1.25)); disc.rotation.x = Math.PI / 2; const ar = panel(.7, .7, 200, (c) => { c.strokeStyle = '#04121f'; c.lineWidth = 20; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(70, 114); c.lineTo(70, 30); c.moveTo(32, 66); c.lineTo(70, 28); c.lineTo(108, 66); c.stroke(); }); ar.redraw(); ar.position.z = .1; btn.add(ar); btn.position.set(2.15, 0, .2);
  const dm = [['App link', link, GREEN], ['Send to friend', steps, BLUE]].map(([s, w, c], i) => { const d = group(g); add(d, box(4.5, 1.05, .2, .35), mat('#241c4d')); const p = panel(4.3, .95, 180, (k, W, H) => { k.beginPath(); k.arc(85, H / 2, 44, 0, 7); k.fillStyle = c; k.fill(); k.strokeStyle = '#04121f'; k.lineWidth = 13; k.lineCap = k.lineJoin = 'round'; k.beginPath(); k.moveTo(64, H / 2); k.lineTo(80, H / 2 + 17); k.lineTo(107, H / 2 - 17); k.stroke(); k.font = F(84); k.fillStyle = '#fff'; k.fillText(s, 165, H * .53); }, 1); p.redraw(); p.position.z = .12; d.add(p); return { d, w, i }; });
  const orb = add(g, new THREE.SphereGeometry(.13, 20, 14), glow(BLUE, 3)), m = mystery(g, 1.5), fol = group(g), base = add(fol, box(5.3, 1.45, .3, .6), glow(VIO, .95)), fl = panel(5, 1.3, 180, (c, W, H, a) => { c.font = F(135); c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(a, W / 2, H * .53); }); fl.position.z = .17; fol.add(fl); const sp = sparks(g, 36, RAIN);
  return (t) => { const o = io(seg(t, fw - .15, .3)); com.visible = o < 1; com.position.set(-7 * o, 1.2, 0); com.rotation.y = .06 - .1 * seg(t, t0, 4); com.scale.setScalar(Math.max(.001, out(seg(t, t0, .3)))); tx.redraw({ n: Math.floor(clamp((t - word + .1) / .32) * 3), c: Math.floor(t * 3.4) % 2 }); btn.scale.setScalar(1 + (Math.abs(t - sent) < .1 ? -.2 : 0));
    const u = io(seg(t, sent + .05, send - sent + .15)); orb.visible = u > 0 && u < 1; orb.position.set(lerp(2.15, -1.5, u), lerp(1.2, -.6, u) + Math.sin(u * 3.14) * .5, 1); dm.forEach(({ d, w, i }) => { pop(d, back(seg(t, w - .15, .32)) * (1 - o)); d.position.set(-.5 - 7 * o, -.75 - i * 1.25, .2 + i * .05); });
    pop(m, back(seg(t, fw + .05, .4))); m.position.set(0, .95 + Math.sin(t * 2) * .06, 0); m.rotation.set(.3, t * .8, 0); pop(fol, back(seg(t, fw, .35)) * (1 - .1 * Math.exp(-Math.abs(t - tap) * 14))); fol.position.set(0, -1.35, .3); fl.redraw(t < tap ? 'Follow' : 'Following'); base.material.color.set(t < tap ? VIO : '#2a2a3a').multiplyScalar(.95); sp(t, tap, 0, -.8, 3, .8); };
});

// ---------- words: [text, style, spoken words covered]; g = rainbow, r = red ----------
const TX = {
  hook: [[['Your'], ['download'], ['just'], ['died', 'r']], [['at'], ['99%', 'r', 2]]],
  zero: [[['Now'], ['it'], ['starts'], ['again,']], [['from'], ['zero', 'r']]],
  idm: [[["That's"], ['why'], ['people'], ['use'], ['IDM', 'g']], [['Internet', 'g'], ['Download', 'g'], ['Manager', 'g']], [['It'], ['splits'], ['one'], ['file'], ['into'], ['parts,', 'g']], [['so'], ['it'], ['downloads'], ['faster', 'g']]],
  pay: [[['But'], ['after'], ['30 days,', 'r']], [['you'], ['have'], ['to'], ['pay', 'r']]],
  turn: [[['Now'], ['look'], ['at'], ['this', 'g']], [['It'], ['does'], ['the'], ['same'], ['job,']], [['for'], ['free', 'g']]],
  lanes: [[['One'], ['file'], ['becomes'], ['32', 'g'], ['parts,', 'g']], [['all'], ['downloading'], ['together']]],
  real: [[['This'], ['is'], ['the'], ['real app', 'g']], [['You'], ['can'], ['watch'], ['every part', 'g']]],
  take: [[['Click'], ['download'], ['in'], ['Chrome,', 'g']], [['and'], ['it'], ['catches', 'g'], ['the'], ['file']]],
  drop: [[['But'], ["here's"], ['the'], ['best part', 'g']], [['If'], ['your'], ['Wi-Fi', 'r'], ['drops', 'r']], [['at'], ['94%,', '', 2]], [['it'], ['continues', 'g'], ['from'], ['there']]],
  video: [[['It'], ['saves'], ['videos', 'g'], ['too,']], [['or'], ['just'], ['the'], ['sound', 'g']]],
  price: [[['Windows,']], [['Mac,']], [['or'], ['Linux,']], [['with'], ['zero ads', 'g']]],
  name: [[['But'], ["what's"], ['the'], ['app'], ['called?', 'g']]],
  cta: [[['Comment'], ['"APP"', 'g']], [['and'], ["I'll"], ['send'], ['you'], ['the'], ['link', 'g']], [['Send'], ['this'], ['to'], ['a'], ['friend', 'g']], [['still'], ['paying'], ['for'], ['IDM,', 'r']], [['and'], ['follow'], ['@thelinuxdev', 'g', 3]]],
};
const NOTES = { lanes: [3, 'Up to 32. Helps most when a site limits speed'], drop: [12, 'If the website allows it'] };
const chunks = [];
for (const l of TL.lines) { let i = 0; TX[l.id].forEach((ws) => { const el = document.createElement('div'); el.className = 'chunk'; const spans = ws.map(([w, st, n = w.split(' ').length]) => { const e = document.createElement('span'); e.textContent = w; if (st) e.className = st; el.append(e); const t = at(l.id, i); i += n; return { e, t }; }); $('#text').append(el); chunks.push({ el, spans, t: spans[0].t - .06 }); }); if (i !== l.words.length) throw new Error('words of ' + l.id + ': ' + i); }
chunks[0].t = -1; chunks.forEach((c, i) => { c.end = chunks[i + 1]?.t ?? 1e9; });

SC.sort((a, b) => a.start - b.start);
window.renderAt = (t) => {
  const n = SC.findLastIndex((s) => t >= s.start), cur = SC[n]; shake = 0;
  SC.forEach((s, i) => { s.g.visible = i === n; if (i === n) { s.tick(t); s.g.position.x = n ? 4.5 * (1 - out(seg(t, s.start, .3))) : 0; } });
  backdrop(t, cur.id); cam.position.set(shake, 1.6, 22.2); cam.lookAt(shake * .6, .62, 0); $('#text').style.transform = `translateX(${Math.round(-shake * 50)}px)`;
  composer.render(); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  for (const c of chunks) { const on = t >= c.t && t < c.end; c.el.style.display = on ? 'flex' : 'none'; if (on) for (const { e, t: s } of c.spans) { const k = seg(t, s - .06, .1); e.style.opacity = c.t < 0 ? lerp(.35, 1, k) : k; e.style.transform = `translateY(${((1 - out(k)) * 22).toFixed(1)}px)`; } }
  const nt = NOTES[cur.id]; $('#note').textContent = nt?.[1] ?? ''; $('#note').style.opacity = nt ? seg(t, at(cur.id, nt[0]) - .05, .2) : 0; $('#handle').style.opacity = cur.id === 'cta' ? seg(t, at('cta', 18), .3) : 0;
};
window.cover = () => { window.renderAt(at('hook', 6)); $('#text').innerHTML = '<div class="chunk" style="font-size:112px"><span>Download</span><span class="r">died?</span></div>'; $('#text').style.top = '330px'; };
window.renderAt(0); window.ready = true;
