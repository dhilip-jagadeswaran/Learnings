// Pocket Agent V2: midnight-teal & amber 3D stage. App name stays hidden (mystery app).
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

const RED = '#F43F5E', GREEN = '#22C55E', CYAN = '#38BDF8', AMBER = '#F5B82E', TEAL = '#14B8A6';
const PAL = [CYAN, TEAL, GREEN, AMBER];

const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#050a10');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, .1, 100);
const key = new THREE.DirectionalLight('#fff', 1.6); key.position.set(-4, 7, 9); scene.add(key);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(1080, 1920), .36, .5, 1));
composer.addPass(new OutputPass());

const glow = (c, k = 2.0, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), ...o });
const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .65, metalness: .22, ...o });
const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
const box = (w, h, d, r = .12) => new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const group = (p) => { const g = new THREE.Group(); p.add(g); return g; };
const F = (px) => `800 ${px}px Sora`;
const pop = (o, k) => { o.visible = k > 0; o.scale.setScalar(Math.max(.001, k)); };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };

function panel(w, h, px, draw, k = 1) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(k, k, k) }));
  let last;
  m.redraw = (a) => {
    const q = JSON.stringify(a) ?? ''; if (q === last) return; last = q;
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.save();
    c.textBaseline = 'middle'; c.letterSpacing = '-2px'; draw(c, cv.width, cv.height, a); c.restore(); tex.needsUpdate = true;
  };
  return m;
}
const text = (p, s, h, col, w, k = 1) => {
  const m = panel(w, h, 180, (c, W, H, a) => { c.font = F(H * .7); c.fillStyle = col; c.textAlign = 'center'; c.fillText(a, W / 2, H * .53); }, k);
  m.redraw(s); p.add(m); return m;
};

function phone3d(p, w = 2.4, h = 4.5, draw) {
  const g = group(p);
  add(g, box(w + .18, h + .18, .28, .32), mat('#111c29'));
  add(g, box(w + .22, h + .22, .12, .34), glow(CYAN, .55), 0, 0, -.05);
  const scr = panel(w, h, 200, (c, W, H, a) => {
    c.beginPath(); c.roundRect(0, 0, W, H, 42); c.clip();
    c.fillStyle = '#09121d'; c.fillRect(0, 0, W, H);
    rr(c, W / 2 - 55, 18, 110, 18, 9, '#1b2c3f');
    draw(c, W, H, a);
  });
  scr.position.z = .145; g.add(scr); g.show = (a) => scr.redraw(a);
  return g;
}

function monitor3d(p, w = 5.4, h = 3.3, draw) {
  const g = group(p);
  add(g, box(w + .24, h + .24, .22, .2), mat('#141e2b'));
  add(g, box(.5, .9, .18, .08), mat('#1b2838'), 0, -h / 2 - .45, -.05);
  add(g, box(2.1, .14, .6, .06), mat('#1b2838'), 0, -h / 2 - .88, 0);
  const scr = panel(w, h, 200, (c, W, H, a) => {
    c.beginPath(); c.roundRect(0, 0, W, H, 20); c.clip();
    c.fillStyle = '#08101a'; c.fillRect(0, 0, W, H);
    draw(c, W, H, a);
  });
  scr.position.z = .115; g.add(scr); g.show = (a) => scr.redraw(a);
  return g;
}

function sparks(p, n, cols) {
  const bits = Array.from({ length: n }, (_, i) => add(p, box(.1, .1, .1, .02), glow(cols[i % cols.length], 2.2)));
  return (t, t0, x, y, w = 0, pw = 1) => bits.forEach((b, i) => {
    const d = t - t0; b.visible = d > 0 && d < 1.1;
    const a = rnd(i) * 6.283, v = (1.4 + rnd(i + 40) * 4.5) * pw;
    b.position.set(x + (rnd(i + 9) - .5) * w + Math.cos(a) * v * d, y + Math.abs(Math.sin(a)) * v * d * 1.2 - 5 * d * d, .6 + rnd(i + 70) * 2 * d);
    b.scale.setScalar(Math.max(.001, 1.15 - d)); b.rotation.set(d * 8, d * 6, i);
  });
}

// Background moods: distinct midnight-teal / amber / crimson / emerald story arc
const MOOD = {
  hook: ['#0c4a6e', '#134e4a'], dead: ['#9f1239', '#7c2d12'], ask: ['#78350f', '#1e293b'],
  turn: ['#0284c7', '#0d9488'], cmd: ['#0f766e', '#1d4ed8'], live: ['#059669', '#0284c7'],
  risk: ['#9f1239', '#4c0519'], lock: ['#047857', '#0f766e'], call: ['#0369a1', '#b45309'],
  limit: ['#334155', '#0f172a'], name: ['#0d9488', '#0284c7'], cta: ['#0284c7', '#059669']
};
for (const k in MOOD) MOOD[k] = MOOD[k].map((c) => new THREE.Color(c));

const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { t: { value: 0 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: `varying vec2 v; uniform float t; uniform vec3 a, b;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
    void main(){ vec2 p = vec2((v.x - .5) * .5625, v.y - .5);
      float g1 = exp(-dot(p - vec2(-.18 + .05 * sin(t * .5), .28), p - vec2(-.18 + .05 * sin(t * .5), .28)) * 8.);
      float g2 = exp(-dot(p - vec2(.22 + .05 * cos(t * .4), -.24), p - vec2(.22 + .05 * cos(t * .4), -.24)) * 7.);
      vec3 c = mix(vec3(.008, .016, .026), vec3(.01, .024, .036), v.y) + a * g1 * .44 + b * g2 * .48;
      vec2 q = p - vec2(.38, .62); float an = atan(q.y, q.x);
      float ray = pow(.5 + .5 * sin(an * 22. - t * .32), 5.) * .55 + pow(.5 + .5 * sin(an * 13. + t * .2 + 1.1), 7.);
      c += mix(a, b, v.x) * ray * .18 * exp(-length(q) * 1.2);
      gl_FragColor = vec4(c + (h(v * 1000. + fract(t)) - .5) * .003, 1.); }`
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

const dust = Array.from({ length: 65 }, (_, i) => add(scene, new THREE.SphereGeometry(.018 + rnd(i) * .032, 10, 8), glow('#bae6fd', .45 + rnd(i + 3) * .6, { transparent: true, opacity: .22 + rnd(i + 8) * .45 })));
function backdrop(t, id) {
  const feel = id === 'hook' && t > at('hook', 3) ? 'dead' : id;
  const m = MOOD[feel], prevId = feel === 'dead' ? 'hook' : id === 'hook' ? 'hook' : id === 'ask' ? 'dead' : SC[SC.findIndex((s) => s.id === id) - 1].id;
  const since = feel === 'dead' ? t - at('hook', 3) : t - line(id).start + .1;
  const e = io(clamp(since / (feel === 'dead' ? .22 : .55)));
  sky.material.uniforms.t.value = t;
  sky.material.uniforms.a.value.copy(MOOD[prevId][0]).lerp(m[0], e);
  sky.material.uniforms.b.value.copy(MOOD[prevId][1]).lerp(m[1], e);
  dust.forEach((o, i) => {
    const sp = .1 + rnd(i + 20) * .28;
    o.position.set((rnd(i + 11) - .5) * 9 + Math.sin(t * .55 + i) * .25, ((rnd(i + 12) * 13 + t * sp) % 13) - 5.8, -5 + rnd(i + 13) * 4);
  });
}

const SC = [];
const define = (id, build) => { const g = group(scene), start = id === 'hook' ? 0 : line(id).start - .1; SC.push({ id, g, start, tick: build(g, start) }); };
let shake = 0;

// 1. HOOK: 2:00:00 clock races up while AI sits stuck on "Allow this change?"
define('hook', (g) => {
  const hit = at('hook', 3), stuck = at('hook', 6), sp = sparks(g, 40, [RED, AMBER, '#fff']);
  const mon = monitor3d(g, 5.6, 3.4, (c, W, H, { mins, red, blink }) => {
    c.fillStyle = red ? '#1c0810' : '#091522'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#142233'; c.fillRect(0, 0, W, 64);
    c.font = F(32); c.fillStyle = '#94a3b8'; c.fillText('AI CODING AGENT', 36, 34);
    const hh = String(Math.floor(mins / 60)).padStart(2, '0'), mm = String(mins % 60).padStart(2, '0');
    c.font = F(190); c.textAlign = 'center'; c.fillStyle = red ? '#fda4af' : '#fff';
    c.fillText(`${hh}:${mm}:00`, W / 2, 235);
    rr(c, 90, 380, W - 180, 170, 26, red ? '#4c0519' : '#13263a');
    c.font = F(52); c.fillStyle = blink ? AMBER : '#fff'; c.fillText('Allow this change?', W / 2, 445);
    rr(c, W / 2 - 140, 490, 280, 56, 28, red ? RED : GREEN);
    c.font = F(34); c.fillStyle = '#041019'; c.fillText('WAITING...', W / 2, 519);
  });
  return (t) => {
    const red = t >= hit, mins = Math.round(lerp(5, 120, out(seg(t, 0, hit + .35))));
    mon.show({ mins, red, blink: Math.floor(t * 5) % 2 });
    mon.position.set(0, -.3, 0); mon.rotation.set(.05, Math.sin(t * 1.4) * .08, wob(t, hit, .05, 8, 6));
    mon.scale.setScalar(1 + .05 * seg(t, 0, hit) + wob(t, stuck, .05, 6, 7));
    sp(t, hit, 0, -.3, 3.2, .9); shake = wob(t, hit, .2, 11, 6);
  };
});

// 2. ASK: Empty desk, YES button pulses urgently, nobody taps
define('ask', (g, t0) => {
  const yes = at('ask', 3), desk = at('ask', 9);
  const btn = group(g);
  add(btn, box(4.2, 1.5, .45, .35), glow(AMBER, 1.35));
  text(btn, 'YES · ALLOW', .9, '#09121d', 3.9).position.z = .24;
  const tag = group(g);
  add(tag, box(4.6, 1.0, .2, .25), mat('#1e293b'));
  text(tag, 'Desk: Empty', .72, '#fda4af', 4.3).position.z = .12;
  return (t) => {
    const pulse = 1 + .08 * Math.sin(t * 9);
    pop(btn, back(seg(t, t0, .35)) * pulse);
    btn.position.set(0, .65, .2); btn.rotation.set(.12, Math.sin(t * 2) * .15, 0);
    pop(tag, back(seg(t, yes + .25, .3))); tag.position.set(0, -1.65, .3);
    tag.rotation.z = wob(t, desk, .06, 7, 7); shake = 0;
  };
});

// 3. TURN: YES button detaches and lands inside the Pocket Phone
define('turn', (g, t0) => {
  const btnT = at('turn', 3), pockT = at('turn', 7), sp = sparks(g, 36, PAL);
  const ph = phone3d(g, 2.5, 4.7, (c, W, H, { landed }) => {
    c.font = F(40); c.textAlign = 'center'; c.fillStyle = '#94a3b8'; c.fillText('POCKET REMOTE', W / 2, 110);
    c.font = F(36); c.fillStyle = '#e2e8f0'; c.fillText('Allow this change?', W / 2, 340);
    if (landed) {
      rr(c, 55, 460, W - 110, 140, 34, GREEN);
      c.font = F(64); c.fillStyle = '#04121f'; c.fillText('YES', W / 2, 532);
    }
  });
  const fly = group(g);
  add(fly, box(2.4, .95, .3, .24), glow(GREEN, 1.5));
  text(fly, 'YES', .72, '#04121f', 2.2).position.z = .16;
  return (t) => {
    const k = io(seg(t, btnT, pockT - btnT + .15)), landed = k >= .95;
    ph.show({ landed }); pop(ph, back(seg(t, t0, .4)));
    ph.position.set(0, -.35, 0); ph.rotation.set(.08, lerp(-.6, -.12, out(seg(t, t0, .6))) + wob(t, pockT, .15, 5, 6), 0);
    fly.visible = !landed;
    fly.position.set(lerp(-3.2, 0, k), lerp(1.5, -.45, k) + Math.sin(k * Math.PI) * 1.1, lerp(1.8, .35, k));
    fly.scale.setScalar(lerp(1.15, .75, k)); fly.rotation.z = lerp(.3, 0, k);
    sp(t, pockT, 0, -.4, 1.2, .9); shake = wob(t, pockT, .1, 10, 7);
  };
});

// 4. CMD: One command types (name hidden), 3D QR tiles fly together, laser scans
define('cmd', (g, t0) => {
  const cmdT = at('cmd', 3), qrT = at('cmd', 7), scanT = at('cmd', 9);
  const term = monitor3d(g, 5.5, 2.2, (c, W, H, { n }) => {
    c.fillStyle = '#07111a'; c.fillRect(0, 0, W, H);
    const full = '$ **** pair --remote';
    c.font = F(56); c.fillStyle = CYAN; c.fillText(full.slice(0, n), 46, H / 2);
  });
  const qr = group(g);
  add(qr, box(2.9, 2.9, .18, .22), mat('#f8fafc'));
  const cells = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (rnd(r * 13 + c * 7) > .42 || (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2)) {
      const m = add(qr, box(.3, .3, .12, .03), mat('#09121d'));
      m.tx = (c - 3) * .35; m.ty = (3 - r) * .35; cells.push(m);
    }
  }
  const beam = add(qr, box(2.7, .08, .12, .03), glow(CYAN, 2.5), 0, 0, .18);
  return (t) => {
    const k = out(seg(t, qrT - .1, .5));
    term.show({ n: Math.floor(lerp(2, 20, seg(t, cmdT - .2, 1.0))) });
    term.position.set(0, lerp(0, 1.15, k), 0); term.rotation.y = .08 - .1 * seg(t, t0, 3);
    pop(qr, back(seg(t, qrT - .1, .4))); qr.position.set(0, -1.65, .3); qr.rotation.y = Math.sin(t * 2) * .12;
    cells.forEach((m, i) => {
      const u = out(seg(t, qrT - .05 + (i % 8) * .03, .35));
      m.position.set(lerp(m.tx * 2.5, m.tx, u), lerp(m.ty * 2.5, m.ty, u), lerp(1.5, .12, u));
    });
    const sc = seg(t, scanT - .1, .75); beam.visible = sc > 0 && sc < 1; beam.position.y = lerp(1.2, -1.2, sc);
  };
});

// 5. LIVE: Monitor + Phone side by side, synced live, tap YES -> green pulse
define('live', (g, t0) => {
  const liveT = at('live', 6), sp = sparks(g, 30, [GREEN, CYAN]);
  const mon = monitor3d(g, 3.6, 2.6, (c, W, H, { ok }) => {
    c.font = F(36); c.fillStyle = ok ? GREEN : AMBER; c.fillText(ok ? '> Running tests...' : '> Waiting for YES', 34, 90);
    for (let i = 0; i < 4; i++) rr(c, 34, 150 + i * 68, (ok ? 460 : 280) - i * 40, 26, 12, ok ? '#15803d' : '#1e293b');
  });
  const ph = phone3d(g, 2.0, 3.7, (c, W, H, { ok }) => {
    c.font = F(34); c.textAlign = 'center'; c.fillStyle = ok ? GREEN : AMBER; c.fillText(ok ? 'APPROVED' : 'LIVE', W / 2, 130);
    rr(c, 38, 220, W - 76, 110, 26, ok ? GREEN : CYAN);
    c.font = F(48); c.fillStyle = '#04121f'; c.fillText(ok ? 'DONE' : 'YES', W / 2, 276);
  });
  const link = add(g, new THREE.CylinderGeometry(.04, .04, 2.6, 10), glow(GREEN, 2.2)); link.rotation.z = Math.PI / 2;
  return (t) => {
    const ok = t >= liveT; mon.show({ ok }); ph.show({ ok });
    const k = out(seg(t, t0, .45));
    mon.position.set(lerp(-3.5, -1.35, k), .4, 0); mon.rotation.y = .22;
    ph.position.set(lerp(3.5, 1.75, k), -.45, .5); ph.rotation.y = -.22;
    link.visible = k > .6; link.position.set(.2, 0, .2); link.scale.y = out(seg(t, t0 + .3, .4));
    sp(t, liveT, 1.75, -.45, .8, .8); shake = wob(t, liveT, .08, 9, 8);
  };
});

// 6. RISK: Red alert, glowing 3D Eye opens over the connection
define('risk', (g, t0) => {
  const strT = at('risk', 4);
  const eye = group(g);
  add(eye, new THREE.TorusGeometry(1.5, .14, 16, 60), glow(RED, 2.2));
  const iris = add(eye, new THREE.SphereGeometry(.72, 28, 20), glow(RED, 1.8));
  const pupil = add(eye, new THREE.SphereGeometry(.34, 20, 16), mat('#050509')); pupil.position.z = .55;
  const tag = group(g); add(tag, box(4.6, 1.0, .2, .24), mat('#3f0a17')); text(tag, 'RELAY IN MIDDLE?', .66, '#fda4af', 4.3).position.z = .12;
  return (t) => {
    const open = out(seg(t, t0, .35));
    eye.position.set(0, .5, 0); eye.scale.set(open, Math.max(.08, open * .72), open);
    iris.position.x = Math.sin(t * 3.5) * .35; pupil.position.x = iris.position.x;
    pop(tag, back(seg(t, strT - .1, .3))); tag.position.set(0, -1.85, .3);
    shake = wob(t, strT, .12, 11, 7);
  };
});

// 7. LOCK: Encrypted emerald TLS tunnel — relay sees only scrambled bytes
define('lock', (g, t0) => {
  const encT = at('lock', 3), scrT = at('lock', 11);
  const tube = add(g, new THREE.CylinderGeometry(.95, .95, 5.4, 28, 1, true), glow(GREEN, .7, { transparent: true, opacity: .35, side: THREE.DoubleSide }));
  tube.rotation.z = Math.PI / 2;
  const relay = group(g);
  add(relay, box(2.5, 1.3, .28, .25), mat('#0d261e'));
  const scr = panel(2.3, 1.1, 180, (c, W, H, s) => { c.font = F(72); c.textAlign = 'center'; c.fillStyle = '#5DFFC0'; c.fillText(s, W / 2, H * .53); });
  scr.position.z = .16; relay.add(scr);
  const pkts = Array.from({ length: 8 }, (_, i) => add(g, box(.28, .28, .28, .06), glow(i % 2 ? GREEN : CYAN, 2.2)));
  return (t) => {
    tube.scale.y = out(seg(t, t0, .45)); tube.position.set(0, .2, 0); tube.rotation.x = t * .7;
    pop(relay, back(seg(t, encT, .35))); relay.position.set(0, -1.55, .4);
    const chars = '#9$X!@7K%Q2Z'; const q = Math.floor(t * 14);
    scr.redraw(Array.from({ length: 6 }, (_, i) => chars[Math.floor(rnd(q + i * 19) * chars.length)]).join(''));
    pkts.forEach((p, i) => { const u = ((t - t0) * .55 + i / 8) % 1; p.position.set(lerp(-2.6, 2.6, u), .2 + Math.sin(u * 12 + i) * .25, .2); p.rotation.set(t * 3, t * 2, i); });
    shake = wob(t, scrT, .06, 9, 8);
  };
});

// 8. CALL: Phone rings, circular AI voice waveform pulses out
define('call', (g, t0) => {
  const callT = at('call', 6), talkT = at('call', 11);
  const ph = phone3d(g, 2.3, 4.3, (c, W, H, { on }) => {
    c.font = F(40); c.textAlign = 'center'; c.fillStyle = CYAN; c.fillText(on ? 'AI SPEAKING' : 'CALLING AI...', W / 2, 130);
    c.beginPath(); c.arc(W / 2, 420, 120, 0, 7); c.fillStyle = on ? '#0e7490' : '#1e293b'; c.fill();
    c.font = F(72); c.fillStyle = '#fff'; c.fillText('AI', W / 2, 425);
  });
  const rings = Array.from({ length: 4 }, (_, i) => add(g, new THREE.TorusGeometry(1.5 + i * .45, .045, 10, 64), glow(i % 2 ? CYAN : AMBER, 1.8)));
  return (t) => {
    const on = t >= talkT - .2; ph.show({ on });
    pop(ph, back(seg(t, t0, .4))); ph.position.set(0, -.25, .2);
    ph.rotation.set(.05, Math.sin(t * 1.5) * .12, wob(t, callT, .09, 12, 4));
    rings.forEach((r, i) => {
      const k = seg(t, callT + i * .1, .5);
      r.visible = k > 0; r.position.set(0, -.25, -.3 - i * .15);
      r.scale.setScalar(k * (1 + .14 * Math.sin(t * 8 - i * 1.1)));
    });
  };
});

// 9. LIMIT: Plug pulled -> dark, plug in -> online
define('limit', (g, t0) => {
  const onT = at('limit', 6);
  const mon = monitor3d(g, 4.6, 2.8, (c, W, H, { lit }) => {
    c.fillStyle = lit ? '#082f49' : '#05070b'; c.fillRect(0, 0, W, H);
    c.font = F(76); c.textAlign = 'center'; c.fillStyle = lit ? GREEN : '#64748b';
    c.fillText(lit ? 'PC: ONLINE' : 'PC: SLEEPING', W / 2, H / 2);
  });
  const badge = group(g); add(badge, box(4.2, .95, .2, .25), mat('#0f172a'));
  const bl = text(badge, 'Keep PC on', .72, AMBER, 4.0); bl.position.z = .12;
  return (t) => {
    const lit = t >= onT - .1; mon.show({ lit });
    mon.position.set(0, .35, 0); mon.rotation.y = Math.sin(t * 1.6) * .1;
    pop(badge, back(seg(t, t0 + .15, .35))); badge.position.set(0, -1.85, .3);
    shake = wob(t, onT, .09, 10, 7);
  };
});

// 10. NAME: Mystery glowing badge + scrambling ? slots
define('name', (g, t0) => {
  const qT = at('name', 5);
  const badge = group(g);
  add(badge, box(2.2, 2.2, 2.2, .22), new THREE.MeshPhysicalMaterial({ color: '#0c2a3a', roughness: .12, clearcoat: 1, transparent: true, opacity: .85 }));
  add(badge, new THREE.TorusGeometry(1.75, .045, 10, 64), glow(CYAN, 2.0));
  for (const r of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) { const h = group(badge); h.rotation.y = r; text(h, '?', 1.8, '#fff', 1.7).position.z = 1.14; }
  const slots = Array.from({ length: 6 }, (_, i) => {
    const s = group(g); s.position.set((i - 2.5) * 1.02, -2.0, .3);
    add(s, box(.92, 1.15, .2, .16), mat('#111c29'));
    const l = panel(.86, 1.05, 180, (c, W, H, a) => { c.font = F(125); c.textAlign = 'center'; c.fillStyle = a === '?' ? CYAN : '#64748b'; c.fillText(a, W / 2, H * .53); });
    l.position.z = .12; s.add(l); return { s, l };
  });
  return (t) => {
    badge.position.set(0, .6 + Math.sin(t * 2) * .07, 0); badge.rotation.set(.25, -.4 + (t - t0) * 1.3, 0);
    slots.forEach(({ s, l }, i) => {
      pop(s, back(seg(t, t0 + .08 + i * .06, .3)));
      const stop = qT + .15 + i * .08;
      l.redraw(t > stop ? '?' : 'ABCDEFGHKLMNOPRSTVWX'[Math.floor(rnd(Math.floor(t * 16) + i * 29) * 20)]);
      s.rotation.x = wob(t, stop, .45, 3, 6);
    });
  };
});

// 11. CTA: Comment "POCKET", DM cards arrive, Follow @thelinuxdev
define('cta', (g, t0) => {
  const word = at('cta', 1), send = at('cta', 4), setup = at('cta', 7), fr = at('cta', 12), fw = at('cta', 18) - .1, tap = at('cta', 20) + .2, sent = word + .55;
  const com = group(g); add(com, box(5.7, 1.7, .24, .5), mat('#111c29'));
  const tx = panel(5.4, 1.5, 180, (c, W, H, a) => {
    if (!a.n) { c.font = F(82); c.fillStyle = '#64748b'; c.fillText('Add a comment', 50, H * .53); return; }
    c.font = F(165); c.fillStyle = '#fff'; const s = 'POCKET'.slice(0, a.n); c.fillText(s, 50, H * .54);
    if (a.c) rr(c, 66 + c.measureText(s).width, H * .22, 12, H * .56, 6, CYAN);
  }); tx.position.z = .14; com.add(tx);
  const dm = [['Setup commands', setup, GREEN], ['App + guide links', fr, CYAN]].map(([s, w, c], i) => {
    const d = group(g); add(d, box(4.8, 1.05, .2, .35), mat('#0f293a'));
    const p = panel(4.6, .95, 180, (k, W, H) => {
      k.beginPath(); k.arc(76, H / 2, 38, 0, 7); k.fillStyle = c; k.fill();
      k.font = F(74); k.fillStyle = '#fff'; k.fillText(s, 140, H * .53);
    }); p.redraw(); p.position.z = .12; d.add(p); return { d, w, i };
  });
  const fol = group(g), base = add(fol, box(5.3, 1.45, .3, .6), glow(CYAN, .95));
  const fl = panel(5, 1.3, 180, (c, W, H, a) => { c.font = F(130); c.textAlign = 'center'; c.fillStyle = '#04121f'; c.fillText(a, W / 2, H * .53); });
  fl.position.z = .17; fol.add(fl); const sp = sparks(g, 36, PAL);
  return (t) => {
    const o = io(seg(t, fw - .15, .3));
    com.visible = o < 1; com.position.set(-7 * o, 1.2, 0); com.scale.setScalar(Math.max(.001, out(seg(t, t0, .3))));
    tx.redraw({ n: Math.floor(clamp((t - word + .1) / .42) * 6), c: Math.floor(t * 3.4) % 2 });
    dm.forEach(({ d, w, i }) => { pop(d, back(seg(t, w - .15, .32)) * (1 - o)); d.position.set(-.3 - 7 * o, -.75 - i * 1.25, .2); });
    pop(fol, back(seg(t, fw, .35)) * (1 - .1 * Math.exp(-Math.abs(t - tap) * 14))); fol.position.set(0, -.3, .3);
    fl.redraw(t < tap ? 'Follow' : 'Following'); base.material.color.set(t < tap ? CYAN : GREEN).multiplyScalar(.95);
    sp(t, tap, 0, -.3, 3, .8);
  };
});

// Word-synced captions
const TX = {
  hook: [[['Your'], ['AI'], ['just'], ['wasted', 'r']], [['2 hours,', 'r', 2], ['stuck', 'r']], [['on'], ['one'], ['question!', 'r']]],
  ask: [[['It'], ['needed'], ['one'], ['yes.', 'g']], [['You'], ['were'], ['not'], ['at'], ['your'], ['desk.', 'r']]],
  turn: [[['So'], ['put'], ['that'], ['yes', 'g'], ['button', 'g']], [['in'], ['your'], ['pocket.', 'g']]],
  cmd: [[['On'], ['your'], ['computer,']], [['run'], ['one'], ['command.', 'g']], [['A'], ['code', 'g'], ['appears.']], [['Scan'], ['it.', 'g']]],
  live: [[['There'], ['it'], ['is.', 'g']], [['The'], ['same'], ['session,', 'g']], [['live'], ['on'], ['your'], ['phone.', 'g']]],
  risk: [[['But'], ['wait.', 'r']], [['Can'], ['a'], ['stranger', 'r']], [['read'], ['your'], ['code', 'r'], ['now?']]],
  lock: [[['The'], ['connection'], ['is'], ['encrypted.', 'g']], [['The'], ['relay'], ['in'], ['the'], ['middle']], [['only'], ['sees'], ['scrambled', 'g'], ['data.', 'g']]],
  call: [[['Now'], ['the'], ['strange'], ['part.', 'g']], [['You'], ['can'], ['call', 'g'], ['your'], ['AI,']], [['and'], ['it'], ['talks', 'g'], ['back.', 'g']]],
  limit: [[['One'], ['catch:', 'r']], [['your'], ['computer'], ['must'], ['stay'], ['on.', 'g']]],
  name: [[["It's"], ['free,', 'g'], ['and'], ['open'], ['source.', 'g']], [['So'], ['what'], ['is'], ['it?', 'g']]],
  cta: [[['Comment'], ['"POCKET",', 'g']], [['and'], ["I'll"], ['send'], ['you'], ['the'], ['setup.', 'g']], [['Send'], ['this'], ['to'], ['a'], ['friend', 'g']], [['who'], ['codes'], ['with'], ['AI,']], [['and'], ['follow'], ['@thelinuxdev', 'g', 3]]],
};
const NOTES = { cmd: [3, 'Install the tool + phone app first'], limit: [2, 'Phone is only the remote'] };

const chunks = [];
for (const l of TL.lines) {
  let i = 0;
  TX[l.id].forEach((ws) => {
    const el = document.createElement('div'); el.className = 'chunk';
    const spans = ws.map(([w, st, n = w.split(' ').length]) => {
      const e = document.createElement('span'); e.textContent = w; if (st) e.className = st;
      el.append(e); const t = at(l.id, i); i += n; return { e, t };
    });
    $('#text').append(el); chunks.push({ el, spans, t: spans[0].t - .06 });
  });
  if (i !== l.words.length) throw new Error('words of ' + l.id + ': ' + i + ' vs ' + l.words.length);
}
chunks[0].t = -1; chunks.forEach((c, i) => { c.end = chunks[i + 1]?.t ?? 1e9; });

SC.sort((a, b) => a.start - b.start);
window.renderAt = (t) => {
  const n = SC.findLastIndex((s) => t >= s.start), cur = SC[n]; shake = 0;
  SC.forEach((s, i) => { s.g.visible = i === n; if (i === n) { s.tick(t); s.g.position.x = n ? 4.5 * (1 - out(seg(t, s.start, .3))) : 0; } });
  backdrop(t, cur.id); cam.position.set(shake, 1.5, 22.2); cam.lookAt(shake * .6, .55, 0);
  $('#text').style.transform = `translateX(${Math.round(-shake * 50)}px)`;
  composer.render(); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  for (const c of chunks) {
    const on = t >= c.t && t < c.end; c.el.style.display = on ? 'flex' : 'none';
    if (on) for (const { e, t: s } of c.spans) {
      const k = seg(t, s - .06, .1);
      e.style.opacity = c.t < 0 ? lerp(.35, 1, k) : k;
      e.style.transform = `translateY(${((1 - out(k)) * 22).toFixed(1)}px)`;
    }
  }
  const nt = NOTES[cur.id]; $('#note').textContent = nt?.[1] ?? ''; $('#note').style.opacity = nt ? seg(t, at(cur.id, nt[0]) - .05, .2) : 0;
  $('#handle').style.opacity = cur.id === 'cta' ? seg(t, at('cta', 18), .3) : 0;
};
window.cover = () => {
  window.renderAt(at('turn', 7));
  $('#text').innerHTML = '<div class="chunk" style="font-size:108px"><span>Steer AI</span><span class="g">from phone?</span></div>';
  $('#text').style.top = '320px';
};
window.renderAt(0); window.ready = true;
