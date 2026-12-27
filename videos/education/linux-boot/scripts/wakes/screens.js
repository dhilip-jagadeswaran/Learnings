// 2D UI drawings: the Linux login screen (frame 0 + finale) and the per-station panels.
// All pure functions of their arguments. No real usernames, hostnames or serials.
const rr = (g, x, y, w, h, r, fill, stroke, lw = 3) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); }
};
const text = (g, s, x, y, font, color, align = 'left') => {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
};
const mono = (px, w = 500) => `${w} ${px}px "JetBrains Mono"`;
const sans = (px, w = 700) => `${w} ${px}px Inter`;

export function loginScreen(g, dots = 8) {
  const bg = g.createLinearGradient(0, 0, 500, 1920);
  bg.addColorStop(0, '#170624'); bg.addColorStop(0.55, '#4a124a'); bg.addColorStop(1, '#a3305c');
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
  // wallpaper rings, big enough to survive the block mosaic
  g.strokeStyle = 'rgba(255,170,120,.16)'; g.lineWidth = 46;
  for (const r of [520, 700, 880]) { g.beginPath(); g.arc(540, 850, r, 0, 7); g.stroke(); }
  g.fillStyle = '#0c0414'; g.fillRect(0, 0, 1080, 92);
  text(g, 'Sun 27 Dec   09:41', 540, 48, sans(34), '#f4ecff', 'center');
  for (let i = 0; i < 3; i++) rr(g, 900 + i * 48, 34, 28, 28, 14, '#f4ecff');
  // avatar, name and password box: as large as the safe stage allows
  g.beginPath(); g.arc(540, 800, 240, 0, 7); g.fillStyle = '#ffc65c'; g.fill();
  g.save(); g.beginPath(); g.arc(540, 800, 240, 0, 7); g.clip();
  g.fillStyle = '#3a0f3f';
  g.beginPath(); g.arc(540, 732, 90, 0, 7); g.fill();
  g.beginPath(); g.ellipse(540, 1028, 188, 176, 0, 0, 7); g.fill();
  g.restore();
  text(g, 'User', 540, 1110, sans(88, 800), '#ffffff', 'center');
  rr(g, 140, 1180, 800, 136, 68, '#f6eefc', '#ff8a4c', 11);
  for (let i = 0; i < dots; i++) { g.beginPath(); g.arc(232 + i * 66, 1248, 20, 0, 7); g.fillStyle = '#2a0c36'; g.fill(); }
  rr(g, 816, 1196, 104, 104, 52, '#ff5f6d');
  text(g, '→', 868, 1248, sans(64, 800), '#fff', 'center');
  text(g, 'Linux', 540, 1700, sans(72, 800), '#ffe3d0', 'center');
}

const frame = (g, title, right, bg, bar) => {
  g.fillStyle = bg; g.fillRect(0, 0, 880, 390);
  g.fillStyle = bar; g.fillRect(0, 0, 880, 64);
  text(g, title, 26, 33, mono(34, 700), '#fff');
  text(g, right, 854, 33, mono(30), 'rgba(255,255,255,.75)', 'right');
};

export const panels = {
  firmware(g, p) {
    frame(g, 'UEFI Boot Menu', 'firmware setup', '#08153a', '#1f3fae');
    text(g, 'Choose what to start:', 30, 102, mono(32), '#aebcff');
    const sel = p > 0.3;
    ['Linux  (boot partition)', 'USB drive', 'Network boot'].forEach((s, i) => {
      const y = 134 + i * 74;
      if (sel && i === 0) rr(g, 24, y, 832, 64, 8, '#ffd166');
      else rr(g, 24, y, 832, 64, 8, 'rgba(255,255,255,.06)');
      text(g, `${i + 1}  ${s}`, 46, y + 34, mono(34, 700), sel && i === 0 ? '#08153a' : '#e8ecff');
    });
    if (p > 0.6) text(g, '→ starting the Linux boot loader …', 30, 368, mono(31, 700), '#ffd166');
  },
  grub(g, p) {
    g.fillStyle = '#05020a'; g.fillRect(0, 0, 880, 390);
    text(g, 'GNU GRUB', 440, 36, mono(34, 700), '#fff', 'center');
    rr(g, 24, 68, 832, 242, 4, null, '#e8e8e8', 3);
    ['Linux', 'Advanced options for Linux', 'UEFI Firmware Settings'].forEach((s, i) => {
      const y = 86 + i * 70;
      if (i === 0) { g.fillStyle = '#e8e8e8'; g.fillRect(34, y, 812, 60); }
      text(g, (i === 0 ? '*' : ' ') + s, 52, y + 32, mono(36, 700), i === 0 ? '#05020a' : '#c9c9c9');
    });
    const left = Math.max(1, 3 - Math.floor(p * 3.2));
    text(g, p < 0.85 ? `Booting automatically in ${left}s` : 'Loading Linux …', 440, 351, mono(33, 700), p < 0.85 ? '#b9b9b9' : '#8dff9a', 'center');
  },
  partition(g, p) {
    frame(g, 'Small boot partition', 'on your SSD', '#1d1204', '#8a5a0a');
    text(g, 'The boot loader file lives here:', 30, 124, sans(36, 500), '#ffe6b0');
    rr(g, 24, 170, 832, 112, 16, p > 0.25 ? '#ffd166' : 'rgba(255,255,255,.08)');
    text(g, 'grubx64.efi', 56, 228, mono(60, 700), p > 0.25 ? '#1d1204' : '#fff');
    text(g, 'GRUB', 826, 228, sans(40, 800), p > 0.25 ? '#1d1204' : '#fff', 'right');
    if (p > 0.55) text(g, 'UEFI can start this. Linux comes next.', 440, 338, sans(34, 700), '#fff', 'center');
  },
  kernel(g, p) {
    frame(g, 'Linux is waking', 'kernel log', '#0a0614', '#4b2aa8');
    const lines = ['Found the memory', 'Woke all CPU cores', 'Loaded basic drivers', 'Starting the mini system'];
    const n = Math.min(lines.length, Math.floor(p * 5.5) + 1);
    for (let i = 0; i < n; i++) {
      const y = 118 + i * 74;
      text(g, '›', 30, y, mono(44, 700), '#8d7bc4');
      text(g, lines[i], 80, y, mono(42, 700), i === 3 ? '#2ef2b4' : '#f1ecff');
    }
  },
  services(g, p) {
    g.fillStyle = '#060a02'; g.fillRect(0, 0, 880, 390);
    const lines = ['Network', 'Logs', 'Sound', 'Bluetooth', 'Login screen'];
    // several finish in the same instant: that is the point (parallel)
    const n = p < 0.12 ? 0 : p < 0.4 ? 3 : p < 0.65 ? 4 : 5;
    lines.forEach((s, i) => {
      const y = 52 + i * 72;
      const ok = i < n;
      text(g, ok ? '[  OK  ]' : '[ .... ]', 28, y, mono(40, 700), ok ? '#c6ff3d' : '#ff8a4c');
      text(g, s + (ok ? ' started' : ' starting'), 270, y, mono(40), '#eef7de');
    });
  },
  password(g, p) {
    frame(g, 'Login screen', 'GDM', '#260a34', '#7a2a66');
    text(g, 'User', 440, 130, sans(50, 800), '#fff', 'center');
    rr(g, 180, 172, 520, 86, 43, '#f6eefc', '#ff8a4c', 6);
    const n = Math.min(8, Math.floor(p * 13));
    text(g, '•'.repeat(n), 214, 218, mono(52, 700), '#2a0c36');
    if (p > 0.7) rr(g, 230, 290, 420, 72, 36, '#2ef2b4'), text(g, '✓ password correct', 440, 328, sans(36, 800), '#04140f', 'center');
    else text(g, 'checking…', 440, 328, sans(38, 500), '#d9c6ea', 'center');
  },
  desktop(g, p) {
    const bg = g.createLinearGradient(0, 0, 880, 390);
    bg.addColorStop(0, '#3a0f4f'); bg.addColorStop(1, '#d2506a');
    g.fillStyle = bg; g.fillRect(0, 0, 880, 390);
    g.fillStyle = '#0c0414'; g.fillRect(0, 0, 880, 46);
    text(g, 'Your desktop', 20, 24, sans(30), '#fff');
    text(g, '09:41', 860, 24, sans(30), '#fff', 'right');
    const win = (x, y, w, h, title, k) => {
      if (p < k) return;
      rr(g, x, y, w, h, 14, '#160a20'); rr(g, x, y, w, 40, 12, '#382447');
      text(g, title, x + w / 2, y + 21, sans(30), '#fff', 'center');
    };
    win(40, 70, 430, 220, 'Files', 0.1);
    if (p >= 0.1) for (let i = 0; i < 6; i++) rr(g, 70 + (i % 3) * 130, 132 + Math.floor(i / 3) * 76, 84, 58, 8, i % 2 ? '#ffc65c' : '#ff8a4c');
    win(390, 130, 450, 190, 'Terminal', 0.3);
    if (p >= 0.3) text(g, '$ echo "I am in"', 416, 206, mono(31, 700), '#c6ff3d'), text(g, 'I am in', 416, 262, mono(40, 700), '#fff');
    ['#ff8a4c', '#4cc9ff', '#ffc65c', '#2ef2b4', '#ff4fb8'].forEach((c, i) => rr(g, 268 + i * 70, 328, 54, 50, 12, c));
  },
};
