// Shared 3D parts and canvas-texture helpers. Everything is seeded: no Math.random, no clocks.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Colour strength: A soft, B balanced, C vivid. The one switch (render.py --palette overrides it).
export const STRENGTH = new URLSearchParams(location.search).get('palette') || 'C';
export const LOOK = { A: { sat: 0.62, bloom: 0.1, threshold: 1.1 }, B: { sat: 0.82, bloom: 0.17, threshold: 1.02 }, C: { sat: 1, bloom: 0.42, threshold: 1.02 } }[STRENGTH];
// channel type: Franklin (Libre stand-in) for headlines and UI, Cascadia Mono for labels, commands and the handle
export const HEAVY = (px) => `900 ${px}px "Libre Franklin", "Cascadia Mono"`;
export const DEMI = (px) => `600 ${px}px "Libre Franklin", "Cascadia Mono"`;
export const MONO = (px) => `700 ${px}px "Cascadia Mono"`;
// hues are written once at full strength; this dials their saturation
export function tune(hex) {
  const c = new THREE.Color(hex), hsl = c.getHSL({}, THREE.SRGBColorSpace);
  return '#' + c.setHSL(hsl.h, hsl.s * LOOK.sat, hsl.l, THREE.SRGBColorSpace).getHexString();
}
// one hue per step on near-black; the warm apricot is kept for the baton and the spoken word
export const PAL = {
  bg: '#050507', text: '#f2efe6', soft: '#c6c6cc', ink: '#0b0b10', warm: '#ffc480',
  uefi: tune('#ffb020'), grub: tune('#b194ff'), ok: tune('#3df5a7'), kernel: tune('#29d3ff'), initramfs: tune('#ff6d9b'), systemd: tune('#b6ff3b'), login: tune('#6aa8ff'),
};
// circuit boards, [base, trace]
const BOARDS = {
  power: ['#141a2c', '#4b5f9c'], uefi: ['#0d2b2a', '#4ba88a'], grub: ['#181233', '#6a55c0'], kernel: ['#07202c', '#2a93b3'],
  initramfs: ['#2a0d1d', '#a24670'], systemd: ['#111d0c', '#5c8a2a'], login: ['#0e1730', '#4566b8'],
};
export const boardColors = (step) => ({ base: tune(BOARDS[step][0]), trace: tune(BOARDS[step][1]) });

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const back = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function std(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.25, ...o }); }
export function glow(color, k = 1, o = {}) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), ...o }); }

export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export function box(w, h, d, mat, x, y, z, parent, r = 0.08) {
  return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z, parent);
}
export function cyl(r, h, mat, x, y, z, parent, seg = 40) { return mesh(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z, parent); }

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); if (draw) draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  t.userData.g = g;
  return t;
}

export function rrect(g, x, y, w, h, r, fill, stroke, lw = 2) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function text(g, s, x, y, font, color, align = 'left') {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y);
}

// A flat label lying on a surface (chip markings, part names).
export function decal(str, w, h, parent, x, y, z, color = '#e8ecf6', font = MONO(60)) {
  const tex = canvasTex(512, Math.round(512 * h / w), (g, cw, ch) => {
    g.font = font; const lines = str.split('\n'), px = parseInt(font.split(' ')[1]);
    // too wide for the face: smaller type, never squeezed letters
    const size = Math.floor(px * Math.min(1, (cw - 36) / Math.max(...lines.map((l) => g.measureText(l).width))));
    g.font = font.replace(`${px}px`, `${size}px`); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
    lines.forEach((l, i) => g.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); parent.add(m);
  return m;
}

// Printed circuit board with procedural copper traces, vias and silkscreen.
function pcbTexture(seed, base, trace) {
  return canvasTex(1024, 1024, (g) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    g.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      let x = Math.round(r() * 64) * 16, y = Math.round(r() * 64) * 16;
      const n = 1 + Math.floor(r() * 3), lanes = 1 + Math.floor(r() * 4);
      const pts = [[x, y]];
      for (let k = 0; k < n; k++) {
        const len = 40 + r() * 180, dir = Math.floor(r() * 4) * Math.PI / 2;
        x += Math.cos(dir) * len; y += Math.sin(dir) * len; pts.push([x, y]);
        x += 22; y += 22; pts.push([x, y]);
      }
      g.strokeStyle = trace; g.globalAlpha = 0.25 + r() * 0.45; g.lineWidth = 3;
      for (let l = 0; l < lanes; l++) { g.beginPath(); pts.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0] + l * 9, p[1] - l * 9)); g.stroke(); }
      g.globalAlpha = 0.9; g.fillStyle = trace;
      for (const p of [pts[0], pts[pts.length - 1]]) { g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(p[0], p[1], 2.5, 0, 7); g.fill(); g.fillStyle = trace; }
    }
    g.globalAlpha = 0.45; g.fillStyle = '#dfe6ff'; g.font = '500 16px "Cascadia Mono"';
    for (let i = 0; i < 90; i++) g.fillText('RCQUJ'[Math.floor(r() * 5)] + Math.floor(r() * 900), r() * 990, r() * 1010);
    g.globalAlpha = 1;
    for (let i = 0; i < 420; i++) { const x = r() * 1000, y = r() * 1000, v = r() < .5; g.fillStyle = '#b9a27a'; g.fillRect(x, y, v ? 9 : 18, v ? 18 : 9); g.fillStyle = '#1b1d24'; g.fillRect(x + (v ? 0 : 4), y + (v ? 4 : 0), v ? 9 : 10, v ? 10 : 9); }
  });
}

export function board(w, d, parent, x, y, z, { seed = 1, base = '#0c2430', trace = '#3b8f8a', th = 0.35 } = {}) {
  w *= 0.85; d *= 0.85; // boards stay well inside the frame
  const grp = new THREE.Group(); grp.position.set(x, y, z); parent.add(grp);
  box(w, th, d, std(base, { roughness: 0.6 }), 0, 0, 0, grp);
  const top = mesh(new THREE.PlaneGeometry(w - 0.2, d - 0.2), std('#ffffff', { map: pcbTexture(seed, base, trace), roughness: 0.55, metalness: 0.35 }), 0, th / 2 + 0.005, 0, grp);
  top.rotation.x = -Math.PI / 2; top.castShadow = false;
  const gold = std('#aaa28e', { metalness: 0.9, roughness: 0.3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const t = mesh(new THREE.TorusGeometry(0.26, 0.07, 10, 28), gold, sx * (w / 2 - 0.55), th / 2 + 0.03, sz * (d / 2 - 0.55), grp);
    t.rotation.x = Math.PI / 2;
  }
  return grp;
}

export function chip(w, h, d, label, parent, x, y, z, { legs = false, color = '#14161d', font } = {}) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); parent.add(grp);
  box(w, h, d, std(color, { roughness: 0.38, metalness: 0.4 }), 0, h / 2, 0, grp);
  if (legs) {
    const m = std('#cfd6e4', { metalness: 0.95, roughness: 0.25 });
    const n = 4;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) box(0.5, 0.14, d / n * 0.45, m, s * (w / 2 + 0.2), 0.1, -d / 2 + (i + 0.5) * d / n, grp, 0.03);
  }
  if (label) decal(label, w * 0.92, d * 0.8, grp, 0, h + 0.012, 0, '#cdd3e4', font);
  cyl(Math.min(w, d) * 0.045, 0.02, std('#4a4f60'), -w / 2 + w * 0.1, h + 0.005, -d / 2 + d * 0.13, grp, 16);
  return grp;
}

export function capacitor(parent, x, y, z, r = 0.32, h = 0.8) {
  cyl(r, h, std('#aeb8cc', { metalness: 0.9, roughness: 0.28 }), x, y + h / 2, z, parent, 24);
  cyl(r * 0.8, 0.04, std('#2a2e3c'), x, y + h + 0.01, z, parent, 24);
  cyl(r * 1.08, 0.12, std('#15161c'), x, y + 0.06, z, parent, 24);
}

export function ramStick(parent, x, y, z, len = 6) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  box(0.16, 1.5, len, std('#0f3d35', { roughness: 0.5 }), 0, 0.95, 0, g, 0.03);
  for (let i = 0; i < 5; i++) box(0.3, 0.75, len / 6.4, std('#14161d', { roughness: 0.35, metalness: 0.45 }), 0, 1.1, -len / 2 + len / 10 + i * len / 5, g, 0.03);
  for (let i = 0; i < 26; i++) box(0.19, 0.22, len / 40, std('#b0a78c', { metalness: 1, roughness: 0.3 }), 0, 0.32, -len / 2 + 0.2 + i * (len - 0.4) / 25, g, 0.01);
  box(0.5, 0.35, len + 0.5, std('#1b1e2b'), 0, 0.17, 0, g);
  return g;
}

// A vertical monitor whose picture is redrawn from state: draw(g, w, h, s).
export function screen(parent, wu, hu, px, x, y, z, draw, { stand = false, frame = '#1a1e2c' } = {}) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); parent.add(grp);
  const ph = Math.round(px * hu / wu);
  const tex = canvasTex(px, ph);
  box(wu + 0.36, hu + 0.36, 0.28, std(frame, { metalness: 0.7, roughness: 0.35 }), 0, 0, -0.16, grp, 0.12);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wu, hu), new THREE.MeshBasicMaterial({ map: tex, fog: false, color: new THREE.Color(0.93, 0.93, 0.93) }));
  m.position.z = 0.01; grp.add(m);
  if (stand) {
    cyl(0.18, y - hu / 2, std('#2b3042', { metalness: 0.8 }), 0, -hu / 2 - (y - hu / 2) / 2, -0.3, grp);
    box(2.6, 0.18, 1.4, std('#2b3042', { metalness: 0.8 }), 0, -y + 0.1, -0.3, grp);
  }
  grp.userData.wu = wu; grp.userData.hu = hu;
  grp.userData.paint = (s) => { const g = tex.userData.g; g.clearRect(0, 0, px, ph); draw(g, px, ph, s); tex.needsUpdate = true; };
  return grp;
}

export function padlock(parent, x, y, z, color = '#d3d6de') {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const m = std(color, { metalness: 0.85, roughness: 0.3 });
  box(1.5, 1.2, 0.6, m, 0, 0, 0, g, 0.18);
  const sh = new THREE.Group(); sh.position.set(-0.48, 0.55, 0); g.add(sh);
  const t = mesh(new THREE.TorusGeometry(0.48, 0.13, 12, 32, Math.PI), std('#c3c8d4', { metalness: 0.9, roughness: 0.3 }), 0.48, 0.3, 0, sh);
  t.material.side = THREE.DoubleSide;
  cyl(0.13, 0.4, t.material, 0, 0.15, 0, sh); cyl(0.13, 0.4, t.material, 0.96, 0.15, 0, sh);
  cyl(0.18, 0.64, std('#232733'), 0, 0, 0, g).rotation.x = Math.PI / 2;
  g.userData.open = (k) => { sh.rotation.y = -k * 1.9; sh.position.y = 0.55 + k * 0.3; };
  return g;
}
