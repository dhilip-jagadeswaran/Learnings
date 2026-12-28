// Boot Relay: one world, one camera, one baton. window.renderAt(t) is a pure function of t.
// Pacing rule: eased camera moves of 1.2-1.5 s between held angles with slight drift. Nothing cuts or pops.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PAL, LOOK, MONO, clamp, lerp, ramp, rng, glow, mesh } from './kit.js';
import { builders, HERO_X, HERO_K, HERO_Y } from './stations.js';
import * as UI from './ui.js';
import { drawChart, nodeTimes } from './chart.js';

// ?wide=1 is the 16:9 YouTube cut: same timeline and shots, text on the left, 3D on the right
const WIDE = new URLSearchParams(location.search).has('wide');
const W = WIDE ? 1920 : 1080, H = WIDE ? 1080 : 1920, TALL = 1920; // TALL: the frame height the camera distances were tuned for
document.documentElement.classList.toggle('wide', WIDE);
for (const id of ['gl', 'xfade', 'chart']) Object.assign(document.getElementById(id), { width: W, height: H });
const TITLE_W = WIDE ? 760 : 920;
const FLY = 1.2, HOLD_TEXT = 2.5, ZOOM = 1 / 0.7; // ZOOM: camera distance, for breathing space
const NEAR = { power: 28, uefi: 30, grub: 30, kernel: 30, initramfs: 33, systemd: 31 }; // closest allowed shot, before ZOOM
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }; // gentlest peak speed for camera moves
const TL = await (await fetch('/timeline.json')).json();
// every weight, with the symbols, so no canvas is painted with a fallback font
await Promise.all([...['600', '800', '900'].map((w) => `${w} 40px "Libre Franklin"`), ...['500', '600', '700'].map((w) => `${w} 40px "Cascadia Mono"`)].map((f) => document.fonts.load(f, 'Ag✓✗●▏→◀…')));

// ---- timeline: opening the boot file is the end of step 1, mounting the real disk the end of step 4
const MERGE = { esp: 'uefi', switchroot: 'initramfs', recap: 'login', send: 'login' }; // the recap chart covers the login stop
const seg = Object.fromEntries(TL.stations.map((s) => [s.id, { ...s, beats: [...(s.beats || [])] }]));
for (const [part, into] of Object.entries(MERGE)) if (seg[part]) { seg[into].end = seg[part].end; seg[into].beats.push(...seg[part].beats); }
const stations = TL.stations.filter((s) => !(s.id in MERGE)).map((s) => seg[s.id]);
const at = (t) => stations.find((s) => t >= s.start && t < s.end) || stations[stations.length - 1];
const kOf = (id, t) => clamp((t - seg[id].start) / (seg[id].end - seg[id].start));
// beat name -> seconds after the step starts
const beats = (id) => Object.fromEntries(seg[id].beats.map((b) => [b.num, b.t - seg[id].start]));
const beatT = (id, num, fallback) => seg[id].beats.find((b) => b.num === num)?.t ?? fallback;

const LOGIN_AT = seg.open.login_at ?? TL.lines[1].start; // "So who gets you to this login screen?"
const SEND_AT = TL.stations.flatMap((s) => s.beats || []).find((b) => b.num === 'SEND')?.t ?? TL.duration;
const RECAP = TL.stations.find((s) => s.id === 'recap');
const SENDLINE_AT = TL.lines.at(-1).start; // "Send this to a friend": the chart headline turns into the ask
const NO_TIMES = Array(7).fill(0);
const nodeAt = RECAP && nodeTimes(TL.captions, RECAP.start, Math.min(RECAP.end, SEND_AT));
const NAMED_AT = beatT('grub', 'initramfs', seg.initramfs.start); // no "initramfs" on screen before the voice says it

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(PAL.bg);
scene.fog = new THREE.FogExp2(PAL.bg, 0.008);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(40, W / H, 0.5, 600);
const frameView = () => { // hero centre at y=980: between the chip and the captions; in 16:9 the middle of the right side
  camera.zoom = WIDE ? 1.72 : 1;
  camera.setViewOffset(W, H, WIDE ? -400 : 0, WIDE ? 10 : -20, W, H);
};
frameView();

const hemi = new THREE.HemisphereLight('#9fb4ff', '#0a0612', 0.55); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
scene.add(sun, sun.target);
const rim = new THREE.PointLight('#fff', 170, 40, 2); scene.add(rim);
const rim2 = new THREE.PointLight('#ffd29a', 0, 40, 2); scene.add(rim2);

// ---- world layout
const COLORS = { open: PAL.uefi, off: PAL.uefi, rewind: PAL.uefi, power: PAL.uefi, uefi: PAL.uefi, grub: PAL.grub, kernel: PAL.kernel, initramfs: PAL.initramfs, systemd: PAL.systemd, login: PAL.login };
const ORDER = ['power', 'uefi', 'grub', 'kernel', 'initramfs', 'systemd', 'login'];
const POS = [[0, 0], [0, -22], [8, -44], [0, -66], [-8, -88], [0, -110], [0, -132]].map(([x, z]) => new THREE.Vector3(x, 0, z));
const ST = {};
ORDER.forEach((id, i) => {
  const g = new THREE.Group(); g.position.copy(POS[i]); scene.add(g);
  ST[id] = { g, pos: POS[i], i, ...builders[id](g, beats(id)) };
});

// floor grid + dust, seeded
const backdrop = [];
{
  const grid = new THREE.GridHelper(700, 175, '#1c1c22', '#141418'); grid.position.set(0, -0.7, -80); scene.add(grid);
  const r = rng(7), n = 3500, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([(r() - 0.5) * 110, r() * 34, 40 - r() * 300], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#8f9cd0', size: 0.11, transparent: true, opacity: 0.55, depthWrite: false }));
  grid.material.transparent = true;
  scene.add(dust);
  backdrop.push([grid.material, 1], [dust.material, 0.55]);
}

// the trace that joins the stations, lit behind the baton
const trailPts = [];
POS.forEach((p) => trailPts.push(new THREE.Vector3(p.x, -0.45, p.z + 7), new THREE.Vector3(p.x, -0.45, p.z - 7)));
const railMat = new THREE.ShaderMaterial({
  uniforms: { uF: { value: 1 }, uP: { value: 0 }, uC: { value: new THREE.Color() }, uT: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uP,uT,uF; uniform vec3 uC; varying vec2 v; void main(){ float lit=step(v.x,uP); float pulse=step(.86,fract(v.x*70.-uT*1.0)); vec3 c=mix(vec3(.025,.028,.05), uC*(1.1+pulse*1.8), lit); gl_FragColor=vec4(c*uF,1.); }',
});
scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trailPts, false, 'centripetal'), 900, 0.22, 10), railMat));

// baton: CPU control being handed on
const baton = new THREE.Group(); scene.add(baton);
const batonCore = mesh(new THREE.CapsuleGeometry(0.26, 0.9, 6, 16), glow('#fff2d6', 2.0), 0, 0, 0, baton); batonCore.castShadow = false;
const batonRings = [0.62, 0.9].map((r) => { const m = mesh(new THREE.TorusGeometry(r, 0.04, 8, 48), glow('#ffb020', 1.8), 0, 0, 0, baton); m.castShadow = false; return m; });
baton.add(new THREE.PointLight('#ffb020', 25, 14, 2));
const trail = Array.from({ length: 22 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.3 * (1 - i / 26), 10, 10), glow('#ffb020', 1.9 * (1 - i / 24), { transparent: true, opacity: 1 - i / 24, depthWrite: false }), 0, 0, 0, scene); m.castShadow = false; return m; });

// ---- camera: a few held angles per station (builders give [second, az, el, dist, x, y, z]), eased between
const orbit = (target, azDeg, elDeg, dist) => {
  const a = THREE.MathUtils.degToRad(azDeg), e = THREE.MathUtils.degToRad(elDeg);
  return { target, pos: new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist).add(target) };
};
const mixCam = (a, b, k, lift = 0) => {
  const pos = a.pos.clone().lerp(b.pos, k), target = a.target.clone().lerp(b.target, k);
  const bump = Math.sin(Math.PI * k) * lift; pos.y += bump; pos.z += bump * 0.5;
  return { pos, target };
};
function hold(id, t) {
  const st = ST[id], tl = t - seg[id].start;
  let cur = st.shots[0];
  for (const next of st.shots.slice(1)) {
    const k = smooth((tl - next[0] + 0.4) / 1.5);
    if (k > 0) cur = cur.map((v, j) => lerp(v, next[j], k));
  }
  const [, az, el, dist, x, y, z] = cur;
  const since = clamp(tl, -1, 16);
  return orbit(new THREE.Vector3(x, y, z).add(st.pos), az + since * 0.55, el, Math.max(dist, NEAR[id]) * ZOOM * (1.02 - 0.0025 * since));
}

// how much of the step-6 stop is the PC that cannot find Linux (frame 0, and again after the send-off so the loop closes)
const lostAmount = (t) => (t < seg.open.end ? 1 - smooth((t - LOGIN_AT + 0.2) / 1.45) : smooth((t - SEND_AT - 1.0) / 1.35));
// runs up to 0 at the very end, so the last frame matches the first
const loopClock = (t) => (t < seg.open.end ? t : t - TL.duration);
function loginCam(t) {
  const st = ST.login, sc = st.screen, { wu, hu } = sc.userData, B = beats('login');
  const ppu = Math.min(620 / hu, 940 / wu) / ZOOM;
  const front = orbit(sc.position.clone().add(st.pos), 0, 3, TALL / (2 * Math.tan(THREE.MathUtils.degToRad(20)) * ppu));
  // while the password is typed the camera tilts round to show the keyboard
  const tl = t - seg.login.start, k = t < seg.open.end ? 0 : smooth((tl - B.password + 1.0) / 1.5) * (1 - smooth((tl - B.desktop + 0.6) / 1.5));
  const keys = orbit(new THREE.Vector3(0, 4.4, 1.0).add(st.pos), -18, 19, 30 * ZOOM);
  const screen = mixCam(front, keys, k);
  const c = loopClock(t);
  // the hero shot: no push, only a slow sway
  const lost = orbit(new THREE.Vector3(HERO_X, HERO_Y + 1.35 * HERO_K, 0).add(st.pos), 3 * Math.sin(c * 0.6), 3, 27 * HERO_K);
  return mixCam(screen, lost, lostAmount(t));
}
const camOf = (id, t) => (id === 'login' ? loginCam(t) : hold(id, t));

// which pair of stations the camera is between, and how far (k = 0 while holding)
function travel(t) {
  if (t < seg.power.start) return { from: 'login', to: 'login', k: 0 };
  for (let i = 1; i < ORDER.length; i++) {
    const a = seg[ORDER[i]].start - FLY / 2 + (i === 1 ? 0.3 : 0);
    if (t < a) return { from: ORDER[i - 1], to: ORDER[i - 1], k: 0 };
    if (t < a + FLY) return { from: ORDER[i - 1], to: ORDER[i], k: smooth((t - a) / FLY) };
  }
  return { from: 'login', to: 'login', k: 0 };
}
const cameraFor = ({ from, to, k }, t) => (from === to ? camOf(from, t) : mixCam(camOf(from, t), camOf(to, t), k, 7));

const socketW = (id) => ST[id].socket.clone().add(ST[id].pos);
function batonAt(t) {
  const hop = travel(t + 0.15); // the baton leads, the camera follows
  if (hop.from === hop.to) { const p = socketW(hop.from); p.y += 0.18 * Math.sin(t * 2); return p; }
  const p = socketW(hop.from).lerp(socketW(hop.to), hop.k); p.y += Math.sin(Math.PI * hop.k) * 1.5;
  return p;
}

// ---- post
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), LOOK.bloom, 0.45, LOOK.threshold));
composer.addPass(new OutputPass());

// draws the 3D world as seen on one leg of the journey
function drawWorld(t, leg, screenOff = 0) {
  const cam = cameraFor(leg, t);
  camera.position.copy(cam.pos); camera.lookAt(cam.target); camera.updateMatrixWorld();
  const atLogin = t < seg.power.start && leg.from === 'login';
  for (const id of ORDER) {
    const st = ST[id];
    st.g.visible = id === leg.from || id === leg.to;
    if (!st.g.visible) continue;
    const moving = leg.from !== leg.to;
    const size = !moving ? 1 : id === leg.from ? 1 - smooth((leg.k - 0.2) * 1.7) : smooth((leg.k - 0.2) * 1.7);
    st.g.scale.setScalar(Math.max(0.001, size)); st.g.visible = size > 0.01;
    st.update({ t: Math.max(0, t - seg[id].start), B: beats(id), cold: atLogin, lost: lostAmount(t), clock: loopClock(t), off: screenOff });
  }
  const color = new THREE.Color(COLORS[leg.from === 'login' && atLogin ? 'open' : leg.from]).lerp(new THREE.Color(COLORS[atLogin ? 'open' : leg.to]), leg.k);
  // in the hook the light turns dramatic: warm key from the side, two warm rims, everything else off
  const L = lostAmount(t), mixV = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), L);
  sun.target.position.copy(cam.target); sun.position.copy(cam.target).add(mixV([10, 24, 16], [-15, 11, 13]));
  sun.color.set('#ffffff').lerp(new THREE.Color('#ffbd73'), L); sun.intensity = lerp(2.1, 3.0, L);
  rim.color.copy(color).lerp(new THREE.Color('#ff7a14'), L); rim.position.copy(cam.target).add(mixV([-9, 7, -7], [6, 5, -4].map((v) => v * HERO_K))); rim.intensity = lerp(170, 420 * HERO_K ** 2, L);
  rim2.position.copy(cam.target).add(new THREE.Vector3(-6, 4, -3).multiplyScalar(HERO_K)); rim2.intensity = 230 * HERO_K ** 2 * L;
  hemi.intensity = lerp(0.55, 0.2, L); scene.environmentIntensity = lerp(0.45, 0.16, L);
  for (const [m, o] of backdrop) m.opacity = o * (1 - L);
  railMat.uniforms.uF.value = 1 - L;

  const bp = batonAt(t);
  const clear = (p) => WIDE ? smooth(((p.clone().project(camera).x + 1) / 2 * W - 800) / 120) : smooth(((1 - p.clone().project(camera).y) / 2 * H - 680) / 120);
  baton.position.copy(bp); batonCore.rotation.z = 0.5; batonCore.rotation.y = t * 1.5;
  batonRings[0].rotation.set(t * 1.1, t * 0.7, 0); batonRings[1].rotation.set(Math.PI / 2 + Math.sin(t) * 0.3, t * -0.9, 0);
  const born = smooth((t - seg.power.start - 0.75) / 0.4);
  const size = born * clear(bp) * (t >= SEND_AT ? 1 - lostAmount(t) : 1);
  baton.visible = !atLogin && size > 0.01; baton.scale.setScalar(Math.max(0.001, size));
  trail.forEach((m, i) => { const q = batonAt(t - (i + 1) * 0.02); m.position.copy(q); m.visible = baton.visible && q.distanceTo(bp) > 0.35 && clear(q) > 0.9; });

  let reach = 0;
  for (let i = 1; i < ORDER.length; i++) reach += smooth((t + 0.15 - seg[ORDER[i]].start + FLY / 2) / FLY);
  railMat.uniforms.uP.value = clamp(((atLogin ? ORDER.length : reach) * 2 + 1) / (trailPts.length - 1) * born + (atLogin ? 1 : 0));
  railMat.uniforms.uC.value.copy(color); railMat.uniforms.uT.value = t;
  composer.render();
}

// ---- text schedule: nothing is replaced before it has had HOLD_TEXT seconds
const titles = [];
{
  const cands = [];
  for (const s of TL.stations) {
    if (s.id === 'off' || s.id === 'rewind' || s.id === 'recap') continue; // the rewind stamp and the chart have their own words
    const start = s.id === 'power' ? seg.rewind.start : s.start;
    cands.push({ t: start, title: s.title, hard: !(s.id in MERGE) });
    for (const b of s.beats || []) if (b.title) cands.push({ t: b.t, title: b.title, hard: false, send: b.num === 'SEND' });
  }
  cands.sort((a, b) => a.t - b.t);
  for (const c of cands) {
    const last = titles.at(-1);
    if (last && c.title.join() === last.title.join()) continue;
    if (c.send) { while (titles.at(-1).t > c.t - HOLD_TEXT) titles.pop(); titles.push(c); continue; } // the send-off lands on its word
    const t = last ? Math.max(c.t, last.t + HOLD_TEXT) : c.t; // never cut a headline short
    if (c.hard || t - c.t <= 1.8) titles.push({ ...c, t }); // a detail that would land late is dropped
  }
}
// real output from the laptop this was checked on: read-only commands, no root, long lines cut with …
const TERMS = [
  { t0: beatT('grub', 'bootloader', 18.2) + 2.0, t1: beatT('grub', 'GRUB', 23.35) - 0.01,
    cmd: '$ ls /boot/vmlinuz /boot/initrd.img', out: '/boot/initrd.img  /boot/vmlinuz' },
  { t0: beatT('kernel', 'drivers', 31.6) - 0.75, t1: seg.initramfs.start - 0.6,
    cmd: '$ modinfo -F filename nvme', out: '…/drivers/nvme/host/nvme.ko.zst' },
];
const chips = [];
for (const s of stations) {
  for (const b of s.beats) {
    if (!b.label) continue; // the picture already names it
    if (b.title && titles.some((x) => x.title.join() === b.title.join())) continue; // the headline already says it
    const t0 = Math.max(b.t, chips.length ? chips.at(-1).t0 + HOLD_TEXT : 0);
    if (t0 > b.t + 1.4 || t0 > s.end - 1) continue; // late = out of step with the voice; the picture labels it
    chips.push({ t0, end: Math.max(t0 + HOLD_TEXT, s.end - FLY / 2), num: b.num, label: b.label });
  }
}
// the terminal strip uses the chip's slot: a chip that would flash by under 1.2 s is dropped, an earlier one leaves first
for (const T of TERMS) {
  for (let i = chips.length - 1; i >= 0; i--) if (chips[i].t0 > T.t0 - 1.2 && chips[i].t0 < T.t1) chips.splice(i, 1);
  for (const c of chips) if (c.t0 < T.t0 && c.end > T.t0) c.end = T.t0;
}
// a chip leaves when the next chip or the next headline arrives
chips.forEach((c, i) => { c.t1 = Math.min(c.end, chips[i + 1]?.t0 ?? TL.duration, titles.find((x) => x.t > c.t0 + 1)?.t ?? TL.duration); });

// the boot list, faded in over the held shot (the camera does not move for it)
const panel = document.getElementById('panel');
const pg = panel.getContext('2d');
const listAt = beatT('uefi', '2. boot list', seg.uefi.start + 5) + 0.2;
const PANELS = [
  { t0: listAt, t1: beatT('uefi', '3. open', listAt + 2.8) + 0.9, w: 960, h: 640, draw: UI.firmwareMenu },
];

// ---- DOM overlay
const $ = (id) => document.getElementById(id);
const railEl = $('rail'), kicker = $('kicker'), titleEl = $('title'), chipEl = $('chip'), capEl = $('cap');
const RAIL = ['UEFI', 'GRUB', 'Kernel', 'initramfs', 'systemd', 'Login'];
const RAILC = [PAL.uefi, PAL.grub, PAL.kernel, PAL.initramfs, PAL.systemd, PAL.login];
for (const [k, v] of Object.entries(PAL)) document.documentElement.style.setProperty(`--${k}`, v);
railEl.innerHTML = RAIL.map((n) => `<div>${n}</div>`).join('');

const captions = TL.captions;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function fit(el, max) { el.style.transform = ''; const w = el.scrollWidth; if (w > max) el.style.transform = `scale(${max / w})`; }
// fade + slide in at t0, fade out before t1
const fade = (t, t0, t1) => ({ in: ramp(t, t0, t0 + 0.25), a: ramp(t, t0, t0 + 0.25) * (1 - ramp(t, t1 - 0.15, t1)) });

const chartEl = $('chart'), chartG = chartEl.getContext('2d');
function chart(t) {
  const a = RECAP ? ramp(t, RECAP.start, RECAP.start + 0.45) * (1 - ramp(t, SEND_AT - 0.4, SEND_AT)) : 0;
  chartEl.style.opacity = a;
  for (const el of [railEl, titleEl, chipEl]) el.style.opacity = 1 - a;
  if (a) kicker.style.opacity = kicker.style.opacity * (1 - a);
  if (t < seg.open.end) railEl.style.opacity = 1 - lostAmount(t); // nothing competes with the hero
  $('batontag').style.visibility = a ? 'hidden' : 'visible';
  if (a) {
    chartG.fillStyle = PAL.bg; chartG.fillRect(0, 0, W, H);
    drawChart(chartG, W, t, nodeAt, WIDE ? { wide: true, top: 300, pitch: 142, type: 1.1, askAt: SENDLINE_AT } : { top: 215, pitch: 158, type: 1.18, askAt: SENDLINE_AT });
  }
  // the chart fills the frame, so captions move under it
  if (!WIDE) capEl.style.top = a > 0.5 ? '1530px' : '';
  capEl.classList.toggle('left', WIDE && a > 0.5);
  // end card: rail and kicker leave, headline and follow sit clear above the screen
  const endCard = t >= SEND_AT;
  titleEl.style.top = endCard && !WIDE ? '250px' : '';
  if (endCard) railEl.style.opacity = kicker.style.opacity = 0;
  $('follow').style.opacity = ramp(t, SEND_AT + 0.4, SEND_AT + 0.9);
  // the last half second turns the end card back into frame 0, so the loop has no seam
  const back = ramp(t, TL.duration - 0.45, TL.duration - 0.08);
  if (back > 0) {
    const out = clamp(1 - back * 2), inn = clamp(back * 2 - 1), opening = back > 0.5;
    titleEl.style.top = opening || WIDE ? '' : '250px';
    if (opening) [...titleEl.children].forEach((d, i) => { d.textContent = titles[0].title[i]; d.style.transform = ''; fit(d, TITLE_W); });
    titleEl.style.opacity = opening ? inn : out;
    $('follow').style.opacity = out;
    document.body.style.setProperty('--a', opening ? COLORS.open : COLORS.login);
    kicker.textContent = 'How Linux boots · 6 steps'; kicker.style.opacity = inn; kicker.style.display = '';
  }
}

function overlay(t, sg) {
  const color = COLORS[sg.id];
  const L = lostAmount(t), atHook = t < seg.open.end;
  $('shade').style.opacity = 1 - L; // the hero is already on black; the shade would only dim him
  const T = TERMS.find((x) => t >= x.t0 && t < x.t1), termEl = $('term');
  if (T) {
    termEl.innerHTML = `<div class="in"><i>real output</i><b>${esc(T.cmd)}</b><span>${esc(T.out)}</span></div>`;
    termEl.style.opacity = fade(t, T.t0, T.t1).a;
  } else { termEl.innerHTML = ''; termEl.style.opacity = 0; }
  // "NOT FOUND" lands softly on "Stop!"; on the cover it is simply there
  const k = document.body.classList.contains('cover') ? 1 : ramp(loopClock(t), 0.04, 0.5);
  $('stamp').style.opacity = k * clamp((L - 0.6) / 0.4);
  $('stamp').firstChild.style.transform = `rotate(-4deg) scale(${1.16 - 0.16 * k})`;
  document.body.style.setProperty('--a', color);
  const atOpen = t < seg.open.end;
  // the rail runs backwards during the rewind
  const rewound = sg.id === 'rewind' ? Math.round(6 * (1 - kOf('rewind', t))) : -1;
  [...railEl.children].forEach((d, i) => {
    d.className = atOpen ? '' : rewound >= 0 ? (i < rewound ? 'done' : '') : i < sg.rail ? 'done' : i === sg.rail ? 'now' : '';
    d.style.setProperty('--a', RAILC[i]);
    const label = i === 3 && t < NAMED_AT ? '?' : RAIL[i];
    const html = i === 1 && d.className === 'now' ? `${label}<small>bootloader</small>` : label;
    if (d.innerHTML !== html) d.innerHTML = html;
  });
  kicker.textContent = atHook ? 'How Linux boots · 6 steps' : sg.kicker;
  kicker.style.display = !atHook && sg.kicker.startsWith('STEP') ? 'none' : ''; // the rail already names the step
  kicker.style.opacity = (t < 0.5 ? 1 : ramp(t, sg.start - 0.05, sg.start + 0.35)) * (1 - ramp(t, sg.end - 0.25, sg.end - 0.05));

  let n = 0;
  while (n + 1 < titles.length && t >= titles[n + 1].t) n++;
  const head = titles[n], f = fade(t, n ? head.t : -1, titles[n + 1]?.t ?? TL.duration + 1);
  [...titleEl.children].forEach((d, i) => {
    d.textContent = head.title[i];
    d.style.display = 'table'; d.style.margin = WIDE ? '0' : '0 auto'; fit(d, document.body.classList.contains('cover') && !WIDE ? 1000 : TITLE_W);
    const sc = d.style.transform;

    d.style.transform = `translateY(${(1 - f.in) * 28}px) ${sc}`; d.style.opacity = f.a;
  });

  const chip = chips.find((c) => t >= c.t0 && t < c.t1);
  if (chip) {
    chipEl.innerHTML = `<div class="in"><b>${esc(chip.num.replace(/^\d\. /, ''))}</b><span>${esc(chip.label)}</span></div>`;
    const c = fade(t, chip.t0, chip.t1);
    fit(chipEl.firstChild, WIDE ? TITLE_W : 960);
    chipEl.firstChild.style.transform += ` translateY(${(1 - c.in) * 20}px)`;
    chipEl.firstChild.style.opacity = c.a;
  } else chipEl.innerHTML = '';

  const p = PANELS.find((x) => t >= x.t0 && t < x.t1);
  if (p) {
    if (panel.width !== p.w || panel.height !== p.h) { panel.width = p.w; panel.height = p.h; }
    pg.clearRect(0, 0, p.w, p.h);
    p.draw(pg, p.w, p.h, { t: t - p.t0 });
    const k = ramp(t, p.t0, p.t0 + 0.9);
    panel.style.opacity = k * (1 - ramp(t, p.t1 - 0.7, p.t1)); panel.style.transform = `translateY(${(1 - k) * 30}px)`;
  } else panel.style.opacity = 0;

  const cap = captions.find((c) => t >= c.t0 && t < c.t1 + 0.12);
  capEl.innerHTML = cap ? `<div class="in">${cap.words.map(([w, a, b]) => `<span class="${t >= a && t < b ? 'on' : t < a ? 'later' : ''}">${esc(w)}</span>`).join('')}</div>` : '';
  $('rw').style.opacity = sg.id === 'rewind' || (sg.id === 'power' && t < sg.start + 0.3)
    ? ramp(t, seg.rewind.start, seg.rewind.start + 0.25) * (1 - ramp(t, seg.power.start + 0.05, seg.power.start + 0.3)) : 0;
}

// says what the glowing thing is, the first time you meet it
function batonTag(t) {
  const el = $('batontag');
  const alpha = fade(t, seg.power.start + 0.5, seg.uefi.start + 1.3).a;
  el.style.opacity = alpha;
  if (!alpha) return;
  const p = baton.position.clone().project(camera);
  el.style.left = clamp((p.x + 1) / 2 * W - el.offsetWidth / 2, WIDE ? 860 : 40, W - 80 - el.offsetWidth) + 'px';
  el.style.top = clamp((1 - p.y) / 2 * H - 190, WIDE ? 180 : 690, WIDE ? 800 : 1200) + 'px';
}

const ghost = $('xfade').getContext('2d');
window.renderAt = (t) => {
  const sg = at(t);
  // power-off rewind: the screen goes dark, then dissolves into the power button
  const r0 = seg.rewind.start, r1 = seg.power.start + 0.1;
  const mix = smooth((t - r0 - 0.3) / (r1 - r0 - 0.3));
  if (t >= r0 && t < r1) {
    drawWorld(t, { from: 'login', to: 'login', k: 0 }, smooth((t - r0) / 0.4));
    ghost.clearRect(0, 0, W, H); ghost.drawImage(renderer.domElement, 0, 0);
    $('xfade').style.opacity = 1 - mix;
    drawWorld(t, { from: 'power', to: 'power', k: 0 });
  } else {
    $('xfade').style.opacity = 0;
    drawWorld(t, travel(t));
  }
  overlay(t, sg);
  batonTag(t);
  chart(t);
};

window.duration = TL.duration;
window.fps = TL.fps;
window.palette = PAL;
window.chips = chips.map((c) => [+c.t0.toFixed(2), +c.t1.toFixed(2), c.num, c.label]);
window.titles = titles.map((x) => [+x.t.toFixed(2), x.title.join(' ')]);
window.chartTimes = nodeAt && { nodes: nodeAt, hold: SEND_AT - 0.4 - (nodeAt.at(-1) + 0.25) };
window.renderCover = () => {
  document.body.classList.add('cover');
  if (!WIDE) {
    camera.zoom = 0.9; // a touch smaller, so title, hero, stamp and handle all have air
    camera.setViewOffset(W, H, 0, -168, W, H); // the hero drops below the bigger title
  }
  window.renderAt(0);
  frameView();
  kicker.style.opacity = 1;
};
// the flow chart on its own, 1080x1350, for the DM or a carousel
window.chartStill = () => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const g = c.getContext('2d'); g.fillStyle = PAL.bg; g.fillRect(0, 0, 1080, 1350);
  drawChart(g, 1080, Infinity, NO_TIMES, { top: 40, pitch: 144 });
  g.font = MONO(40); g.fillStyle = PAL.text; g.textAlign = 'center'; g.fillText('@thelinuxdev', 540, 1290);
  return c.toDataURL('image/png');
};
window.ready = true;
