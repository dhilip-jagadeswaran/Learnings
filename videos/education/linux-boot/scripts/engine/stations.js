// One group per step. builder(group, B) -> {update(s), shot, socket}.
// B: beat name -> seconds after the step starts (from timeline.json), so every sub-step moves on its word.
// shots: [[second, azimuthDeg, elevationDeg, distance, targetX, targetY, targetZ], ...] (local); the first is the arrival angle.
import * as THREE from 'three';
import * as K from './kit.js';
import * as UI from './ui.js';

// the hero stands beside the monitor at the same camera height and distance, so the hand-over is a pure sideways pan
export const HERO_X = -19, HERO_K = 1.45, HERO_Y = 4.0;
const { PAL, std, glow, box, cyl, mesh, clamp, lerp, ease } = K;
// every element move is 1.5x longer than written, starting on the same word
const ramp = (t, a, b) => K.ramp(t, a, a + (b - a) * 1.5);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// grow in without overshoot: calm, never a pop
const pop = (o, k, base = 1) => { o.visible = k > 0.001; o.scale.setScalar(Math.max(0.001, ease(k) * base)); };
const soft = (color, lit = 0.35) => std(color, { roughness: 0.5, metalness: 0.2, emissive: color, emissiveIntensity: lit });

function link(a, b, mat, lift, parent, r = 0.07) {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const m = mesh(new THREE.TubeGeometry(curve, 40, r, 8), mat, 0, 0, 0, parent);
  m.castShadow = false;
  m.userData = { curve, count: m.geometry.index.count };
  return m;
}
const grow = (m, k) => { m.visible = k > 0.01; m.geometry.setDrawRange(0, Math.floor(m.userData.count * clamp(k) / 6) * 6); };

// upright label on the front of something
const face = (str, w, h, parent, x, y, z, color, font) => { const d = K.decal(str, w, h, parent, x, y, z, color, font); d.rotation.x = 0; return d; };

// a solid block with its name on the front
const block = (parent, label, w, h, color, font, ink = PAL.ink, d = 1.2) => {
  const g = new THREE.Group(); parent.add(g);
  box(w, h, d, color === PAL.text ? std('#c6c3bb', { roughness: 0.7, metalness: 0 }) : soft(color), 0, 0, 0, g, 0.3);
  g.userData.label = face(label, w * 0.94, h * 0.9, g, 0, 0, d / 2 + 0.02, ink, font);
  return g;
};

const driverTile = (parent, w = 4.2) => {
  const t = block(parent, 'driver', w, w * 0.54, PAL.text, K.MONO(150), PAL.ink, 0.6);
  return t;
};

// The hook motif: a disk, cut open, with the driver tile locked inside.
function diskCage(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const r = 4.3, h = 5.6, cut = 0.95; // cut: half-angle of the window facing +z
  const shell = std(K.tune('#e8913c'), { metalness: 0.45, roughness: 0.4, emissive: K.tune('#6a3408'), emissiveIntensity: 0.6, side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true, cut, Math.PI * 2 - 2 * cut), shell, 0, h / 2, 0, g);
  for (const yy of [0.18, h]) cyl(r + 0.12, 0.36, shell, 0, yy, 0, g, 64);
  for (const yy of [0.42, h - 0.24]) { const t = mesh(new THREE.TorusGeometry(r + 0.06, 0.08, 8, 90), soft(PAL.uefi, 0.6), 0, yy, 0, g); t.rotation.x = Math.PI / 2; }
  K.decal('YOUR DISK', 6.4, 1.6, g, 0, h + 0.2, 0.9, PAL.ink, K.MONO(86));
  const tile = driverTile(g); tile.position.set(0, h * 0.53, r * 0.52);
  const cage = new THREE.Group(); g.add(cage);
  const metal = std('#c5cad6', { metalness: 0.9, roughness: 0.35 });
  for (const yy of [h * 0.25, h * 0.79]) {
    const bar = mesh(new THREE.TorusGeometry(r + 0.05, 0.14, 8, 40, cut * 2), metal, 0, yy, 0, cage);
    bar.rotation.set(Math.PI / 2, 0, Math.PI / 2 - cut);
  }
  for (const a of [-0.72, 0.72]) cyl(0.12, h - 0.4, metal, Math.sin(a) * r, h / 2, Math.cos(a) * r, cage, 12);
  const lock = K.padlock(g, 0, h * 0.17, r + 0.35);
  g.userData = {
    tile,
    open(k) { lock.userData.open(clamp(k * 2)); lock.visible = k < 0.7; cage.visible = k < 0.5; },
    lock,
  };
  return g;
}

// Linux's penguin, built from spheres: the kernel as something you can recognise.
// lost: the hero of the hook - worried brows, warm orange beak, a magnifier in one raised flipper
function tux(parent, { lost = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const black = std(lost ? '#262b3d' : '#30364a', { roughness: lost ? 0.3 : 0.4, metalness: lost ? 0.35 : 0.25 });
  const white = std(lost ? '#f1eee4' : '#dcdad2', { roughness: 0.65, metalness: 0, emissive: '#33322c' });
  const beak = std(lost ? '#f59a12' : '#c4a878', { roughness: 0.45, metalness: 0.1, emissive: lost ? '#5a3000' : '#3a2e18' });
  const ball = (r, mat, x, y, z, sx, sy, sz, into = g) => { const m = mesh(new THREE.SphereGeometry(r, 40, 28), mat, x, y, z, into); m.scale.set(sx, sy, sz); return m; };
  const head = new THREE.Group(); head.position.y = 3.35; g.add(head);
  const onHead = (r, mat, x, y, z, sx, sy, sz) => ball(r, mat, x, y - 3.35, z, sx, sy, sz, head);
  ball(1.5, black, 0, 1.95, 0, 1, 1.25, 0.95);
  ball(1.15, white, 0, 1.65, 0.68, 0.95, 1.22, 0.74);
  onHead(1.08, black, 0, 4.05, 0, 1, 0.95, 0.95);
  const pupils = [-0.36, 0.36].map((x) => { onHead(0.32, white, x, 4.32, 0.86, 0.85, 1.1, 0.6); return onHead(0.13, black, x * 0.85, 4.28, 1.07, 1, 1, 0.7); });
  onHead(0.56, beak, 0, 3.8, 1.02, 1.1, 0.48, 0.9);
  for (const x of [-0.85, 0.85]) ball(0.72, beak, x, 0.25, 0.65, 1.1, 0.36, 1.3);
  for (const s of lost ? [-1] : [-1, 1]) ball(0.5, black, s * 1.55, 2.2, 0, 0.5, 1.8, 0.8).rotation.z = s * 0.38;
  let arm;
  if (lost) {
    for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(0.06, 0.34, 6, 12), white, s * 0.4, 4.86 - 3.35, 0.9, head).rotation.z = Math.PI / 2 - s * 0.42;
    arm = new THREE.Group(); arm.position.set(1.2, 2.85, 0.2); g.add(arm); // hangs down at angle 0
    ball(0.5, black, 0, -0.75, 0, 0.55, 1.7, 0.8, arm);
    const glass = new THREE.Group(); glass.position.set(0, -1.55, 0.25); arm.add(glass);
    cyl(0.13, 0.9, std('#c9761f', { roughness: 0.4, metalness: 0.5 }), 0, -0.3, 0, glass, 16);
    mesh(new THREE.TorusGeometry(0.82, 0.14, 14, 56), std('#e9e4d8', { metalness: 0.9, roughness: 0.22 }), 0, -1.55, 0, glass);
    mesh(new THREE.CircleGeometry(0.72, 48), new THREE.MeshBasicMaterial({ color: '#bcd8ff', transparent: true, opacity: 0.16, depthWrite: false }), 0, -1.55, 0, glass).castShadow = false;
  }
  g.userData = { head, pupils, arm };
  return g;
}

// soft round light: the halo behind the hero and the pool under him
function halo(parent, size, color, strength) {
  const tex = K.canvasTex(256, 256, (c) => {
    const r = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, color); r.addColorStop(1, '#000000');
    c.fillStyle = r; c.fillRect(0, 0, 256, 256);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: strength, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  parent.add(m);
  return m;
}

// hardware check card: icon, name, then a tick
function partCard(name) {
  return (g, w, h, s) => {
    g.fillStyle = '#15161d'; g.fillRect(0, 0, w, h);
    g.strokeStyle = g.fillStyle = s.on > 0.5 ? PAL.text : '#8e8e9a'; g.lineWidth = 8;
    g.save(); g.translate(w / 2, h * 0.36);
    if (name === 'CPU') {
      g.strokeRect(-50, -50, 100, 100); g.strokeRect(-22, -22, 44, 44);
      for (let i = -1; i <= 1; i++) for (const d of [-1, 1]) { g.fillRect(i * 28 - 4, d * 52 - (d < 0 ? 20 : 0), 8, 20); g.fillRect(d * 52 - (d < 0 ? 20 : 0), i * 28 - 4, 20, 8); }
    } else if (name === 'Memory') {
      g.strokeRect(-100, -38, 200, 66); for (let i = 0; i < 4; i++) g.fillRect(-82 + i * 46, -22, 28, 34); for (let i = 0; i < 12; i++) g.fillRect(-90 + i * 16, 34, 7, 18);
    } else if (name === 'Disk') {
      g.beginPath(); g.ellipse(0, -36, 70, 22, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(-70, -36); g.lineTo(-70, 36); g.ellipse(0, 36, 70, 22, 0, Math.PI, 0, true); g.lineTo(70, -36); g.stroke();
    } else {
      g.strokeRect(-108, -46, 216, 96); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) g.fillRect(-90 + i * 27, -28 + r * 27, 18, 16); g.fillRect(-55, 27, 110, 12);
    }
    g.restore();
    K.text(g, name, w / 2, h - 34, K.MONO(68), PAL.text, 'center');
    if (s.on > 0.01) {
      g.globalAlpha = s.on;
      g.strokeStyle = PAL.ok; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
      g.fillStyle = PAL.ok; g.beginPath(); g.arc(w - 66, 66, 46, 0, 7); g.fill();
      g.strokeStyle = PAL.ink; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(w - 90, 68); g.lineTo(w - 72, 86); g.lineTo(w - 42, 48); g.stroke();
      g.globalAlpha = 1;
    }
  };
}

export const builders = {
  power(g) {
    K.board(13, 11, g, 0, 0, 0, { seed: 3, ...K.boardColors('power') });
    const metal = std('#8f97a8', { metalness: 0.9, roughness: 0.32 });
    cyl(3.5, 0.7, std('#323a4d', { metalness: 0.8, roughness: 0.4 }), 0, 0.5, 0, g, 64);
    cyl(2.9, 0.4, metal, 0, 0.95, 0, g, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffb020' });
    const ring = mesh(new THREE.TorusGeometry(2.55, 0.14, 16, 90), ringMat, 0, 1.2, 0, g); ring.rotation.x = Math.PI / 2;
    const cap = new THREE.Group(); g.add(cap);
    cyl(2.25, 0.8, std('#bcc3d1', { metalness: 0.85, roughness: 0.35 }), 0, 1.45, 0, cap, 64);
    const symMat = new THREE.MeshBasicMaterial({ color: '#ffb020' });
    const arc = mesh(new THREE.TorusGeometry(0.85, 0.14, 12, 60, Math.PI * 1.6), symMat, 0, 1.9, 0, cap);
    arc.rotation.x = -Math.PI / 2; arc.rotation.z = Math.PI * 0.7;
    box(0.28, 0.14, 1.15, symMat, 0, 1.9, -0.75, cap);
    const waves = [0, 1, 2].map(() => { const w = mesh(new THREE.TorusGeometry(1, 0.035, 8, 90), new THREE.MeshBasicMaterial({ color: '#ffb020', transparent: true }), 0, 0.25, 0, g); w.rotation.x = Math.PI / 2; return w; });
    for (let i = 0; i < 6; i++) K.capacitor(g, -5.4 + (i % 2) * 0.9, 0.18, -3.5 + i * 1.3);
    K.chip(2, 0.4, 2, 'PSU', g, 4.8, 0.18, -3.2);
    return {
      update(s) {
        const press = ramp(s.t, 0.2, 0.45) - 0.6 * ramp(s.t, 0.55, 0.9);
        cap.position.y = -0.42 * press;
        const on = ramp(s.t, 0.35, 0.7);
        ringMat.color.set('#ffb020').multiplyScalar(lerp(0.12, 1.5, on));
        symMat.color.set('#ffb020').multiplyScalar(lerp(0.35, 1.5, on));
        waves.forEach((w, i) => { const p = clamp((s.t - 0.4 - i * 0.3) / 1.4); w.visible = p > 0 && p < 1; w.scale.setScalar(2.8 + p * 6); w.material.opacity = 0.45 * (1 - p); });
      },
      shots: [[0, -22, 36, 33, 0, 1.8, 0], [0.9, 18, 48, 29, 0, 1.4, 0]],
      socket: V(0, 3.6, 0),
    };
  },

  // step 1, three beats: hardware check -> boot list (panel, drawn by main.js) -> boot file
  uefi(g, B) {
    const list = B['2. boot list'], open = B['3. open'], small = B['boot partition'];
    K.board(15, 14, g, 0, 0, 0, { seed: 11, ...K.boardColors('uefi') });
    for (let i = 0; i < 4; i++) K.ramStick(g, 4.2 + i * 0.75, 0.18, -3.6, 4.4);
    for (let i = 0; i < 9; i++) K.capacitor(g, -6.3, 0.18, -4.8 + i * 1.1, 0.3, 0.75);
    box(4.4, 0.35, 4.4, std('#d4d9e4', { metalness: 0.9, roughness: 0.35 }), -2.4, 0.35, -3.6, g);
    for (let i = 0; i < 9; i++) box(3.6, 1.25, 0.18, std('#7d879e', { metalness: 0.95, roughness: 0.3 }), -2.4, 1.15, -5.2 + i * 0.4, g, 0.04);
    K.chip(2.3, 0.35, 2.3, '', g, -4.6, 0.18, 4.6);
    cyl(0.95, 0.3, std('#dfe4ee', { metalness: 0.95, roughness: 0.22 }), 6, 0.35, 5.2, g);
    const fw = K.chip(3.4, 0.75, 2.2, 'UEFI\nCHIP', g, 0.6, 0.2, 5.8, { legs: true, font: K.MONO(100) });
    const halo = [[4.9, 0.1, 0, -1.6], [4.9, 0.1, 0, 1.6], [0.1, 3.2, -2.45, 0], [0.1, 3.2, 2.45, 0]].map(([w, d, x, z]) => box(w, 0.07, d, glow('#ffb020', 2.2), 0.6 + x, 0.24, 5.8 + z, g));
    const scan = box(15, 0.05, 0.16, glow('#ffb020', 2.5), 0, 1.0, 0, g);
    const ssd = K.board(12, 3.0, g, 0, 0.45, 3.0, { seed: 8, base: '#0a3326', trace: '#59c29a', th: 0.25 });
    K.chip(1.8, 0.3, 2.0, '', ssd, -4.6, 0.12, 0);
    for (const x of [-1.9, 0.9, 3.7]) K.chip(2.3, 0.28, 2.2, 'NAND', ssd, x, 0.12, 0);
    for (let i = 0; i < 14; i++) box(0.5, 0.05, 0.11, std('#e0b45a', { metalness: 1, roughness: 0.3 }), -6.05, 0.1, -1.2 + i * 0.185, ssd, 0.01);
    // the voice names CPU, memory, disk; the keyboard follows on its own
    const pace = Math.min(1, (list - B['1. check'] - 0.6) / 3.1);
    const parts = [['CPU', -2.65, 5.5, 0.97], ['Memory', 2.65, 5.5, 1.72], ['Disk', -2.65, 2.2, 2.47], ['Keyboard', 2.65, 2.2, 3.1]].map(([name, x, y, after]) => {
      const card = K.screen(g, 4.8, 3.0, 480, x, y, 1.5, partCard(name), { frame: '#3a3b46' });
      return { card, at: B['1. check'] + after * pace };
    });
    const boot = block(g, 'boot\npartition', 4.2, 2.6, PAL.ok, K.MONO(92)); boot.position.set(-3.0, 2.0, 3.0);
    const rest = block(g, 'rest of disk', 5.4, 2.6, K.tune('#2b3f86'), K.MONO(70), PAL.text); rest.position.set(2.4, 2.0, 3.0);
    const file = block(g, 'grubx64.efi', 6.6, 1.9, PAL.text, K.MONO(72), PAL.ink, 0.5);
    const done = block(g, '✓ opened', 3.8, 1.1, PAL.uefi, K.MONO(120), PAL.ink, 0.4);
    return {
      update(s) {
        parts.forEach(({ card, at }) => {
          pop(card, ramp(s.t, 0.4, 1.1) * (1 - ramp(s.t, list, list + 0.7)));
          if (card.visible) card.userData.paint({ on: ramp(s.t, at - 0.1, at + 0.25) });
        });
        fw.position.y = 0.2 + 0.12 * Math.sin(s.t * 1.8);
        halo.forEach((h) => (h.visible = s.t > 0.2));
        const sweep = (s.t - 0.6) / 2.2;
        scan.visible = sweep > 0 && sweep < 1; scan.position.z = -6.6 + 13.2 * clamp(sweep);
        pop(boot, ramp(s.t, open - 0.3, open + 0.3)); pop(rest, ramp(s.t, open - 0.3, open + 0.3));
        boot.scale.multiplyScalar(1 + 0.08 * Math.sin(Math.PI * clamp((s.t - small) / 1.0)));
        const up = ramp(s.t, open + 0.1, open + 1.1);
        file.position.set(lerp(-3.0, 0, up), lerp(1.8, 4.7, up), 3.2);
        pop(file, ramp(s.t, open, open + 0.5));
        done.position.set(0, 6.5, 3.2); pop(done, ramp(s.t, open + 1.2, open + 1.7));
      },
      shots: [[0, -24, 36, 31, 0, 2.4, 1.6], [B['1. check'], -9, 21, 31, 0, 3.4, 1.8], [list, 14, 32, 34, 0, 2.6, 1.5], [open - 0.2, -16, 24, 32, -0.3, 3.3, 2.6]],
      socket: V(6.4, 1.0, 1.5),
    };
  },

  // step 2: bootloader -> GRUB -> two things into memory
  grub(g, B) {
    const named = B.GRUB, mem = B['into memory'], kern = B.kernel, rd = B.initramfs;
    K.board(15, 14, g, 0, 0, 0, { seed: 21, ...K.boardColors('grub') });
    const loader = block(g, 'Bootloader', 7.0, 2.4, PAL.grub, K.MONO(90));
    const grubName = face('GRUB', 6.6, 2.1, loader, 0, 0, 0.63, PAL.ink, K.MONO(120));
    const linux = block(g, 'Linux', 4.4, 1.8, PAL.uefi, K.MONO(130)); linux.position.set(0, 1.8, 3.0);
    const toLinux = link(V(0, 4.6, 2.6), V(0, 2.8, 3.0), glow(PAL.grub, 1.6), 0.2, g, 0.12);
    const shelf = new THREE.Group(); g.add(shelf);
    for (const x of [-3.9, -2.9, -1.9, 1.9, 2.9, 3.9]) K.ramStick(shelf, x, 0.18, 2.6, 5.2);
    K.decal('memory', 5.0, 1.5, shelf, 0, 0.22, 6.0, '#d5c8ff', K.MONO(140));
    const vm = block(g, 'Linux\nkernel', 4.6, 2.8, PAL.kernel, K.MONO(112));
    const small = block(g, '?', 4.6, 2.8, PAL.initramfs, K.MONO(190));
    const smallName = face('initramfs', 4.4, 1.6, small, 0, 0, 0.63, PAL.ink, K.MONO(84));
    const arrows = [-2.7, 2.7].map((x) => link(V(0, 6.6, 1.0), V(x, 5.0, 3.0), glow(PAL.grub, 1.6), 0.4, g, 0.09));
    return {
      update(s) {
        const t = s.t;
        // the loader: centre stage, then loads from above
        const up = ramp(t, mem - 0.4, mem + 0.5);
        loader.position.set(0, lerp(5.6, 7.0, up), lerp(2.6, 1.0, up));
        pop(loader, ramp(t, 0.3, 1.0), lerp(1, 0.75, up));
        const isGrub = ramp(t, named - 0.2, named + 0.2);
        loader.userData.label.visible = isGrub < 0.5; grubName.visible = isGrub >= 0.5;
        const loads = ramp(t, 2.0, 2.7) * (1 - ramp(t, mem - 0.5, mem));
        pop(linux, loads); grow(toLinux, loads);
        pop(shelf, ramp(t, mem - 0.2, mem + 0.5));
        [[vm, kern - 0.2, -2.7, 0], [small, kern + 1.1, 2.7, 1]].forEach(([p, from, x, i]) => {
          const k = ramp(t, from, from + 1.0);
          pop(p, ramp(t, from, from + 0.4));
          p.position.set(x, lerp(5.8, 3.8, k), 3.0);
          grow(arrows[i], ramp(t, from - 0.3, from + 0.2) * (1 - ramp(t, from + 1.0, from + 1.4)));
        });
        small.userData.label.visible = t < rd; smallName.visible = t >= rd;
        small.scale.multiplyScalar(1 + 0.1 * Math.sin(Math.PI * clamp((t - rd - 0.6) / 1.0))); // the box to remember
      },
      shots: [[0, -24, 28, 31, 0, 4.2, 1.6], [named - 0.2, 14, 15, 28, 0, 4.7, 2.0], [mem, -22, 30, 32, 0, 3.3, 2.4], [rd, 16, 24, 30, 0.4, 3.3, 2.8]],
      socket: V(6.4, 5.5, 0),
    };
  },

  // step 3: memory, CPU, drivers, then the disk it may not read
  kernel(g, B) {
    const lost = B['main disk'];
    K.board(15, 14, g, 0, 0, 0, { seed: 31, ...K.boardColors('kernel') });
    for (let i = 0; i < 2; i++) { K.ramStick(g, -6.2 + i * 0.8, 0.18, -1.2, 7); K.ramStick(g, 5.4 + i * 0.8, 0.18, -1.2, 7); }
    const pingu = tux(g);
    const shellM = std('#17617c', { metalness: 0.75, roughness: 0.25, emissive: '#0b3b4d' });
    const core = new THREE.Group(); core.position.set(0, 2.9, 1.4); g.add(core);
    const faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]].map((n) => {
      const f = box(n[0] ? 0.22 : 5.2, n[1] ? 0.22 : 5.2, n[2] ? 0.22 : 5.2, shellM, 0, 0, 0, core, 0.1);
      f.userData.d = V(...n); return f;
    });
    const heart = mesh(new THREE.IcosahedronGeometry(3.4, 1), glow('#29d3ff', 1.7, { wireframe: true, transparent: true, opacity: 0.35 }), 0, 2.9, 0.4, g);
    heart.castShadow = false;
    const tag = block(g, 'Linux kernel', 6.0, 1.3, PAL.kernel, K.MONO(76));
    const mods = [['memory', -3.5, 5.5, B.memory], ['CPU', 3.5, 5.5, B.CPU], ['drivers', 0, 7.3, B.drivers]].map(([n, x, y, at]) => {
      const m = block(g, n, 3.6, 1.6, PAL.kernel, K.MONO(104)); m.position.set(x, y, 1.0);
      return { m, at, l: link(V(0, 3.6, 1.4), V(x, y - 0.6, 1.0), glow('#29d3ff', 1.8), 0.5, g, 0.07) };
    });
    const disk = diskCage(g, 2.4, 0.8, 2.0);
    const ask = block(g, "can't read yet?", 6.2, 1.4, PAL.text, K.MONO(62)); ask.position.set(0.8, 6.6, 2.0);
    return {
      update(s) {
        const aside = ramp(s.t, lost - 0.4, lost + 0.6);
        const unpack = ramp(s.t, 0.3, 1.4);
        faces.forEach((f) => { f.position.copy(f.userData.d).multiplyScalar(2.6 + unpack * 4); f.scale.setScalar(Math.max(0.001, 1 - unpack)); f.visible = unpack < 0.99; });
        heart.visible = unpack > 0.05 && aside < 0.9; heart.rotation.set(s.t * 0.3, s.t * 0.45, 0); heart.scale.setScalar(Math.max(0.001, unpack * (1 - aside)));
        pop(pingu, ramp(s.t, 0.2, 1.1), 1.05);
        pingu.position.set(-2.9 * aside, 0.2 + 0.07 * Math.sin(s.t * 1.6), 1.4);
        tag.position.set(0, 1.9, 4.4); pop(tag, ramp(s.t, 0.6, 1.3) * (1 - aside));
        mods.forEach(({ m, l, at }) => { const k = ramp(s.t, at - 0.2, at + 0.45) * (1 - aside); pop(m, k); grow(l, k); });
        pop(disk, ramp(s.t, lost - 0.1, lost + 0.8), 0.6);
        disk.userData.open(0);
        pop(ask, ramp(s.t, lost + 0.5, lost + 1.1));
      },
      shots: [[0, -22, 22, 29, 0, 3.6, 1.6], [B.memory - 0.3, 10, 13, 32, 0, 4.5, 1.2], [lost, -12, 17, 31, 0, 4.6, 1.5]],
      socket: V(6.2, 2.4, 1.2),
    };
  },

  // step 4: locked disk -> car keys -> box in memory -> driver -> real disk mounted and taking over
  initramfs(g, B) {
    const keys = B['car keys'], openAt = B['the box'], rise = B.driver, mounted = B.mounted, over = B['takes over'];
    K.board(15, 14, g, 0, 0, 0, { seed: 41, ...K.boardColors('initramfs') });
    const disk = diskCage(g, 0, 2.2, -2.6);
    cyl(3.6, 2.2, std('#39435c', { metalness: 0.9, roughness: 0.3 }), 0, 1.1, -2.6, g, 56);
    cyl(3.66, 0.12, glow('#ff5d8f', 1.6), 0, 1.7, -2.6, g, 56);
    for (let i = 0; i < 7; i++) K.capacitor(g, 6.3, 0.18, -4.5 + i * 1.3, 0.3, 0.75);
    K.chip(2.2, 0.35, 2.2, '', g, -5.2, 0.18, 4.6, { legs: true });
    // the box from the GRUB step
    const wall = std('#c2356b', { metalness: 0.55, roughness: 0.35, emissive: '#3a0a1e' });
    const tb = new THREE.Group(); tb.position.set(0, 1.5, 5.0); g.add(tb);
    box(6.4, 0.3, 3.0, wall, 0, 0.15, 0, tb); box(6.4, 2.1, 0.3, wall, 0, 1.2, 1.35, tb); box(6.4, 2.1, 0.3, wall, 0, 1.2, -1.35, tb);
    box(0.3, 2.1, 3.0, wall, -3.05, 1.2, 0, tb); box(0.3, 2.1, 3.0, wall, 3.05, 1.2, 0, tb);
    const lid = new THREE.Group(); lid.position.set(0, 2.25, -1.35); tb.add(lid);
    box(6.4, 0.3, 3.0, wall, 0, 0, 1.5, lid);
    face('initramfs', 5.8, 1.5, tb, 0, 1.2, 1.52, PAL.ink, K.MONO(92));
    const tool = driverTile(g, 3.4);
    const dirs = ['home', 'apps', 'files'].map((n, i) => {
      const d = block(g, n, 2.5, 1.6, PAL.text, K.MONO(150), PAL.ink, 0.45);
      d.position.set(-2.8 + i * 2.8, 5.8, 2.2); return d;
    });
    const ok = block(g, 'real disk ready', 7.0, 1.3, PAL.ok, K.MONO(58)); ok.position.set(0, 2.4, 4.6);
    return {
      update(s) {
        const t = s.t;
        lid.rotation.x = -1.9 * ramp(t, openAt, openAt + 0.9) * (1 - ramp(t, rise + 1.2, rise + 2.2));
        // the driver rises out of the box, carries over to the disk, and the disk opens
        const arrive = Math.min(mounted - 0.1, rise + 2.4);
        const up = ramp(t, rise, rise + 0.8), go = K.ramp(t, rise + 1.0, arrive);
        const done = ramp(t, arrive, arrive + 0.8);
        const size = ramp(t, rise - 0.1, rise + 0.4) * lerp(1, 0.6, go) * (1 - ramp(t, arrive, arrive + 0.4));
        tool.visible = size > 0.01;
        pop(disk.userData.tile, 1 - ramp(t, rise - 0.5, rise));
        tool.position.set(0, lerp(lerp(2.5, 5.4, up), 3.3, go), lerp(5.0, 2.4, go)); // into the lock
        tool.scale.setScalar(Math.max(0.001, size));
        const mind = ramp(t, keys, keys + 0.6) * (1 - ramp(t, keys + 1.5, keys + 2.1)); // "car keys": the lock grows
        disk.userData.lock.scale.setScalar(1.1 + 0.8 * mind);
        disk.userData.open(done);
        dirs.forEach((d, i) => pop(d, ramp(t, mounted + 0.2 + i * 0.2, mounted + 0.8 + i * 0.2)));
        // the temporary box hands over and leaves
        const gone = ramp(t, over + 0.2, over + 1.4);
        tb.position.y = 1.5 - 3.5 * gone; pop(tb, 1 - gone);
        pop(ok, ramp(t, over + 0.6, over + 1.3));
      },
      shots: [[0, -24, 28, 35, 0, 3.6, 0.4], [keys, 10, 14, 30, 0, 4.2, -0.8], [openAt - 0.2, -14, 27, 31, 0, 3.6, 1.8], [rise, 15, 20, 33, 0, 4.0, 0.8], [mounted, -8, 17, 34, 0, 3.8, 0]],
      socket: V(-6.2, 4.6, 0),
    };
  },

  // step 5: who starts the rest? -> systemd, the manager -> services light up on their words -> the login screen is one of them
  systemd(g, B) {
    const role = B.manager, named = B.systemd, run = B.services, many = B['side by side'], last = B['one of them'];
    K.board(15, 14, g, 0, 0, 0, { seed: 51, ...K.boardColors('systemd') });
    const lime = K.tune('#8fd23a'), off = '#2b3322';
    const gem = new THREE.Group(); g.add(gem);
    mesh(new THREE.IcosahedronGeometry(1.45, 0), std('#b6ff3b', { emissive: '#5f9412', emissiveIntensity: 0.9, metalness: 0.5, roughness: 0.3, flatShading: true }), 0, 0, 0, gem);
    mesh(new THREE.IcosahedronGeometry(2.0, 1), glow('#b6ff3b', 1.5, { wireframe: true }), 0, 0, 0, gem).castShadow = false;
    const ask = face('?', 2.6, 2.6, g, 0, 8.6, 3.9, PAL.text, K.HEAVY(400));
    const boss = block(g, 'manager', 7.6, 2.0, lime, K.MONO(120)); boss.position.set(0, 8.6, 2.2);
    const bossName = face('systemd', 7.1, 1.8, boss, 0, 0, 0.63, PAL.ink, K.MONO(120));
    // [name, x, y, lights up at]: two on their words, three side by side, then the login screen
    const nodes = [
      ['network', -3.35, 6.0, B.network], ['sound', 3.35, 6.0, B.sound],
      ['bluetooth', -3.35, 4.0, many + 0.1], ['printing', 3.35, 4.0, many + 0.3],
      ['logs', -3.35, 2.0, many + 0.5], ['login screen', 3.35, 2.0, last + 0.1],
    ].map(([n, x, y, at], i) => {
      const login = i === 5, grp = new THREE.Group(); grp.position.set(x, y, 2.2); g.add(grp);
      const idle = block(grp, n, 5.9, 1.55, off, K.MONO(92), PAL.text, 0.8);
      const lit = block(grp, n, 5.9, 1.55, login ? PAL.login : lime, K.MONO(92), PAL.ink, 0.8);
      const wire = link(V(0, 8.6, 1.4), V(x, y, 1.9), glow(login ? PAL.login : lime, 1.3), 0.3, g, 0.09);
      return { grp, idle, lit, wire, at, login };
    });
    return {
      update(s) {
        const t = s.t;
        const name = ramp(t, role - 0.1, role + 0.3);
        gem.position.set(0, 8.6, 1.4); gem.rotation.set(t * 0.1, t * 0.35, 0); pop(gem, 1 - name);
        ask.visible = name < 0.5; ask.material.opacity = 1 - name;
        const isNamed = K.ramp(t, named - 0.1, named + 0.3);
        pop(boss, name, 1 + 0.14 * Math.sin(Math.PI * isNamed));
        bossName.visible = isNamed > 0.5; boss.userData.label.visible = !bossName.visible;
        const end = ramp(t, last, last + 0.4);
        nodes.forEach(({ grp, idle, lit, wire, at, login }, i) => {
          pop(grp, ramp(t, 0.2 + i * 0.16, 0.6 + i * 0.16)); // "everything else" waits, not started
          const wave = Math.sin(Math.PI * clamp((t - run - i * 0.07) / 0.45)); // these are the services
          const on = K.ramp(t, at - 0.12, at + 0.2);
          lit.visible = on > 0.5; idle.visible = !lit.visible;
          grp.scale.multiplyScalar(1 + 0.08 * wave + 0.1 * Math.sin(Math.PI * on) + (login ? 0.12 * end : 0));
          grp.position.z = 2.2 + (login ? 1.2 * end : 0);
          grow(wire, on);
        });
      },
      shots: [[0, -10, 10, 31, 0, 5.0, 1.6], [run - 0.5, 0, 9, 31, 0, 5.0, 1.6]],
      socket: V(6.6, 8.6, 1.0),
    };
  },

  // step 6: login screen -> password -> check -> desktop (the screen is painted by ui.js)
  login(g, B) {
    K.board(15, 14, g, 0, 0, 0, { seed: 61, ...K.boardColors('login') });
    const sc = K.screen(g, 9.8, 6.4, 980, 0, 6.0, -1.0, UI.loginScreen, { stand: true, frame: '#4a4b58' });
    const kb = new THREE.Group(); kb.position.set(0, 0.2, 4.4); g.add(kb);
    box(8.6, 0.35, 3.0, std('#1b2036', { metalness: 0.6 }), 0, 0.18, 0, kb, 0.15);
    const keys = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) keys.push(box(0.54, 0.22, 0.52, std('#3a4364', { roughness: 0.5 }), -3.74 + c * 0.68, 0.45, -1.02 + r * 0.68, kb, 0.08));
    const lit = glow('#5b9dff', 2.2), unlit = keys[0].material;
    // the hook: Linux, big and lost, alone on black
    const apart = new THREE.Group(); apart.position.set(HERO_X, HERO_Y, 0); apart.scale.setScalar(HERO_K); g.add(apart);
    const pingu = tux(apart, { lost: true }); pingu.position.x = -0.8;
    halo(apart, 13, '#8a4a10', 0.55).position.set(0, 3.2, -3.5);
    const pool = halo(apart, 10, '#b0661c', 0.7); pool.position.set(0, 0.02, 0.6); pool.rotation.x = -Math.PI / 2;
    return {
      update(s) {
        sc.userData.paint(s);
        // one key lights per dot in the password box
        const k = s.cold ? -1 : (s.t - B.password + 0.4) / (B.check - B.password);
        const hit = k > 0 && k < 1 ? (Math.floor(k * 10) * 17 + 7) % 48 : -1;
        keys.forEach((key, n) => { key.material = n === hit ? lit : unlit; key.position.y = n === hit ? 0.36 : 0.45; });
        apart.visible = s.lost > 0.001;
        // looking around: the head and eyes follow the magnifier
        const sweep = Math.sin(s.clock * 2.2 - 0.6), { head, pupils, arm } = pingu.userData;
        head.rotation.set(0.04 * Math.sin(s.clock * 1.4), 0.4 * sweep, -0.07 + 0.08 * Math.sin(s.clock * 1.3));
        pupils.forEach((p, i) => { p.position.x = (i ? 0.306 : -0.306) + 0.08 * sweep; });
        arm.rotation.z = 2.0 + 0.18 * sweep;
        pingu.rotation.set(0, 0.12 * sweep, 0.035 * Math.sin(s.clock * 1.1));
        pingu.position.y = 0.05 * Math.sin(s.clock * 2.6);
      },
      screen: sc,
      socket: V(6.8, 3.6, 0),
    };
  },
};
