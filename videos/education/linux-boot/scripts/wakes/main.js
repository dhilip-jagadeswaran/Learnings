// "The Machine Wakes Up": window.renderAt(t) draws the frame for time t, nothing else keeps state.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildCity, COLORS, CENTERS, DISK, RECT, V, clamp01, ease } from './city.js';
import { loginScreen, panels } from './screens.js';

const W = 1080, H = 1920, FOV = 26;
const lerp = THREE.MathUtils.lerp;
const $ = (q) => document.querySelector(q);

const tl = await (await fetch('/timeline.json')).json();
const st = Object.fromEntries(tl.stations.map((s) => [s.id, s]));
const order = tl.stations.map((s) => s.id);
const dur = (id) => st[id].end - st[id].start;

await Promise.all(['800 90px Sora', '800 50px Inter', '700 30px Inter', '500 30px Inter', '700 30px "JetBrains Mono"', '500 30px "JetBrains Mono"']
  .map((f) => document.fonts.load(f)));

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b0512');
const camera = new THREE.PerspectiveCamera(FOV, W / H, 2, 900);
scene.add(new THREE.HemisphereLight('#b9a4ff', '#1a0822', 0.85));
const sun = new THREE.DirectionalLight('#ffe9dd', 1.15); sun.position.set(-20, 40, 25); scene.add(sun);
const city = buildCity(scene);

const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,224,150,.65)'); r.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const sprite = () => new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthTest: false, transparent: true }));
const spark = new THREE.Group();
spark.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.55, 1.2) })));
const halo = sprite(); halo.material.opacity = 0.7; spark.add(halo);
const sparkLight = new THREE.PointLight('#ffd58a', 9, 14, 1.6); spark.add(sparkLight);
scene.add(spark);
const trail = Array.from({ length: 22 }, () => { const s = sprite(); scene.add(s); return s; });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
ring.rotation.x = -Math.PI / 2; scene.add(ring);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.34, 0.35, 0.86);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- the spark (baton): which district owns the CPU ----------
const at = (c, x, y, z) => c.clone().add(V(x, y, z));
const HOLD = {
  power: at(CENTERS[0], 0, 3.6, 0), uefi: at(CENTERS[1], 0, 6.0, 0), esp: at(CENTERS[1], 0.7, 4.3, 2.5), grub: at(CENTERS[2], 0, 3.4, 0),
  kernel: at(CENTERS[3], 0, 12.6, 0), initramfs: at(CENTERS[4], 0, 7.6, 0), switchroot: at(DISK, 0, 8.0, 0),
  systemd: at(CENTERS[5], 0, 6.4, 1.5), login: at(CENTERS[6], 0, 3.0, 3.2),
};
const route = order.filter((id) => HOLD[id]);
const DISTRICT = { power: 0, uefi: 1, esp: 1, grub: 2, kernel: 3, initramfs: 4, switchroot: 4, systemd: 5, login: 6 };
const travel = (id) => Math.min(0.85, dur(id) * 0.4);
// 0..1 while the spark leaves station id for the next one
const handoff = (t, id) => (id === 'login' ? 0 : clamp01((t - (st[id].end - travel(id))) / travel(id)));
const sparkAt = (t) => {
  let i = 0;
  while (i < route.length - 1 && t >= st[route[i]].end) i++;
  const id = route[i], here = HOLD[id];
  const u = handoff(t, id);
  const p = here.clone();
  if (u > 0 && i < route.length - 1) {
    const k = ease(u);
    p.lerp(HOLD[route[i + 1]], k); p.y += Math.sin(Math.PI * k) * 4.5;
  } else p.y += Math.sin(t * 4) * 0.18;
  return p;
};

// ---------- camera ----------
// shot: [fraction of station, targetX, targetY, targetZ, distance, azimuth deg, elevation deg, screen y of target]
const C = CENTERS;
const NEAR = 0.83; // closer = bigger landmarks on a phone
const s3 = (c, f, x, y, z, d, az, el, sy = 940) => [f, c.x + x, y, c.z + z, d * NEAR, az, el, sy];
const SHOTS = {
  power: [s3(C[0], 0, 0, 2.0, 0, 52, 30, 34)],
  uefi: [s3(C[1], 0, 0, 1.5, 0, 66, 34, 40, 960), s3(C[1], 0.56, 0, 1.5, 0, 74, 18, 46, 1150)],
  esp: [s3(C[1], 0, 1.4, 1.4, 2.0, 46, -28, 38, 950), s3(C[1], 0.6, 0.6, 1.2, 2.2, 56, -14, 44, 950)],
  grub: [s3(C[2], 0, 0, 1.4, -0.5, 68, 14, 46, 1200), s3(C[2], 0.5, 0, 1.6, 0.6, 62, -16, 44, 950)],
  kernel: [s3(C[3], 0, 0, 2.6, 0, 48, 28, 28, 940), s3(C[3], 0.3, 0, 5.6, 0, 74, -22, 30, 960), s3(C[3], 0.68, 0, 5.0, 0, 82, -8, 32, 1150)],
  switchroot: [[0, 13, 3.0, -17, 66, 20, 38, 960]],
  systemd: [s3(C[5], 0, 0, 2.2, 0, 70, 30, 40, 940), s3(C[5], 0.34, 0, 1.6, -0.6, 82, -6, 52, 960), s3(C[5], 0.62, 0, 1.6, -0.6, 88, -20, 46, 1160)],
  login: [s3(C[6], 0, 0, 4.0, 1.0, 66, 20, 24, 960), s3(C[6], 0.22, 0, 5.0, 1.0, 72, 6, 20, 1215), s3(C[6], 0.56, 0, 5.0, 0, 70, -14, 20, 1215)],
};
const initLines = (tl.lines ?? []).filter((l) => l.station === 'initramfs').map((l) => l.start - st.initramfs.start);
const D4 = dur('initramfs');
const phase = { inside: initLines[Math.max(1, initLines.length - 3)] ?? D4 * 0.22, open: initLines.length > 1 ? initLines.at(-1) : D4 * 0.55 };
phase.bridge = phase.open + (D4 - phase.open) * 0.32;
phase.unlock = phase.open + (D4 - phase.open) * 0.7;
SHOTS.initramfs = [
  [0, 13, 3.0, -17, 66, 22, 36, 960],
  [phase.inside / D4, DISK.x, 3.6, DISK.z + 1, 52, -10, 30, 950],
  [phase.open / D4, C[4].x, 3.2, C[4].z, 44, 24, 34, 960],
  [phase.bridge / D4, 13, 2.0, -16, 62, -28, 44, 950],
  [(phase.unlock - 0.2) / D4, 13, 3.0, -19, 64, -14, 40, 950],
];
const TOP = [0, 0, 0, 0, (RECT.h / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2)), 0, 90, 960];
const beat = (id, re, fallback) => st[id].beats.find((b) => re.test(b.num))?.t ?? st[id].start + fallback * dur(id);
const PULL = st.login.end - 2.45; // camera leaves the gate and goes straight up
const PW = beat('login', /password/i, 0.3) - st.login.start - 0.9; // seconds into the station
const DESK = Math.min(beat('login', /desktop/i, 0.55) - 0.25, PULL - 0.9) - st.login.start;

// absolute keys [time, ...state, transition seconds]
const keys = [];
for (const id of route) {
  for (const s of SHOTS[id]) keys.push([st[id].start + s[0] * dur(id), ...s.slice(1), 0.75]);
  const next = route[route.indexOf(id) + 1];
  if (next) { // teaser: swing toward the next district before leaving
    const last = SHOTS[id].at(-1), nx = SHOTS[next][0];
    keys.push([st[id].end - travel(id), lerp(last[1], nx[1], 0.62), lerp(last[2], nx[2], 0.6), lerp(last[3], nx[3], 0.62),
      Math.max(last[4], nx[4]) * 1.14, lerp(last[5], nx[5], 0.5), lerp(last[6], nx[6], 0.5), 940, travel(id)]);
  }
}
keys.push([PULL, ...TOP.slice(1), 1.45]);
keys.sort((a, b) => a[0] - b[0]);

const drift = (k, t) => {
  const s = k.slice(1, 8), age = Math.max(0, t - k[0]);
  if (s[5] < 89) { s[3] *= 1 - Math.min(0.07, age * 0.016); s[4] += age * 1.5; }
  return s;
};
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const camAtKey = (i, t) => {
  const k = keys[i];
  if (i === 0) return drift(k, t);
  const u = (t - k[0]) / k[8];
  return u >= 1 ? drift(k, t) : mix(camAtKey(i - 1, t), drift(k, t), ease(u));
};
const camState = (t) => {
  if (t < st.rewind.end) { // open: top view; rewind: dive back to the power button
    const u = ease((t - st.rewind.start) / (dur('rewind') * 0.92));
    const home = drift(keys[0], keys[0][0]);
    const a = mix(TOP.slice(1), home, u);
    a[3] = lerp(TOP[4], home[3], 1 - (1 - u) ** 1.7);
    a[1] += Math.sin(Math.PI * u) * 3;
    return a;
  }
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  return camAtKey(i, t);
};

function setCamera(c) {
  const [x, y, z, d, az, el, sy] = c;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-THREE.MathUtils.degToRad(el), THREE.MathUtils.degToRad(az), 0, 'YXZ'));
  camera.quaternion.copy(q);
  camera.position.set(x, y, z).add(V(0, 0, d).applyQuaternion(q));
  camera.near = Math.max(2, d * 0.2); camera.far = d * 4 + 100;
  camera.setViewOffset(W, H, 0, 960 - sy, W, H);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

// ---------- which districts are lit ----------
const FIRST = ['power', 'uefi', 'grub', 'kernel', 'initramfs', 'systemd', 'login'];
function progAt(t) {
  if (t < st.rewind.start) return new Array(7).fill(1.3);
  if (t < st.power.start) { // lights go out from the login gate back to the button
    const u = (t - st.rewind.start) / (dur('rewind') * 0.9);
    return FIRST.map((_, d) => 1.3 * (1 - clamp01((u - (6 - d) * 0.09) / 0.4)));
  }
  return FIRST.map((id, d) => {
    const s = t - st[id].start;
    if (id === 'power') return clamp01((s - 0.25) / 0.5) * 1.3;
    if (s >= -0.05) {
      const full = id === 'initramfs' ? 1.0 : Math.min(1.5, dur(id) * 0.45);
      return clamp01((s + 0.05) / full) * 1.3;
    }
    // teaser glimmer while the spark is on its way
    const prev = route[route.indexOf(id) - 1];
    return handoff(t, prev) * 0.16;
  });
}

// ---------- overlay ----------
const RAIL = ['UEFI', 'GRUB', 'Kernel', 'initramfs', 'systemd', 'Login'];
const railColor = COLORS.slice(1);
$('#rail').innerHTML = RAIL.map((n, i) => `<div style="--c:${railColor[i]}">${n}</div>`).join('');
const REAL = {
  uefi: 'UEFI firmware', esp: 'boot partition', grub: 'GRUB boot loader', kernel: 'Linux kernel',
  initramfs: 'initramfs', systemd: 'systemd', login: 'GDM login screen',
};
// at most two callouts per station: [from, to (fractions), anchor, dx, dy, title, note]
const CALL = {
  power: [[0.1, 0.8, at(C[0], 0, 2.2, 0), 210, 150, 'Power button', 'the city is dark']],
  uefi: [[0.08, 0.52, at(C[1], 0, 4.8, -4.6), -40, -130, 'The inspector', 'checks CPU, RAM, disk']],
  esp: [[0.12, 0.49, at(C[1], 0.7, 2.4, 2.5), -210, -250, 'Boot partition', 'small space on the SSD']],
  grub: [[0.68, 0.99, at(C[2], -2.6, 1.6, 3.0), -90, 190, 'Linux itself', 'copied into RAM'],
    [0.82, 0.99, at(C[2], 2.6, 1.5, 3.0), 60, 170, 'Mystery box', 'what is inside?']],
  kernel: [[0.08, 0.36, at(C[3], 1.9, 3.0, 0), 130, -190, 'Packed small', 'it unpacks itself'],
    [0.42, 0.68, at(C[3], 0, 7.6, 1.6), 190, -170, 'In charge now', 'runs the machine']],
  switchroot: [[0.0, 0.7, at(DISK, 0, 3.0, 4.2), 0, 190, 'Disk is open', 'your real Linux is here']],
  systemd: [[0.1, 0.6, at(C[5], 0, 4.4, 1.5), 170, -180, 'The team lead', 'starts everything else'],
    [0.34, 0.6, at(C[5], 0, 0.4, -3), -190, 250, 'Side by side', 'not one at a time']],
  login: [[0.04, PW / dur('login') - 0.02, at(C[6], 0, 2.6, 0), 0, 260, 'The front door', 'still shut']],
};
const initCall = [
  [0.4, phase.inside, at(DISK, 0, 6.8, 1), -260, 210, 'Your disk', 'can Linux read it?'],
  [phase.open + 0.2, phase.bridge, at(C[4], 0, 1.0, 1.8), 0, 190, 'The toolbox', 'a mini system in RAM'],
  [phase.bridge, D4, at(C[4], 0, 0.5, -7), 150, 230, 'Bridge to the disk', 'driver loaded'],
];
CALL.initramfs = initCall.map((c) => [c[0] / D4, c[1] / D4, ...c.slice(2)]);
// [from, to (fractions of station), drawing]
const PANEL = {
  uefi: [[0.58, 0.97, 'firmware']],
  esp: [[0.5, 0.99, 'partition']],
  grub: [[0.02, 0.5, 'grub']],
  kernel: [[0.66, 0.97, 'kernel']],
  systemd: [[0.62, 0.97, 'services']],
  login: [[PW / dur('login'), DESK / dur('login'), 'password'], [DESK / dur('login'), (PULL - st.login.start) / dur('login'), 'desktop']],
};

const stationAt = (t) => tl.stations.find((s) => t < s.end) ?? tl.stations.at(-1);
const words = tl.captions ?? [];
const loginCtx = $('#login').getContext('2d');
const panelCtx = $('#panel canvas').getContext('2d');

const proj = (p) => { const v = p.clone().project(camera); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; };
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; };

function overlay(t, s) {
  const loop = tl.duration - 0.35; // from here the frame equals frame 0
  const inOpen = t < st.off.end, ending = t >= loop;
  const head = ending ? st.open : s;
  const age = ending || s.id === 'open' ? 9 : t - s.start;
  const d = DISTRICT[s.id];
  const accent = d === undefined ? '#ff8a4c' : COLORS[d];
  document.body.style.setProperty('--a', accent);

  const rail = head.rail;
  [...$('#rail').children].forEach((el, i) => { el.className = i < rail ? 'done' : i === rail ? 'now' : ''; });
  const step = $('#step b');
  step.textContent = rail >= 0 && !inOpen && !ending ? `STEP ${rail + 1}/6` : 'LINUX BOOT';

  const onLogin = ending || inOpen;
  show($('#step'), onLogin ? 0 : 1);
  $('#title').style.top = onLogin ? '308px' : '372px';
  $('#cap').style.top = onLogin ? '1350px' : '1310px';
  const [t1, t2] = head.title;
  const title = $('#title');
  title.children[0].textContent = t1; title.children[1].textContent = t2;
  const longest = Math.max(t1.length, t2.length);
  title.style.fontSize = `${longest > 15 ? Math.floor(96 * 15 / longest) : head.id === 'power' || head.id === 'open' ? 104 : 96}px`;
  const inK = ease(age / 0.22);
  show(title, s.id === 'off' ? 0 : inK);
  title.style.transform = `translateY(${(1 - inK) * 24}px)`;

  let real = REAL[s.id];
  if (s.id === 'initramfs' && t - s.start < phase.open) real = undefined; // keep the surprise
  if (ending) real = undefined;
  show($('#real'), real ? ease((t - s.start - (s.id === 'initramfs' ? phase.open : 0.15)) / 0.25) : 0);
  if (real) $('#real .in').innerHTML = `real name:<b>${real}</b>`;

  // captions: word karaoke
  let cap = words.find((c, i) => t >= c.t0 - 0.02 && t < Math.min(c.t1 + 0.35, words[i + 1]?.t0 ?? 1e9));
  if (t < 0.05 || ending) cap = words[0];
  $('#cap').innerHTML = cap ? `<div class="in">${cap.words.map(([w, a], i) => {
    const next = cap.words[i + 1]?.[1] ?? 1e9;
    const cls = ending || t < 0.05 ? (i === 0 ? 'on' : 'later') : t >= a && t < next ? 'on' : t < a ? 'later' : '';
    return `<span class="${cls}">${w}</span>`;
  }).join('')}</div>` : '';

  // panel
  const p = clamp01((t - s.start) / (s.end - s.start));
  const spec = (PANEL[s.id] ?? []).find(([a, b]) => p >= a && p < b);
  const panel = $('#panel');
  if (spec) {
    const [a, b, name] = spec;
    const len = (b - a) * (s.end - s.start), age2 = (p - a) * (s.end - s.start);
    panels[name](panelCtx, clamp01(age2 / (len * 0.85)));
    const k = ease(age2 / 0.25);
    show(panel, k);
    panel.style.transform = `perspective(1400px) rotateX(${(1 - k) * 55}deg) scale(${0.92 + 0.08 * k + 0.02 * clamp01(age2 / len)})`;
  } else show(panel, 0);

  // callouts with leader lines
  let svg = '', html = '';
  for (const [a, b, anchor, dx, dy, head2, note] of CALL[s.id] ?? []) {
    if (p < a || p >= b) continue;
    const k = ease((p - a) * (s.end - s.start) / 0.22);
    const [x, y] = proj(anchor);
    const wBox = Math.max(head2.length * 26, note.length * 17.5) + 64;
    const cx = Math.min(1040 - wBox / 2, Math.max(40 + wBox / 2, x + dx));
    const cy = Math.min(1200, Math.max(spec ? 1110 : 690, y + dy));
    svg += `<g opacity="${k}" stroke="${accent}"><line x1="${x}" y1="${y}" x2="${cx}" y2="${cy}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke-width="5"/></g>`;
    html += `<div class="callout" style="left:${cx - wBox / 2}px;top:${cy - 56}px;width:${wBox}px;opacity:${k};transform:scale(${0.85 + 0.15 * k})"><b>${head2}</b><span>${note}</span></div>`;
  }
  $('#lines').innerHTML = svg; $('#callouts').innerHTML = html;

  // crisp login screen: frame 0, power cut, and the landing of the final pull-up
  const login = $('#login');
  let lo = 0, sy = 1, sx = 1, black = 0, crt = 0;
  if (t < st.off.start) { lo = 1; sx = sy = 1 + 0.025 * t; }
  else if (t < st.off.end) {
    const u = (t - st.off.start) / (st.off.end - st.off.start);
    lo = u < 0.3 ? 1 : 0; sy = Math.max(0.004, 1 - ease(u / 0.3) * 0.996);
    black = u < 0.82 ? 1 : (1 - u) / 0.18;
    crt = u > 0.22 && u < 0.7 ? 1 - ease((u - 0.3) / 0.4) : 0;
  } else if (t > PULL + 1.45) lo = ease((t - PULL - 1.45) / 0.55);
  if (ending) { lo = 1; sx = sy = 1; }
  if (lo > 0) loginScreen(loginCtx, 8);
  show(login, lo); login.style.transform = `scale(${sx},${sy})`;
  show($('#black'), black);
  show($('#crt'), crt); $('#crt').style.transform = `scaleX(${crt})`;
  const rw = s.id === 'rewind' ? (Math.floor(t * 6) % 2 ? 1 : 0.55) * (1 - ease((t - st.rewind.end + 0.4) / 0.4)) : 0;
  show($('#rw'), rw);
  show($('#shade'), 1 - (t > PULL ? ease((t - PULL) / 1.5) * 0.45 : 0));
}

window.renderAt = (t) => {
  t = Math.min(tl.duration - 1e-4, Math.max(0, t));
  const s = stationAt(t);
  const cam = camState(t);
  setCamera(cam);

  const prog = progAt(t);
  const flat = t < st.rewind.end ? 1 - ease((t - st.rewind.start) / 0.9) : ease((t - PULL - 0.35) / 1.0);
  const sp = sparkAt(t);
  const started = t >= st.power.start + 0.2 && flat < 0.3;
  spark.visible = started;
  spark.position.copy(sp);
  halo.scale.setScalar(2.3 + 0.3 * Math.sin(t * 11));
  trail.forEach((tr, i) => {
    const past = t - (i + 1) * 0.022;
    const q = sparkAt(Math.max(st.power.start + 0.2, past));
    tr.visible = started && q.distanceTo(sp) > 0.3;
    tr.position.copy(q); tr.scale.setScalar(1.5 * (1 - i / 24)); tr.material.opacity = 0.4 * (1 - i / 22);
  });
  // arrival burst at every handoff (the small peak)
  ring.visible = false;
  for (const id of route) {
    const a = t - st[id].start;
    if (a >= 0 && a < 0.7 && id !== 'power' || id === 'power' && a >= 0.2 && a < 0.9) {
      const k = id === 'power' ? (a - 0.2) / 0.7 : a / 0.7;
      const h = HOLD[id];
      ring.visible = true; ring.position.set(h.x, 0.9, h.z); ring.scale.setScalar(1 + ease(k) * 10);
      ring.material.opacity = 0.85 * (1 - k); ring.material.color.set(COLORS[DISTRICT[id]]);
    }
  }
  const hops = ['power', 'uefi', 'grub', 'kernel', 'initramfs', 'switchroot', 'systemd'];
  const wire = hops.map((id) => (t < st.power.start ? 0 : ease(handoff(t, id === 'uefi' ? 'esp' : id))));

  city.update({
    t, prog, flat, focus: V(cam[0], 0, cam[2]), camQ: camera.quaternion, camAz: THREE.MathUtils.degToRad(cam[4]), wire, phase,
    T: (id) => (t < st.power.start ? -100 : t - st[id].start),
    p: (id) => (t < st.power.start ? 0 : clamp01((t - st[id].start) / dur(id))),
    handoff: (id) => (t < st.power.start ? 0 : handoff(t, id)),
  });
  bloom.strength = 0.34 * (1 - flat);
  composer.render();
  overlay(t, s);
  return true;
};
window.glInfo = () => {
  const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info');
  return gl.getParameter(e.UNMASKED_RENDERER_WEBGL);
};
window.ready = true;
