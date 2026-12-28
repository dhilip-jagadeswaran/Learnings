import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TL = await (await fetch('/timeline.json')).json();
const SC_MAP = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
const LN_MAP = Object.fromEntries(TL.lines.map(l => [l.id, l]));
const $ = (s) => document.querySelector(s);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, d) => clamp((t - a) / d);
const out = (x) => 1 - (1 - x) ** 3;
const io = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2);
const wtWord = (lid, word) => {
  const ln = LN_MAP[lid], re = new RegExp(word, 'i');
  for (const w of ln.words) if (re.test(w.text)) return w.t0;
  return ln.start;
};

// ---------- Three.js Studio Setup ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.72;

const cam = new THREE.PerspectiveCamera(32, 1080 / 1920, 0.1, 120);
const key = new THREE.DirectionalLight('#ffffff', 2.4);
key.position.set(-6, 12, 10);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
key.shadow.radius = 6;
scene.add(key);

const violetFill = new THREE.PointLight('#A78BFA', 4.5, 28);
violetFill.position.set(-6, 4, 6);
scene.add(violetFill);

const cyanRim = new THREE.PointLight('#22D3EE', 3.8, 28);
cyanRim.position.set(6, 3, 5);
scene.add(cyanRim);

const FLOOR = -2.85;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.38 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true;
scene.add(floor);

// ---------- Materials & Helpers ----------
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });
const metal = mat('#CBD5E1', { metalness: 0.88, roughness: 0.24 });
const gold = mat('#F59E0B', { metalness: 0.92, roughness: 0.2 });
const pcbGreen = mat('#064E3B', { roughness: 0.42, metalness: 0.1, clearcoat: 0.7 });
const darkSlate = mat('#0F172A', { roughness: 0.38, metalness: 0.25 });
const silicon = mat('#1E293B', { roughness: 0.22, metalness: 0.65, clearcoat: 0.8 });

const box = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.05, h / 2.05, d / 2.05));
const add = (parent, geo, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
};
const group = (parent) => { const g = new THREE.Group(); parent.add(g); return g; };
const rr = (c, x, y, w, h, r, f, stroke) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (f) { c.fillStyle = f; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 4; c.stroke(); }
};

function panel(w, h, px, draw) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  let last = null;
  m.redraw = (arg) => {
    const k = JSON.stringify(arg) ?? '';
    if (k === last) return;
    last = k;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.save();
    draw(c, cv.width, cv.height, arg);
    c.restore();
    tex.needsUpdate = true;
  };
  return m;
}

// Reusable 3D Hardware Builders
function buildLaptop(parent) {
  const g = group(parent);
  add(g, box(5.8, 0.24, 3.6, 0.09), metal, 0, 0.12, 0);
  // Keyboard deck
  const kb = panel(5.1, 1.85, 110, (c, W, H) => {
    rr(c, 0, 0, W, H, 18, '#0F172A');
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) rr(c, 16 + k * 38, 14 + r * 36, 31, 29, 6, '#334155');
  });
  kb.redraw(1); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.246, -0.35); g.add(kb);
  // Trackpad
  add(g, box(1.7, 0.02, 0.9, 0.01), mat('#94A3B8', { metalness: 0.7, roughness: 0.3 }), 0, 0.242, 1.15);
  // Lid + Glowing Desktop Screen
  const lid = group(g); lid.position.set(0, 0.22, -1.72); lid.rotation.x = -0.18;
  add(lid, box(5.8, 3.7, 0.16, 0.07), darkSlate, 0, 1.85, 0);
  const scr = panel(5.45, 3.35, 180, (c, W, H, active) => {
    const grd = c.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#1E1B4B'); grd.addColorStop(1, '#0F172A');
    rr(c, 0, 0, W, H, 16, grd);
    rr(c, 0, 0, W, 42, 0, '#090D16');
    c.fillStyle = '#C4B5FD'; c.font = '800 22px "JetBrains Mono", monospace';
    c.fillText('🐧 Ubuntu Linux', 22, 29);
    c.fillStyle = '#E2E8F0'; c.fillText('10:42', W / 2 - 34, 29);
    // Bottom dock
    rr(c, W * 0.28, H - 56, W * 0.44, 42, 14, 'rgba(15,23,42,0.85)', '#475569');
    const cols = ['#22D3EE', '#F59E0B', '#A78BFA', '#A3E635'];
    cols.forEach((col, i) => rr(c, W * 0.32 + i * 94, H - 48, 28, 28, 8, col));
    c.fillStyle = cols[active]; c.font = '800 26px "JetBrains Mono", monospace';
    c.fillText('1 CPU CORE · TIME SHARING', 28, H - 90);
  });
  scr.position.set(0, 1.86, 0.088); lid.add(scr);
  g.screen = scr;
  return g;
}

function buildAppWindow3D(parent, w, h, title, accent, drawBody) {
  const g = group(parent);
  const frame = add(g, box(w + 0.14, h + 0.14, 0.14, 0.06), darkSlate);
  const glow = add(g, box(w + 0.22, h + 0.22, 0.08, 0.06), mat(accent, { emissive: accent, emissiveIntensity: 0.4, transparent: true, opacity: 0.25 }), 0, 0, -0.04);
  const p = panel(w, h, 200, (c, W, H, arg) => {
    rr(c, 0, 0, W, H, 22, '#0B1120', arg?.hot ? accent : '#334155');
    rr(c, 0, 0, W, 56, 0, '#1E293B');
    [['#FB7185', 30], ['#F59E0B', 56], ['#A3E635', 82]].forEach(([col, x]) => {
      c.beginPath(); c.arc(x, 28, 9, 0, 7); c.fillStyle = col; c.fill();
    });
    c.fillStyle = '#F8FAFC'; c.font = '800 24px "JetBrains Mono", monospace';
    c.fillText(title, 108, 36);
    if (arg?.badge) {
      c.fillStyle = arg.hot ? accent : '#94A3B8'; c.textAlign = 'right';
      c.fillText(arg.badge, W - 24, 36); c.textAlign = 'left';
    }
    drawBody(c, W, H, arg || {});
  });
  p.position.z = 0.078; g.add(p);
  g.panel = p; g.glow = glow; g.frame = frame;
  return g;
}

function buildCpuChip3D(parent, w = 5.4, d = 3.8) {
  const g = group(parent);
  // Green/dark PCB substrate
  add(g, box(w, 0.26, d, 0.06), mat('#0F172A', { roughness: 0.35, metalness: 0.3 }), 0, 0.13, 0);
  // Brushed metal heatspreader bezel
  add(g, box(w - 0.36, 0.16, d - 0.36, 0.08), metal, 0, 0.31, 0);
  // Dark silicon core top
  add(g, box(w - 0.72, 0.12, d - 0.72, 0.05), silicon, 0, 0.40, 0);
  // Gold pins along front & sides
  const pinGeo = box(0.08, 0.16, 0.24, 0.02);
  for (let i = -5; i <= 5; i++) {
    add(g, pinGeo, gold, i * 0.42, 0.08, d / 2 + 0.08);
    add(g, pinGeo, gold, i * 0.42, 0.08, -d / 2 - 0.08);
  }
  const sidePin = box(0.24, 0.16, 0.08, 0.02);
  for (let i = -3; i <= 3; i++) {
    add(g, sidePin, gold, w / 2 + 0.08, 0.08, i * 0.44);
    add(g, sidePin, gold, -w / 2 - 0.08, 0.08, i * 0.44);
  }
  return g;
}

function buildRamStick3D(parent) {
  const g = group(parent);
  add(g, box(6.2, 0.22, 2.2, 0.05), pcbGreen, 0, 0.11, 0);
  // Black DRAM modules
  for (let i = -2; i <= 2; i++) add(g, box(0.75, 0.12, 1.0, 0.03), darkSlate, i * 1.15, 0.25, -0.2);
  // Shiny gold edge connector pins along front edge
  for (let i = -11; i <= 11; i++) {
    if (i === 0) continue; // DIMM notch
    add(g, box(0.16, 0.10, 0.26, 0.02), gold, i * 0.24, 0.09, 1.12);
  }
  return g;
}

function buildNumberBlock3D(parent, text, color, w = 1.35, h = 0.72, d = 0.95) {
  const g = group(parent);
  add(g, box(w, h, d, 0.10), mat(color, { emissive: color, emissiveIntensity: 0.22, roughness: 0.25 }));
  const lbl = panel(w * 0.92, h * 0.85, 190, (c, W, H, t) => {
    c.fillStyle = '#070B14'; c.font = '900 105px "JetBrains Mono", monospace';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(t, W / 2, H * 0.54);
  });
  lbl.redraw(text); lbl.position.z = d / 2 + 0.01; g.add(lbl);
  const topLbl = panel(w * 0.92, d * 0.85, 190, (c, W, H, t) => {
    c.fillStyle = '#070B14'; c.font = '900 105px "JetBrains Mono", monospace';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(t, W / 2, H * 0.54);
  });
  topLbl.redraw(text); topLbl.rotation.x = -Math.PI / 2; topLbl.position.y = h / 2 + 0.01; g.add(topLbl);
  return g;
}

// ---------- Scene Definitions ----------
const TITLES = {
  hook: ['PART 2/10 · CONTINUING FROM PART 1 (PROCESSES)', '1 CPU core. <span class="vi">10 open apps.</span>', 'Part 1 showed how apps become processes — now see how 1 core runs them all.'],
  desk: ['STEP 1 · INSIDE THE PROCESSOR', 'One small <span class="vi">CPU desk.</span>', 'Fast silicon registers hold live numbers + a bookmark for the next step.'],
  collision: ['STEP 2 · WITHOUT SAVING', 'Same CPU. <span class="rd">Broken math.</span>', 'App 2 smashes into the same registers and wipes App 1\'s numbers.'],
  switch: ['STEP 3 · THE CONTEXT SWITCH', 'Save into <span class="vi">task_struct.</span>', 'Linux copies CPU registers into RAM, then loads the next app cleanly.'],
  queues: ['STEP 4 · CLEAN ROTATION', 'Waiting in the <span class="vi">ready queue.</span>', 'Each app keeps its own saved desk while taking turns on the CPU.'],
  end: ['CORE TAKEAWAY · SAVE THIS', 'Save. Swap. <span class="vi">Restore.</span>', 'Follow @thelinux.dev · Comment "CSWITCH" for the visual notes.'],
};

const SCENES = [];
function defScene(id, build) {
  const g = group(scene);
  const s = SC_MAP[id];
  SCENES.push({ id, g, start: s.start, end: s.end, tick: build(g, s.start) });
}

// SCENE 1: Real 3D Laptop + 4 Floating 3D App Windows + Glowing CPU Core Beam
defScene('hook', (g, t0) => {
  const lap = buildLaptop(g); lap.position.set(0, FLOOR + 0.05, -0.5); lap.scale.setScalar(0.95);
  const cpuOrb = add(g, box(0.95, 0.95, 0.95, 0.14), mat('#A78BFA', { emissive: '#A78BFA', emissiveIntensity: 0.55 }), 0, FLOOR + 1.0, 1.3);
  const beam = add(g, new THREE.CylinderGeometry(0.06, 0.06, 1, 16), mat('#22D3EE', { emissive: '#22D3EE', emissiveIntensity: 1.4, transparent: true, opacity: 0.85 }));

  const winDefs = [
    ['main.py', '#22D3EE', [-2.15, 2.3, 0.8], (c, W, H, a) => {
      c.fillStyle = '#C4B5FD'; c.font = '700 28px "JetBrains Mono"'; c.fillText('def add():', 24, 115);
      c.fillStyle = '#22D3EE'; c.fillText('  return 12 + 20', 24, 160);
      c.fillStyle = '#A3E635'; c.fillText('print("OK")' + (a.blink ? '_' : ''), 24, 205);
    }],
    ['Music Player', '#F59E0B', [2.15, 2.3, 0.8], (c, W, H, a) => {
      c.fillStyle = '#FFF'; c.font = '800 30px "Inter"'; c.fillText('♪ Lo-Fi Kernel', 24, 112);
      for (let i = 0; i < 7; i++) {
        const bh = a.hot ? (30 + 65 * Math.abs(Math.sin((a.t || 0) * 11 + i))) : (28 + (i % 3) * 16);
        rr(c, 28 + i * 52, 225 - bh, 34, bh, 8, i % 2 ? '#F59E0B' : '#A78BFA');
      }
    }],
    ['Browser', '#A78BFA', [-2.15, 0.1, 1.4], (c, W, H) => {
      rr(c, 24, 80, W - 48, 42, 10, '#0F172A', '#475569');
      c.fillStyle = '#94A3B8'; c.font = '700 22px "JetBrains Mono"'; c.fillText('https://kernel.org', 40, 108);
      rr(c, 24, 142, W * 0.65, 28, 8, 'rgba(167,139,250,0.35)');
      rr(c, 24, 184, W * 0.85, 20, 6, 'rgba(255,255,255,0.16)');
    }],
    ['Terminal', '#A3E635', [2.15, 0.1, 1.4], (c, W, H, a) => {
      c.fillStyle = '#A3E635'; c.font = '800 28px "JetBrains Mono"'; c.fillText('$ vmstat 1', 24, 115);
      c.fillStyle = '#22D3EE'; c.fillText(`cs: ${1420 + Math.floor((a.t || 0) * 90)}/s`, 24, 165);
      c.fillStyle = '#94A3B8'; c.fillText('1 core active', 24, 210);
    }],
  ];
  const wins = winDefs.map(([name, col, pos, draw]) => {
    const w = buildAppWindow3D(g, 3.1, 1.9, name, col, draw);
    w.basePos = new THREE.Vector3(...pos); w.col = col;
    return w;
  });
  const wDoz = wtWord('L1', 'dozens') - t0;

  return (t) => {
    const T = t - t0;
    const period = T < wDoz ? 1.15 : 0.62;
    const step = Math.floor(T / period) % 4;
    cam.position.set(Math.sin(T * 0.45) * 1.1, 2.35, 22.8); cam.lookAt(0, 0.55, 0);
    lap.screen.redraw(step);
    lap.rotation.y = Math.sin(T * 0.6) * 0.08;
    cpuOrb.rotation.set(T * 1.4, T * 2.1, 0);
    cpuOrb.material.color.set(wins[step].col);
    cpuOrb.material.emissive.set(wins[step].col);

    wins.forEach((w, i) => {
      const on = i === step;
      const zPush = on ? 1.15 : 0;
      const bob = Math.sin(T * 2.4 + i * 1.5) * 0.08;
      w.position.set(w.basePos.x, w.basePos.y + bob, w.basePos.z + zPush);
      w.rotation.y = (i % 2 === 0 ? 0.16 : -0.16) * (on ? 0.5 : 1);
      w.scale.setScalar(on ? 1.07 : 0.94);
      w.glow.material.opacity = on ? 0.5 : 0.08;
      w.panel.redraw({ hot: on, badge: on ? 'RUNNING ●' : 'READY', blink: Math.floor(T * 5) % 2 === 0, t: Math.round(T * 10) / 10 });
    });

    // Aim 3D glowing beam from CPU orb to active window
    const a = cpuOrb.position, b = wins[step].position;
    beam.position.copy(a).lerp(b, 0.5);
    beam.scale.set(1, a.distanceTo(b), 1);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    beam.material.color.set(wins[step].col); beam.material.emissive.set(wins[step].col);
  };
});

// SCENE 2: Real 3D Silicon CPU Chip with 3D Register Blocks + Moving 3D Bookmark Arrow
defScene('desk', (g, t0) => {
  const cpu = buildCpuChip3D(g, 5.8, 4.4);
  cpu.position.set(0, -0.45, 0);
  const b12 = buildNumberBlock3D(g, '12', '#22D3EE');
  const b20 = buildNumberBlock3D(g, '20', '#22D3EE');
  // Register slot labels on chip surface
  const regPlate = panel(5.0, 1.3, 180, (c, W, H) => {
    rr(c, 16, 12, W * 0.44, H - 24, 18, 'rgba(34,211,238,0.12)', '#22D3EE');
    rr(c, W * 0.52, 12, W * 0.44, H - 24, 18, 'rgba(34,211,238,0.12)', '#22D3EE');
    c.fillStyle = '#22D3EE'; c.font = '800 34px "JetBrains Mono"';
    c.fillText('R0', 38, 60); c.fillText('R1', W * 0.52 + 24, 60);
  });
  regPlate.redraw(1); regPlate.rotation.x = -Math.PI / 2; regPlate.position.set(0, 0.04, 0.9); g.add(regPlate);

  // Floating 3D Code Board + 3D Amber Bookmark Arrow
  const codeCard = buildAppWindow3D(g, 5.0, 2.0, 'PROGRAM COUNTER (BOOKMARK)', '#F59E0B', (c, W, H, a) => {
    const ySel = lerp(88, 152, a.kb || 0);
    rr(c, 22, ySel, W - 44, 54, 12, 'rgba(245,158,11,0.22)', '#F59E0B');
    c.font = '800 30px "JetBrains Mono"';
    c.fillStyle = (a.kb || 0) < 0.5 ? '#FFF' : '#94A3B8'; c.fillText('0x03 · LOAD R1, 20', 46, 125);
    c.fillStyle = (a.kb || 0) >= 0.5 ? '#FFF' : '#94A3B8'; c.fillText('0x04 · ADD  R0, R1  ◀ PC', 46, 188);
    c.fillStyle = '#64748B'; c.fillText('0x05 · STORE result', 46, 250);
  });
  codeCard.position.set(0, 2.35, -0.4);

  const bmArrow = add(g, new THREE.ConeGeometry(0.28, 0.65, 24), mat('#F59E0B', { emissive: '#F59E0B', emissiveIntensity: 0.6 }));
  bmArrow.rotation.z = -Math.PI / 2;

  const wRegs = wtWord('L2', 'registers') - t0;
  const wBook = wtWord('L2', 'bookmark') - t0;

  return (t) => {
    const T = t - t0;
    cam.position.set(Math.sin(T * 0.4) * 1.4, 4.6, 21.5); cam.lookAt(0, 0.6, 0);
    const k0 = back(seg(T, wRegs - 0.15, 0.55));
    const k1 = back(seg(T, wRegs + 0.15, 0.55));
    b12.visible = k0 > 0.01; b12.position.set(-1.15, lerp(4.0, 0.42, k0), 0.9); b12.scale.setScalar(Math.max(0.01, k0));
    b20.visible = k1 > 0.01; b20.position.set(1.15, lerp(4.0, 0.42, k1), 0.9); b20.scale.setScalar(Math.max(0.01, k1));
    const kb = io(seg(T, wBook - 0.1, 0.65));
    codeCard.panel.redraw({ hot: T >= wBook - 0.2, kb: Math.round(kb * 40) / 40 });
    bmArrow.position.set(-2.95, lerp(2.58, 2.15, kb), -0.2);
    bmArrow.position.x += Math.sin(T * 8) * 0.08;
  };
});

// SCENE 3: Real 3D Calculator Windows + 3D Blocks Smashing into Shared CPU Registers!
defScene('collision', (g, t0) => {
  const cpu = buildCpuChip3D(g, 5.8, 3.6); cpu.position.set(0, -1.35, 0.3);
  const calc1 = buildAppWindow3D(g, 3.0, 1.75, 'Calc 1', '#22D3EE', (c, W, H, a) => {
    c.fillStyle = '#94A3B8'; c.font = '700 28px "JetBrains Mono"'; c.fillText('12 + 20 =', 26, 118);
    c.fillStyle = a.err ? '#FB7185' : '#22D3EE'; c.font = '900 58px "JetBrains Mono"';
    c.textAlign = 'right'; c.fillText(a.val || '...', W - 26, 200); c.textAlign = 'left';
  });
  calc1.position.set(-1.75, 2.35, 0.2);

  const calc2 = buildAppWindow3D(g, 3.0, 1.75, 'Calc 2', '#F59E0B', (c, W, H) => {
    c.fillStyle = '#94A3B8'; c.font = '700 28px "JetBrains Mono"'; c.fillText('100 + 35 =', 26, 118);
    c.fillStyle = '#F59E0B'; c.font = '900 58px "JetBrains Mono"';
    c.textAlign = 'right'; c.fillText('135', W - 26, 200); c.textAlign = 'left';
  });
  calc2.position.set(1.75, 2.35, 0.2);

  const b12 = buildNumberBlock3D(g, '12', '#22D3EE');
  const b20 = buildNumberBlock3D(g, '20', '#22D3EE');
  const b100 = buildNumberBlock3D(g, '100', '#FB7185');
  const b35 = buildNumberBlock3D(g, '35', '#FB7185');

  // Red error banner floating in 3D when broken math hits
  const errCard = panel(5.8, 1.05, 190, (c, W, H) => {
    rr(c, 10, 10, W - 20, H - 20, 22, 'rgba(251,113,133,0.92)', '#FFFFFF');
    c.fillStyle = '#070B14'; c.font = '900 52px "JetBrains Mono"';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('✕ 135 ≠ 32 · BROKEN MATH!', W / 2, H / 2 + 2);
  });
  errCard.redraw(1); errCard.position.set(0, -2.55, 2.3); g.add(errCard);

  const wPause = wtWord('L3', 'pauses') - t0;
  const wWrite = wtWord('L3', 'writes') - t0;
  const wResume = wtWord('L3', 'resumes') - t0;

  return (t) => {
    const T = t - t0;
    const kIn1 = out(seg(T, 0.1, 0.7));
    const kCrash = io(seg(T, wWrite - 0.1, 0.75));
    const kRes = back(seg(T, wResume - 0.05, 0.45));
    let shake = 0;
    if (T >= wWrite + 0.3 && T < wWrite + 0.85) shake = Math.sin((T - wWrite) * 50) * 0.22 * Math.exp(-(T - wWrite - 0.3) * 6);
    if (T >= wResume && T < wResume + 0.5) shake = Math.sin((T - wResume) * 50) * 0.26 * Math.exp(-(T - wResume) * 6);
    cam.position.set(shake, 3.8, 22.2); cam.lookAt(shake * 0.4, 0.35, 0);

    // App 1 blocks drop onto CPU, then get blasted off left/back when App 2 smashes in!
    b12.position.set(lerp(-1.75, -1.15, kIn1) - kCrash * 3.8, lerp(2.0, -0.52, kIn1) - kCrash * 1.6, 0.3 - kCrash * 1.5);
    b12.rotation.set(kCrash * 2.4, kCrash * 1.8, kCrash * 3.1);
    b20.position.set(lerp(-1.35, 1.15, kIn1) - kCrash * 3.2, lerp(2.0, -0.52, kIn1) - kCrash * 1.8, 0.3 - kCrash * 1.8);
    b20.rotation.set(-kCrash * 2.2, kCrash * 2.1, -kCrash * 2.7);

    // App 2 blocks slam into R0 & R1 from Calc 2
    b100.visible = kCrash > 0.02; b35.visible = kCrash > 0.02;
    b100.position.set(lerp(1.75, -1.15, kCrash), lerp(2.1, -0.52, kCrash), 0.3);
    b35.position.set(lerp(2.15, 1.15, kCrash), lerp(2.1, -0.52, kCrash), 0.3);

    const err = T >= wResume - 0.05;
    calc1.panel.redraw({ hot: !err && T < wPause, err, badge: err ? 'BROKEN!' : T < wPause ? 'RUNNING' : 'PAUSED', val: err ? '135 ✕' : T < wPause ? '...' : 'PAUSED' });
    calc2.panel.redraw({ hot: T >= wWrite - 0.1 && !err, badge: T >= wWrite - 0.1 && !err ? 'OVERWRITING' : 'WAIT' });
    errCard.visible = err; errCard.scale.setScalar(Math.max(0.01, kRes));
  };
});

// SCENE 4: Real 3D CPU Chip <-> Real 3D Green DDR RAM Stick (task_struct) with 3D Gliding Capsules!
defScene('switch', (g, t0) => {
  const cpu = buildCpuChip3D(g, 5.2, 2.8); cpu.position.set(0, 1.9, 0);
  const ram = buildRamStick3D(g); ram.position.set(0, -1.75, 0.4);

  const cpuVal = panel(4.8, 1.1, 180, (c, W, H, a) => {
    c.fillStyle = a.col; c.font = '900 44px "JetBrains Mono"'; c.textAlign = 'center';
    c.fillText(a.txt, W / 2, H * 0.56);
  });
  cpuVal.position.set(0, 2.55, 0.35); g.add(cpuVal);

  // Two glowing task_struct docks on the RAM stick
  const dock1 = panel(2.6, 1.15, 180, (c, W, H, saved) => {
    rr(c, 8, 8, W - 16, H - 16, 18, '#070B14', saved ? '#A3E635' : '#22D3EE');
    c.fillStyle = '#22D3EE'; c.font = '800 28px "JetBrains Mono"'; c.fillText('task_struct 1', 26, 52);
    c.fillStyle = saved ? '#A3E635' : '#FFF'; c.font = '800 26px "JetBrains Mono"';
    c.fillText(saved ? '12 · 20 · SAVED ✓' : '12 · 20 · 0x04', 26, 110);
  });
  dock1.position.set(-1.55, -0.78, 1.25); g.add(dock1);

  const dock2 = panel(2.6, 1.15, 180, (c, W, H, running) => {
    rr(c, 8, 8, W - 16, H - 16, 18, '#070B14', running ? '#F59E0B' : '#94A3B8');
    c.fillStyle = '#F59E0B'; c.font = '800 28px "JetBrains Mono"'; c.fillText('task_struct 2', 26, 52);
    c.fillStyle = '#FFF'; c.font = '800 26px "JetBrains Mono"';
    c.fillText(running ? 'LOADED ON CPU ●' : '100 · 35 · READY', 26, 110);
  });
  dock2.position.set(1.55, -0.78, 1.25); g.add(dock2);

  // Glowing 3D state capsules that physically fly between CPU and RAM!
  const cap1 = buildNumberBlock3D(g, '12|20', '#22D3EE', 1.85, 0.56, 0.85);
  const cap2 = buildNumberBlock3D(g, '100|35', '#F59E0B', 1.85, 0.56, 0.85);

  const wSave = wtWord('L4', 'saves') - t0;
  const wLoad = wtWord('L4', 'loads') - t0;

  return (t) => {
    const T = t - t0;
    cam.position.set(Math.sin(T * 0.45) * 1.2, 3.2, 22.0); cam.lookAt(0, 0.35, 0);
    const kSave = io(seg(T, wSave - 0.15, 1.35));
    const kLoad = io(seg(T, wLoad - 0.15, 1.2));

    // Capsule 1 arcs from CPU down into RAM dock 1
    cap1.visible = kSave > 0.01 && kSave < 0.99;
    cap1.position.set(lerp(-0.4, -1.55, kSave), lerp(2.1, -1.1, kSave) + Math.sin(kSave * Math.PI) * 0.5, lerp(0.2, 0.9, kSave) + Math.sin(kSave * Math.PI) * 1.2);
    cap1.rotation.y = Math.sin(kSave * Math.PI) * 0.4;

    // Capsule 2 arcs from RAM dock 2 UP onto CPU
    cap2.visible = kLoad > 0.01 && kLoad < 0.99;
    cap2.position.set(lerp(1.55, 0.4, kLoad), lerp(-1.1, 2.1, kLoad) + Math.sin(kLoad * Math.PI) * 0.5, lerp(0.9, 0.2, kLoad) + Math.sin(kLoad * Math.PI) * 1.2);
    cap2.rotation.y = -Math.sin(kLoad * Math.PI) * 0.4;

    const loaded = kLoad > 0.82;
    cpuVal.redraw({ col: loaded ? '#F59E0B' : '#22D3EE', txt: loaded ? 'R0=100 · R1=35 · 0x02' : 'R0=12 · R1=20 · 0x04' });
    dock1.redraw(kSave > 0.8);
    dock2.redraw(loaded);
  };
});

// SCENE 5: 3D Ready Queue Ring — Real 3D App Windows orbiting smoothly into the 3D CPU Socket!
defScene('queues', (g, t0) => {
  const cpu = buildCpuChip3D(g, 3.6, 2.4); cpu.position.set(0, 1.75, 0);
  // Glowing 3D orbital ring track
  const track = add(g, new THREE.TorusGeometry(2.55, 0.045, 14, 72), mat('#A78BFA', { emissive: '#A78BFA', emissiveIntensity: 0.7, transparent: true, opacity: 0.55 }), 0, -0.35, 0);
  track.rotation.x = 0.25;

  const apps = [
    buildAppWindow3D(g, 2.6, 1.5, 'Code Editor', '#22D3EE', (c) => { c.fillStyle = '#22D3EE'; c.font = '800 30px "JetBrains Mono"'; c.fillText('PID 101', 26, 118); c.fillStyle = '#A3E635'; c.fillText('task_struct ✓', 26, 174); }),
    buildAppWindow3D(g, 2.6, 1.5, 'Music Player', '#F59E0B', (c) => { c.fillStyle = '#F59E0B'; c.font = '800 30px "JetBrains Mono"'; c.fillText('PID 204', 26, 118); c.fillStyle = '#A3E635'; c.fillText('task_struct ✓', 26, 174); }),
    buildAppWindow3D(g, 2.6, 1.5, 'Browser', '#A78BFA', (c) => { c.fillStyle = '#C4B5FD'; c.font = '800 30px "JetBrains Mono"'; c.fillText('PID 309', 26, 118); c.fillStyle = '#A3E635'; c.fillText('task_struct ✓', 26, 174); }),
  ];

  return (t) => {
    const T = t - t0;
    cam.position.set(0, 2.6, 22.5); cam.lookAt(0, 0.25, 0);
    const angle0 = T * 1.15;
    apps.forEach((w, i) => {
      const a = angle0 + (i * Math.PI * 2) / 3;
      const x = Math.sin(a) * 2.55;
      const y = -0.35 + Math.cos(a) * 2.35;
      const z = Math.cos(a) * 1.25;
      w.position.set(x, y, z);
      const hot = y > 1.3;
      w.scale.setScalar(hot ? 1.08 : 0.88);
      w.glow.material.opacity = hot ? 0.55 : 0.1;
      w.panel.redraw({ hot, badge: hot ? 'ON CPU' : 'QUEUE' });
    });
  };
});

// SCENE 6: Clean 3D Summary Slabs + CTA
defScene('end', (g, t0) => {
  const bad = buildAppWindow3D(g, 3.0, 2.2, 'NAIVE SWAP', '#FB7185', (c) => {
    c.fillStyle = '#FB7185'; c.font = '900 40px "Inter Display"'; c.fillText('Broken Math', 24, 128);
    c.fillStyle = '#E2E8F0'; c.font = '600 26px "Inter"'; c.fillText('✕ Overwrites R0/R1', 24, 188);
    c.fillText('✕ Leaks app data', 24, 232);
  });
  const good = buildAppWindow3D(g, 3.0, 2.2, 'CONTEXT SWITCH', '#A78BFA', (c) => {
    c.fillStyle = '#C4B5FD'; c.font = '900 40px "Inter Display"'; c.fillText('task_struct', 24, 128);
    c.fillStyle = '#E2E8F0'; c.font = '600 26px "Inter"'; c.fillText('✓ Saves registers', 24, 188);
    c.fillText('✓ Restores cleanly', 24, 232);
  });
  const cta = panel(5.5, 1.15, 190, (c, W, H) => {
    rr(c, 12, 12, W - 24, H - 24, 28, '#A78BFA');
    c.fillStyle = '#070B14'; c.font = '900 44px "Inter Display"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Comment "CSWITCH" · @thelinux.dev', W / 2, H / 2 + 2);
  });
  cta.redraw(1); cta.position.set(0, -1.25, 1.0); g.add(cta);
  const wCom = wtWord('L6', 'Comment') - t0;

  return (t) => {
    const T = t - t0;
    cam.position.set(0, 1.6, 21.8); cam.lookAt(0, 0.2, 0);
    const k1 = out(seg(T, 0.05, 0.45)), k2 = out(seg(T, 0.35, 0.45)), kc = back(seg(T, wCom - 0.1, 0.45));
    bad.position.set(-1.7, 0.75 + Math.sin(T * 2.2) * 0.06, 0.2); bad.rotation.y = 0.14; bad.scale.setScalar(Math.max(0.01, k1));
    good.position.set(1.7, 0.75 + Math.sin(T * 2.2 + 1) * 0.06, 0.2); good.rotation.y = -0.14; good.scale.setScalar(Math.max(0.01, k2));
    bad.panel.redraw({ hot: true }); good.panel.redraw({ hot: true });
    cta.scale.setScalar(Math.max(0.01, 0.92 + 0.08 * kc));
  };
});

// ---------- Chunked Karaoke Captions ----------
const PHRASES = [];
TL.lines.forEach((ln, li) => {
  const nextLn = TL.lines[li + 1];
  const lineEndMax = nextLn ? Math.min(ln.end + 0.32, nextLn.start - 0.05) : Math.min(ln.end + 0.40, TL.duration - 0.04);
  const toks = ln.tokens;
  let cur = [], curChars = 0; const chunks = [];
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i]; cur.push(tk); curChars += tk.text.length + 1;
    const endsPunct = /[.?!:;]$/.test(tk.text), commaSplit = /,$/.test(tk.text) && cur.length >= 4;
    const fullChunk = cur.length >= 7 || curChars >= 42, remaining = toks.length - 1 - i;
    if (i === toks.length - 1 || endsPunct || commaSplit || (fullChunk && remaining >= 2)) { chunks.push(cur); cur = []; curChars = 0; }
  }
  if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => {
    const st = ci === 0 ? Math.max(0, ln.start - 0.06) : ch[0].start - 0.03;
    const en = ci < chunks.length - 1 ? chunks[ci + 1][0].start - 0.03 : lineEndMax;
    PHRASES.push({ id: `${ln.id}_${ci}`, start: st, end: Math.max(st + 0.15, en), tokens: ch });
  });
});

let capId = null, capAct = -2, capSpans = [], lastSceneId = null;
const capWrap = $('#capWrap'), capEl = $('#captions');

function updateCaptions(t) {
  let cur = null;
  for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].start && t < PHRASES[i].end) { cur = PHRASES[i]; break; }
  if (!cur) { capWrap.style.opacity = 0; return; }
  capWrap.style.opacity = 1;
  if (cur.id !== capId) {
    capId = cur.id; capAct = -2; capEl.innerHTML = ''; capSpans = [];
    cur.tokens.forEach(tok => {
      const sp = document.createElement('span');
      sp.className = 'tok' + (tok.mono ? ' mono' : '');
      sp.textContent = tok.text;
      capEl.appendChild(sp); capSpans.push(sp);
    });
  }
  let act = 0;
  for (let i = 0; i < cur.tokens.length; i++) if (t >= cur.tokens[i].start - 0.02) act = i;
  if (act !== capAct) {
    capSpans.forEach((sp, i) => { sp.classList.toggle('active', i === act); sp.classList.toggle('past', i < act); });
    capAct = act;
  }
}

window.renderAt = (t) => {
  t = clamp(t, 0, TL.duration);
  let active = SCENES[0];
  for (const s of SCENES) if (t >= s.start && t < s.end) { active = s; break; }
  if (active.id !== lastSceneId) {
    lastSceneId = active.id;
    const [k, h, sub] = TITLES[active.id];
    $('#kicker').textContent = k; $('#headline').innerHTML = h; $('#sub').textContent = sub;
  }
  SCENES.forEach(s => { s.g.visible = (s === active); if (s === active) s.tick(t); });
  renderer.render(scene, cam);
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  updateCaptions(t);
};

window.renderAt(0);
window.ready = true;
