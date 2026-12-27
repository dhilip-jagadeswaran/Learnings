// The city: one instanced grid of blocks (dark -> lit per district -> login-screen mosaic)
// plus one landmark per step. update(t, s) is a pure function of its inputs.
import * as THREE from 'three';
import { loginScreen } from './screens.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = THREE.MathUtils.lerp;

// district index: 0 power, 1 uefi, 2 grub, 3 kernel, 4 initramfs, 5 systemd, 6 login
export const COLORS = ['#ffd166', '#ff6b57', '#ff4fb8', '#a06bff', '#2ef2b4', '#c6ff3d', '#ffb04a'];
export const CENTERS = [V(0, 0, 44), V(-13, 0, 30), V(13, 0, 17), V(-12, 0, 1), V(13, 0, -9), V(-11, 0, -30), V(9, 0, -46)];
export const DISK = V(13, 0, -23);
// city rectangle that becomes the 1080x1920 login screen seen from straight above
export const RECT = { w: 63, h: 112 };

const CELL = 1.5, NX = 42, NZ = 75, MX = 12, MZ = 16;
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const segDist = (px, pz, a, b) => {
  const dx = b.x - a.x, dz = b.z - a.z;
  const u = clamp01(((px - a.x) * dx + (pz - a.z) * dz) / (dx * dx + dz * dz));
  return Math.hypot(px - a.x - dx * u, pz - a.z - dz * u);
};

function blocks() {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
  const g = cv.getContext('2d', { willReadFrequently: true });
  loginScreen(g, 8);
  const px = g.getImageData(0, 0, 1080, 1920).data;
  const route = [CENTERS[0], CENTERS[1], CENTERS[2], CENTERS[3], CENTERS[4], DISK, CENTERS[5], CENTERS[6]];
  const cell = [], lit = [], screen = [], col = new THREE.Color();
  for (let j = -MZ; j < NZ + MZ; j++) {
    for (let i = -MX; i < NX + MX; i++) {
      const x = -RECT.w / 2 + (i + 0.5) * CELL, z = -RECT.h / 2 + (j + 0.5) * CELL;
      let d = 0, best = 1e9;
      CENTERS.forEach((c, n) => { const r = Math.hypot(x - c.x, z - c.z); if (r < best) { best = r; d = n; } });
      let road = 1e9;
      for (let n = 1; n < route.length; n++) road = Math.min(road, segDist(x, z, route[n - 1], route[n]));
      const rnd = hash(i, j);
      let kind = 0, h = 0.35 + rnd * rnd * 2.6 + (hash(j, i) > 0.965 ? 2.4 : 0);
      if (road < 1.7) { kind = 1; h = 0.06; }
      if (best < 6.6) { kind = 2; h = 0.1; } else if (best < 10.5) h = Math.min(h, 0.45 + rnd * 0.8);
      if (Math.hypot(x - DISK.x, z - DISK.z) < 6) { kind = 2; h = 0.1; d = 4; }
      // the moat between the toolbox and the real disk
      if (z < -13.6 && z > -18.4 && x > 3 && x < 23) { kind = 3; h = 0.02; }
      let k = clamp01(best / 17) * 0.85 + rnd * 0.15;
      if (d === 5 && kind !== 2) { // systemd: parallel streets light side by side
        const lane = Math.round((x + 40) / 3);
        if (lane % 2 === 0) { kind = 1; h = 0.06; }
        k = clamp01((-z + CENTERS[5].z + 12) / 24) * 0.8 + (lane % 3) * 0.03;
      }
      cell.push(x, z, h, d);
      lit.push(k, rnd, kind);
      const sx = Math.min(1079, Math.max(0, Math.round((x / RECT.w + 0.5) * 1080)));
      const sy = Math.min(1919, Math.max(0, Math.round((z / RECT.h + 0.5) * 1920)));
      const o = (sy * 1080 + sx) * 4;
      col.setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255, THREE.SRGBColorSpace);
      screen.push(col.r, col.g, col.b);
    }
  }
  const base = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.attributes.position = base.attributes.position;
  geo.attributes.normal = base.attributes.normal;
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cell), 4));
  geo.setAttribute('aLit', new THREE.InstancedBufferAttribute(new Float32Array(lit), 3));
  geo.setAttribute('aScreen', new THREE.InstancedBufferAttribute(new Float32Array(screen), 3));
  geo.instanceCount = cell.length / 4;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uProg: { value: new Array(7).fill(0) }, uCol: { value: COLORS.map((c) => new THREE.Color(c)) },
      uFlat: { value: 0 }, uFocus: { value: V(0, 0, 0) },
    },
    vertexShader: `
      attribute vec4 aCell; attribute vec3 aLit; attribute vec3 aScreen;
      uniform float uProg[7]; uniform vec3 uCol[7]; uniform float uFlat;
      varying vec3 vL, vN, vC, vS, vW; varying float vLit, vH, vKind, vSeed;
      void main(){
        int d = int(aCell.w + .5);
        vKind = aLit.z; vSeed = aLit.y;
        float w = vKind < .5 ? 1.12 : 1.47;
        w = mix(w, 1.42, uFlat);
        float h = mix(aCell.z, .08, uFlat);
        vec3 p = vec3(aCell.x + position.x*w, position.y*h, aCell.y + position.z*w);
        vL = position; vN = normal; vH = h; vC = uCol[d]; vS = aScreen; vW = p;
        vLit = smoothstep(aLit.x, aLit.x + .22, uProg[d]);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `
      uniform float uFlat; uniform vec3 uFocus;
      varying vec3 vL, vN, vC, vS, vW; varying float vLit, vH, vKind, vSeed;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        bool top = vN.y > .5;
        float shade = top ? 1. : abs(vN.z) > .5 ? .62 : .4;
        vec3 dark = vec3(.0095,.0048,.019) * shade;
        float edge = top ? smoothstep(.40,.48, max(abs(vL.x), abs(vL.z))) : smoothstep(.43,.49, abs(abs(vN.z)>.5 ? vL.x : vL.z));
        vec3 c = dark + vec3(.018,.009,.038) * edge * (vKind < .5 ? 1. : .25);
        vec3 on;
        if (vKind > 2.5) {            // moat
          on = vec3(.001,.0,.004);
          c = on;
        } else if (vKind > .5) {      // streets and plazas
          float lane = top && vKind < 1.5 ? smoothstep(.09,.0, abs(vL.x)) * step(.35, fract(vW.z*.9)) : 0.;
          on = vC * (.018 + lane*.55 + edge*.07);
        } else if (top) {
          on = vC * (.035 + edge*.42 + (vSeed > .8 ? .14 : 0.));
        } else {
          float hz = abs(vN.z) > .5 ? vL.x : vL.z;
          vec2 g = vec2((hz+.5)*3., vL.y*vH*2.4);
          float win = step(.28, fract(g.x))*step(fract(g.x), .78)*step(.3, fract(g.y))*step(fract(g.y), .76);
          win *= step(.42, h21(floor(g) + vSeed*91. + (abs(vN.z)>.5?0.:7.)));
          on = vC * (.028*shade + win*.85);
        }
        if (vKind < 2.5) c = mix(c, on, vLit);
        float far = smoothstep(17., 52., distance(vW.xz, uFocus.xz));
        c *= 1. - .62*far*(1.-uFlat);
        vec3 scr = vS * (top ? 1. : .5) * (top ? 1. - .22*smoothstep(.42,.5, max(abs(vL.x),abs(vL.z))) : 1.);
        c = mix(c, scr, uFlat);
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

export function buildCity(scene) {
  const city = blocks();
  scene.add(city);

  const mats = []; // {m, d, color, glow}
  const lines = []; // {m, d, color}
  const props = new THREE.Group(); scene.add(props);
  // solid part that is a dim silhouette when its district is dark and coloured when lit
  const part = (geo, d, o = {}) => {
    const color = new THREE.Color(o.color ?? COLORS[d]);
    const m = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.15 });
    const mesh = new THREE.Mesh(geo, m);
    mats.push({ m, d, color, glow: o.glow ?? 0.22 });
    if (o.edges !== false) {
      const lm = new THREE.LineBasicMaterial({ transparent: true });
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), lm));
      lines.push({ m: lm, d, color });
    }
    if (o.at) mesh.position.copy(o.at);
    (o.to ?? props).add(mesh);
    return mesh;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (r, h, n = 40) => new THREE.CylinderGeometry(r, r, h, n);
  const tor = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 12, 64, arc);
  const grp = (p, to = props) => { const g = new THREE.Group(); g.position.copy(p); to.add(g); return g; };
  const billboards = [];
  // text plate that always faces the camera
  const sign = (label, color, height, parent, p, o = {}) => {
    const cv = document.createElement('canvas');
    const g = cv.getContext('2d');
    const font = `800 96px Inter`;
    g.font = font;
    cv.width = Math.ceil(g.measureText(label).width) + 90; cv.height = 150;
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.beginPath(); g.roundRect(5, 5, cv.width - 10, 140, 34);
    g.fillStyle = o.bg ?? 'rgba(16,6,26,.94)'; g.fill();
    g.lineWidth = 8; g.strokeStyle = color; g.stroke();
    g.fillStyle = o.fg ?? '#fff'; g.fillText(label, cv.width / 2, 79);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(height * 1.35 * cv.width / cv.height, height * 1.35),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: new THREE.Color(0.82, 0.82, 0.82), depthTest: false }));
    s.renderOrder = 10;
    s.position.copy(p); parent.add(s); billboards.push(s);
    return s;
  };
  const check = (parent, p) => {
    const g = grp(p, parent);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#57ff9a').multiplyScalar(1.3), depthTest: false });
    const a = new THREE.Mesh(box(0.3, 0.85, 0.3), m); a.position.set(-0.35, -0.15, 0); a.rotation.z = 0.75;
    const b = new THREE.Mesh(box(0.3, 1.6, 0.3), m); b.position.set(0.34, 0.12, 0); b.rotation.z = -0.7;
    a.renderOrder = b.renderOrder = 9; g.add(a, b); billboards.push(g);
    return g;
  };

  // --- 0 power button ---
  const P = grp(CENTERS[0]);
  part(cyl(3.6, 0.9, 8), 0, { color: '#4a2c55', to: P, at: V(0, 0.45, 0), glow: 0.1 });
  part(tor(2.8, 0.22), 0, { to: P, at: V(0, 1.0, 0), glow: 0.55, edges: false }).rotation.x = -Math.PI / 2;
  const cap = grp(V(0, 1.45, 0), P);
  part(cyl(2.2, 1.0), 0, { color: '#e8dcc8', to: cap, glow: 0.05 });
  const sym = part(tor(0.95, 0.17, Math.PI * 1.6), 0, { color: '#ff5a2a', to: cap, at: V(0, 0.55, 0), glow: 0.8, edges: false });
  sym.rotation.set(-Math.PI / 2, 0, Math.PI * 0.7);
  part(box(0.34, 0.12, 1.1), 0, { color: '#ff5a2a', to: cap, at: V(0, 0.55, -0.85), glow: 0.8, edges: false });

  // --- 1 UEFI: hardware on the plaza + a scanning gantry ---
  const U = grp(CENTERS[1]);
  const cpu = grp(V(-3.0, 0, -1.6), U);
  part(box(3.0, 0.45, 3.0), 1, { color: '#3b2b52', to: cpu, at: V(0, 0.35, 0), glow: 0.3 });
  part(box(1.8, 0.4, 1.8), 1, { color: '#d9d4e8', to: cpu, at: V(0, 0.75, 0), glow: 0.05 });
  const ram = grp(V(1.4, 0, -2.4), U);
  for (let i = 0; i < 3; i++) part(box(0.42, 1.5, 3.2), 1, { color: '#2f7d68', to: ram, at: V(i * 0.85, 0.85, 0), glow: 0.3 });
  const fan = grp(V(-2.6, 0.7, 2.8), U);
  part(tor(1.35, 0.3), 1, { to: fan, glow: 0.35, edges: false }).rotation.x = Math.PI / 2;
  const blades = grp(V(0, 0, 0), fan);
  for (let i = 0; i < 4; i++) part(box(2.3, 0.14, 0.45), 1, { color: '#d9d4e8', to: blades, glow: 0.05, edges: false }).rotation.y = i * Math.PI / 4;
  // the SSD with its small boot partition
  const ssd = grp(V(2.3, 0, 2.5), U);
  part(box(5.4, 0.55, 2.4), 1, { color: '#3d3350', to: ssd, at: V(0, 0.4, 0), glow: 0.1 });
  part(box(2.9, 0.3, 1.9), 1, { color: '#6a5f86', to: ssd, at: V(1.0, 0.8, 0), glow: 0.05 });
  const esp = part(box(1.5, 0.55, 1.9), 1, { color: '#ffd166', to: ssd, at: V(-1.6, 0.85, 0), glow: 0.75 });
  sign('SSD', '#cdbfe0', 0.85, ssd, V(1.2, 1.9, 0.6));
  const scan = grp(V(0, 0, 0), U);
  for (const z of [-4.6, 4.6]) part(box(0.5, 4.4, 0.5), 1, { to: scan, at: V(0, 2.2, z), glow: 0.5 });
  part(box(0.7, 0.55, 9.7), 1, { to: scan, at: V(0, 4.5, 0), glow: 0.5 });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 4.3), new THREE.MeshBasicMaterial({
    color: COLORS[1], transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.rotation.y = Math.PI / 2; beam.position.y = 2.2; scan.add(beam);
  const checks = [check(U, V(-3.0, 2.8, -1.6)), check(U, V(2.2, 3.1, -2.4)), check(U, V(-2.6, 2.7, 2.8)), check(U, V(3.3, 2.7, 2.5))];

  // --- 2 GRUB: a three-way junction with signposts ---
  const G = grp(CENTERS[2]);
  part(cyl(1.5, 0.7, 6), 2, { to: G, at: V(0, 0.45, 0), glow: 0.5 });
  const lanes = [[-2.45, 'Advanced'], [Math.PI * 1.01, 'Linux'], [1.9, 'Settings']].map(([a, label], i) => {
    const lane = grp(V(0, 0, 0), G); lane.rotation.y = a;
    const road = part(box(1.5, 0.22, 6.2), 2, { color: i === 1 ? COLORS[2] : '#6b2a62', to: lane, at: V(0, 0.2, 4.0), glow: i === 1 ? 0.9 : 0.15 });
    const end = V(Math.sin(a) * 6.6, 0, Math.cos(a) * 6.6);
    part(cyl(0.16, 2.6, 8), 2, { color: '#cdbfe0', to: G, at: V(end.x, 1.3, end.z), glow: 0.05 });
    const s = sign(label, i === 1 ? '#ff4fb8' : '#7a6a8c', i === 1 ? 1.5 : 1.0, G, V(end.x, 3.1, end.z), i === 1 ? {} : { fg: '#b9aacb' });
    return { road, sign: s };
  });
  const arrow = grp(V(0, 1.6, 0), G);
  part(box(0.45, 0.35, 1.9), 2, { color: '#ffffff', to: arrow, at: V(0, 0, 0.7), glow: 0.7, edges: false });
  part(new THREE.ConeGeometry(0.7, 1.2, 4), 2, { color: '#ffffff', to: arrow, at: V(0, 0, 2.1), glow: 0.7, edges: false }).rotation.x = Math.PI / 2;
  // the two things GRUB loads; they travel on to the next districts
  const kcrate = grp(V(0, 0, 0));
  part(box(1.6, 1.6, 1.6), 3, { to: kcrate, glow: 0.55 });
  sign('kernel', COLORS[3], 0.85, kcrate, V(0, 1.55, 0));
  const mbox = grp(V(0, 0, 0));
  part(box(1.6, 1.3, 1.3), 4, { to: mbox, glow: 0.55 });
  const mq = sign('?', COLORS[4], 1.0, mbox, V(0, 1.55, 0));

  // --- 3 kernel: a capsule that opens and unfolds into the central tower ---
  const K = grp(CENTERS[3]);
  part(cyl(4.3, 0.5, 8), 3, { color: '#3a2163', to: K, at: V(0, 0.3, 0), glow: 0.15 });
  const capTop = grp(V(0, 0, 0), K), capBot = grp(V(0, 0, 0), K);
  part(new THREE.SphereGeometry(1.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), 3, { color: '#d9c8ff', to: capTop, glow: 0.2, edges: false });
  part(cyl(1.9, 1.1), 3, { to: capTop, at: V(0, -0.55, 0), glow: 0.45 });
  part(cyl(1.9, 1.1), 3, { color: '#d9c8ff', to: capBot, at: V(0, -1.65, 0), glow: 0.2 });
  const floors = [4.6, 3.9, 3.2, 2.5].map((w, i) => {
    const f = grp(V(0, 0, 0), K);
    part(box(w, 1.55, w), 3, { to: f, glow: 0.32 });
    part(box(w + 0.35, 0.18, w + 0.35), 3, { color: '#efe6ff', to: f, at: V(0, 0.85, 0), glow: 0.35, edges: false });
    f.rotation.y = i * 0.12;
    return f;
  });
  const crown = part(tor(2.3, 0.16), 3, { color: '#ffffff', to: K, glow: 0.3, edges: false });
  const ktags = [sign('memory', COLORS[3], 0.9, K, V(-3.6, 2.6, 2.2)), sign('drivers', COLORS[3], 0.9, K, V(3.7, 4.6, 2.0))];

  // --- 4 initramfs: toolbox, broken bridge, big locked disk ---
  const T = grp(CENTERS[4]);
  part(box(5.2, 2.2, 3.2), 4, { to: T, at: V(0, 1.2, 0), glow: 0.22 });
  part(box(5.3, 0.3, 3.3), 4, { color: '#eafff7', to: T, at: V(0, 1.75, 0), glow: 0.1, edges: false });
  const lid = grp(V(0, 2.35, -1.6), T);
  part(box(5.2, 0.8, 3.2), 4, { to: lid, at: V(0, 0.4, 1.6), glow: 0.32 });
  part(tor(1.0, 0.16, Math.PI), 4, { color: '#eafff7', to: lid, at: V(0, 0.8, 1.6), glow: 0.2, edges: false });
  const tools = [['driver', -2.3], ['key', 2.3]].map(([label, x]) => {
    const g = grp(V(x, 0, 0), T);
    part(box(0.45, 1.9, 0.45), 4, { color: '#eafff7', to: g, glow: 0.5 });
    part(tor(0.55, 0.2, Math.PI * 1.5), 4, { color: '#eafff7', to: g, at: V(0, 1.35, 0), glow: 0.5, edges: false }).rotation.z = Math.PI * 0.75;
    sign(label, COLORS[4], 0.85, g, V(x * 0.25, 2.8, 0));
    return g;
  });
  const moatEdges = [-13.5, -18.5].map((z) => {
    const m = new THREE.Mesh(box(20, 0.2, 0.22), new THREE.MeshBasicMaterial({ color: '#ff3355' }));
    m.position.set(CENTERS[4].x, 0.15, z); props.add(m); return m;
  });
  const planks = Array.from({ length: 8 }, (_, i) => part(box(2.8, 0.3, 0.66), 4, { color: '#eafff7', at: V(CENTERS[4].x, 0.3, -13.3 - i * 0.74), glow: 0.35 }));
  const D = grp(DISK);
  const platters = [0, 1, 2, 3].map((i) => {
    const y = 0.75 + i * 1.25;
    part(cyl(4.2, 0.9), 4, { color: '#4d5c78', to: D, at: V(0, y, 0), glow: 0.08 });
    return part(tor(4.25, 0.12), 4, { to: D, at: V(0, y, 0), glow: 1.0, edges: false });
  });
  platters.forEach((p) => { p.rotation.x = Math.PI / 2; });
  const lock = grp(V(0, 6.8, 1.0), D);
  const lockMat = new THREE.MeshStandardMaterial({ color: '#ffd166', emissive: '#ffb000', emissiveIntensity: 0.5, roughness: 0.4 });
  const body = new THREE.Mesh(box(2.2, 1.8, 0.8), lockMat);
  const shackle = new THREE.Mesh(tor(0.75, 0.2, Math.PI), lockMat); shackle.position.y = 0.95;
  const hole = new THREE.Mesh(cyl(0.25, 0.9, 16), new THREE.MeshBasicMaterial({ color: '#14061c' })); hole.rotation.x = Math.PI / 2;
  lock.add(body, shackle, hole);
  const inside = sign('the tool is in here!', '#ff3355', 1.25, D, V(0, 4.6, 4.6), { bg: 'rgba(60,6,22,.96)' });
  const rootTag = sign('your real disk', COLORS[4], 1.15, D, V(0, 5.9, 4.0));

  // --- 5 systemd: hub with many services on parallel streets ---
  const S = grp(CENTERS[5]);
  const hub = part(new THREE.CylinderGeometry(1.7, 2.3, 4.2, 6), 5, { to: S, at: V(0, 2.2, 1.5), glow: 0.3 });
  const hubRing = part(tor(2.6, 0.16), 5, { color: '#ffffff', to: S, at: V(0, 4.6, 1.5), glow: 0.7, edges: false });
  const services = [['network', -5.4, -0.4], ['logs', -3.0, -4.6], ['disks', 1.0, -6.2], ['sound', 5.0, -3.8], ['bluetooth', 5.6, 1.6], ['screen', -4.4, 4.6]].map(([label, x, z], i) => {
    const g = grp(V(x, 0, z), S);
    const h = 1.6 + (i % 3) * 0.6;
    part(box(1.8, h, 1.8), 5, { to: g, at: V(0, h / 2, 0), glow: 0.35 });
    const len = Math.hypot(x, z - 1.5);
    const wire = part(box(0.28, 0.14, 1), 5, { color: '#f4ffd9', to: S, glow: 1.3, edges: false });
    const tag = sign(label, COLORS[5], 0.85, g, V(0, h + 1.0, 0));
    return { g, wire, tag, x, z, len };
  });

  // --- 6 login: the gate ---
  const L = grp(CENTERS[6]);
  for (const x of [-4.2, 4.2]) {
    part(box(1.7, 6.6, 1.9), 6, { color: '#8a3a78', to: L, at: V(x, 3.3, 0), glow: 0.28 });
    part(new THREE.ConeGeometry(1.35, 1.5, 4), 6, { to: L, at: V(x, 7.35, 0), glow: 0.8 }).rotation.y = Math.PI / 4;
  }
  part(box(10.1, 1.2, 1.5), 6, { to: L, at: V(0, 6.2, 0), glow: 0.35 });
  const doors = [-1, 1].map((s) => {
    const g = grp(V(s * 1.7, 0, 0), L);
    part(box(3.3, 5.4, 0.55), 6, { color: '#5a2458', to: g, at: V(0, 2.75, 0), glow: 0.18 });
    for (let i = 0; i < 3; i++) part(box(0.22, 5.0, 0.2), 6, { to: g, at: V(-1.0 + i, 2.75, 0.34), glow: 0.7, edges: false });
    return g;
  });
  const gateLight = new THREE.Mesh(new THREE.PlaneGeometry(6.7, 5.4), new THREE.MeshBasicMaterial({ color: '#ffe3a8', transparent: true, opacity: 0, depthWrite: false }));
  gateLight.position.set(0, 2.75, -0.5); L.add(gateLight);
  const gateTag = sign('who are you?', COLORS[6], 1.3, L, V(0, 8.3, 0));

  // --- streets the spark has travelled: a glowing wire per hop ---
  const hop = (a, b, lift = 1.4) => new THREE.QuadraticBezierCurve3(a.clone().setY(0.35), a.clone().lerp(b, 0.5).setY(lift), b.clone().setY(0.35));
  const route = [CENTERS[0], CENTERS[1], CENTERS[2], CENTERS[3], CENTERS[4], DISK, CENTERS[5], CENTERS[6]];
  const wires = route.slice(1).map((b, i) => {
    const geo = new THREE.TubeGeometry(hop(route[i], b, 0.35), 80, 0.2, 8);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9b0').multiplyScalar(1.15) }));
    m.geometry.setDrawRange(0, 0); props.add(m); return m;
  });

  const dim = new THREE.Color('#241634'), rim = new THREE.Color('#62478a'), tmp = new THREE.Color();

  /** s: {prog[7], flat, focus, camQ, T(id)->seconds since station start, p(id)->0..1 in station, phase (initramfs), t} */
  function update(s) {
    const { t } = s;
    city.material.uniforms.uProg.value = s.prog;
    city.material.uniforms.uFlat.value = s.flat;
    city.material.uniforms.uFocus.value.copy(s.focus);
    const lv = s.prog.map((v) => ease(v / 0.8));
    for (const e of mats) {
      const a = lv[e.d];
      e.m.color.copy(dim).lerp(e.color, a * 0.85);
      e.m.emissive.copy(e.color).multiplyScalar(a * e.glow);
    }
    for (const e of lines) {
      e.m.color.copy(rim).lerp(tmp.copy(e.color).lerp(new THREE.Color('#fff'), 0.45), lv[e.d]);
      e.m.opacity = lerp(0.85, 0.55, lv[e.d]);
    }
    for (const b of billboards) b.quaternion.copy(s.camQ);
    props.visible = kcrate.visible = mbox.visible = s.flat < 0.35;
    props.scale.y = 1 - ease(s.flat / 0.35) * 0.95;
    const pop = (o, x) => { const k = clamp01(x); o.visible = k > 0.001; const e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; o.scale.setScalar(Math.max(0.001, e)); };

    // power button press
    const press = s.T('power');
    cap.position.y = 1.45 - 0.55 * ease(press / 0.12) * (1 - ease((press - 0.3) / 0.2) * 0.55);

    // UEFI scan: sweep, checks pop as the beam passes, fan spins up
    const u = s.p('uefi'), su = ease((u - 0.06) / 0.55);
    scan.position.x = lerp(-5.2, 5.2, su);
    scan.visible = s.T('uefi') < 0 || u < 0.68 || s.T('esp') > 99;
    beam.visible = u > 0.02 && u < 0.66;
    [-3.0, 2.2, -2.6, 3.3].forEach((x, i) => pop(checks[i], s.T('uefi') < 0 ? 0 : (scan.position.x - x + 0.2) / 1.4));
    checks.forEach((c) => { if (s.T('grub') > 0) c.visible = false; });
    blades.rotation.y = lv[1] * t * 9;
    const e = ease((s.p('esp') - 0.08) / 0.3) * (1 - ease((s.p('grub') - 0.02) / 0.1));
    esp.position.y = 0.85 + e * 1.3 + e * Math.sin(t * 5) * 0.1;

    // GRUB: pointer swings, settles on the Linux lane
    const g = s.p('grub');
    const settle = ease((g - 0.12) / 0.28);
    arrow.rotation.y = Math.PI + (1 - settle) * Math.sin(t * 5.2) * 1.5;
    lanes[1].sign.scale.setScalar(1 + 0.18 * settle * (0.6 + 0.4 * Math.sin(t * 6)));

    // kernel + initramfs crates: pop up at GRUB, then ride the streets
    const c2 = CENTERS[2], c3 = CENTERS[3], c4 = CENTERS[4];
    const ride = (o, from, to, u2) => {
      const k = ease(u2);
      o.position.lerpVectors(from, to, k); o.position.y += Math.sin(Math.PI * k) * 5;
    };
    const kA = V(c2.x - 2.6, 1.6, c2.z + 3.0), mA = V(c2.x + 2.6, 1.5, c2.z + 3.0);
    const go = s.handoff('grub');
    ride(kcrate, kA, V(c3.x, 2.6, c3.z + 4.0), go);
    ride(mbox, mA, V(c4.x, 4.2, c4.z), s.handoff('grub') * 0.999);
    pop(kcrate, s.T('grub') < 0 ? 0 : (g - 0.66) / 0.1);
    pop(mbox, s.T('grub') < 0 ? 0 : (g - 0.8) / 0.1);
    if (s.T('kernel') > 0.35) kcrate.visible = false;
    const boxIn = s.T('initramfs') >= 0;
    if (go >= 1) mbox.position.set(c4.x, lerp(4.2, 1.6, ease(s.p('kernel') * 3)), c4.z);
    if (boxIn) mbox.visible = false;
    mq.rotation.z = Math.sin(t * 3) * 0.08;

    // kernel capsule -> tower
    const kp = s.p('kernel'), open = ease((kp - 0.14) / 0.22), rise = ease((kp - 0.3) / 0.45);
    capTop.position.y = lerp(3.0, 11.6, rise) + open * (1 - rise) * 1.4;
    capBot.position.y = 3.0;
    capBot.scale.setScalar(Math.max(0.001, 1 - rise));
    capTop.scale.setScalar(lerp(1, 0.6, rise));
    floors.forEach((f, i) => {
      const k = clamp01((rise * 4 - i * 0.75) / 1.2);
      f.visible = k > 0.001;
      f.position.y = lerp(1.3, 1.35 + i * 1.85, ease(k));
      f.scale.setScalar(Math.max(0.001, ease(k)));
    });
    crown.position.y = lerp(1.0, 10.2, rise); crown.rotation.set(Math.PI / 2 + Math.sin(t * 1.3) * 0.15, t * 0.8, 0);
    crown.visible = rise > 0.3;
    ktags.forEach((tg, i) => pop(tg, s.T('kernel') < 0 || s.T('initramfs') > 0 ? 0 : (kp - 0.55 - i * 0.14) / 0.12));

    // initramfs: locked disk -> what you need is inside it -> open the box -> bridge -> unlocked
    const ph = s.phase; // {inside, open, bridge, unlock} seconds since initramfs start
    const ti = s.T('initramfs');
    const lidK = ease((ti - ph.open) / 0.7);
    lid.rotation.x = -lidK * 1.95;
    tools.forEach((g2, i) => {
      const k = ti < 0 ? 0 : clamp01((ti - ph.open - 0.45 - i * 0.3) / 0.6);
      pop(g2, k); g2.position.y = lerp(1.2, 4.6, ease(k)) + Math.sin(t * 2.4 + i * 2) * 0.18;
      if (s.T('switchroot') > 0) g2.visible = false;
    });
    planks.forEach((pl, i) => {
      const k = ti < 0 ? 0 : clamp01((ti - ph.bridge - i * 0.17) / 0.3);
      pl.visible = k > 0; pl.position.y = lerp(3.5, 0.3, ease(k)); pl.scale.x = Math.max(0.01, ease(k));
    });
    const opened = ti < 0 ? 0 : ease((ti - ph.unlock) / 0.5);
    moatEdges.forEach((m) => m.material.color.set(opened > 0.5 ? '#2ef2b4' : '#ff3355').multiplyScalar(lv[4] * 0.9 + 0.1));
    lock.visible = opened < 0.99 && ti >= -3;
    lock.position.y = 6.8 + opened * 3; lock.scale.setScalar(Math.max(0.001, 1 - opened));
    lock.rotation.y = s.camAz + Math.sin(t * 9) * 0.25 * (ti > 0 && ti < ph.inside ? 1 : 0);
    pop(inside, ti < 0 ? 0 : (ti - ph.inside) / 0.4);
    if (ti > ph.open) inside.visible = false;
    pop(rootTag, s.T('switchroot') >= 0 && s.T('systemd') < 0 ? s.T('switchroot') / 0.3 : ti >= 0 && ti < ph.inside ? ti / 0.4 : 0);

    // systemd: all wires grow at the same moment
    const sp = s.p('systemd'), ts = s.T('systemd');
    hub.rotation.y = lv[5] * t * 0.5; hubRing.rotation.set(Math.PI / 2 + Math.sin(t) * 0.12, t, 0);
    services.forEach((v, i) => {
      const k = ts < 0 ? 0 : ease((sp - 0.16 - (i % 2) * 0.03) / 0.3);
      const len = Math.max(0.001, v.len * k);
      v.wire.scale.z = len;
      v.wire.position.set((v.x / v.len) * len / 2, 0.3, 1.5 + ((v.z - 1.5) / v.len) * len / 2);
      v.wire.rotation.y = Math.atan2(v.x, v.z - 1.5);
      v.g.scale.y = 0.35 + 0.65 * ease((sp - 0.4) / 0.14);
      pop(v.tag, ts < 0 || s.T('login') > 0 ? 0 : (sp - 0.46) / 0.12);
    });

    // gate
    const lp = s.p('login');
    const openG = ease((lp - 0.44) / 0.14);
    doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (1.7 + openG * 2.6); d.scale.x = 1 - openG * 0.75; });
    gateLight.material.opacity = openG * 0.55;
    pop(gateTag, s.T('login') < 0 ? 0 : (lp < 0.4 ? lp / 0.08 : 0));

    wires.forEach((w, i) => w.geometry.setDrawRange(0, Math.floor(s.wire[i] * 80) * 8 * 6));
  }
  return { update };
}
