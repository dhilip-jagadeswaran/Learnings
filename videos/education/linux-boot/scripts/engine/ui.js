// Real-looking screens, painted on canvas, plain words, phone-sized type, muted colours.
import { PAL, rrect, text, clamp, ramp, tune, HEAVY, DEMI } from './kit.js';

const MONO = '"Cascadia Mono"';
const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };

// s = {t: seconds since the panel appeared}
// text-mode boot menu as PC firmware draws it; three simplified entries, so it is labelled "example"
export function firmwareMenu(g, w, h, s) {
  fill(g, w, h, '#000000');
  const grey = '#c9ccd3';
  text(g, 'example', w - 26, 46, `700 34px ${MONO}`, PAL.uefi, 'right');
  text(g, 'Please select boot device:', w / 2, 118, `700 50px ${MONO}`, grey, 'center');
  g.strokeStyle = grey;
  g.lineWidth = 4;
  g.strokeRect(60, 158, w - 120, 326);
  g.strokeRect(72, 170, w - 144, 302);
  const on = s.t > 1.0;
  ['Linux', 'USB drive', 'Network'].forEach((r, i) => {
    if (s.t < 0.35 + i * 0.15) return;
    const y = 250 + i * 88, hit = on && i === 0;
    if (hit) rrect(g, 90, y - 56, w - 180, 78, 0, grey);
    text(g, r, 112, y, `${hit ? 700 : 500} 52px ${MONO}`, hit ? '#000000' : grey);
  });
  text(g, '↑ ↓ to move    ENTER to select', w / 2, 546, `500 42px ${MONO}`, grey, 'center');
  text(g, 'many PCs open this with F12', w / 2, h - 30, `700 40px ${MONO}`, PAL.uefi, 'center');
}

const clock = (g, w) => text(g, 'Sun 27 Dec  09:41', w / 2, 54, DEMI(46), PAL.text, 'center');

function greeter(g, w, h, dots, status, ok) {
  const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7);
  gr.addColorStop(0, tune('#63206c')); gr.addColorStop(1, tune('#1f1148'));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  clock(g, w);
  const cy = 196;
  g.beginPath(); g.arc(w / 2, cy, 112, 0, 7); g.fillStyle = tune('#ee5f24'); g.fill(); g.lineWidth = 8; g.strokeStyle = PAL.text; g.stroke();
  g.fillStyle = PAL.text; g.beginPath(); g.arc(w / 2, cy - 26, 40, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, cy + 70, 70, 48, 0, Math.PI, 0); g.fill();
  text(g, 'User', w / 2, 398, DEMI(76), PAL.text, 'center');
  rrect(g, w / 2 - 360, 432, 720, 120, 60, PAL.text, PAL.login, 9);
  if (dots) text(g, '●'.repeat(dots) + '▏', w / 2 - 300, 508, DEMI(46), PAL.ink);
  else text(g, 'Password', w / 2 - 300, 508, DEMI(50), '#5f6175');
  text(g, status || 'Linux', w / 2, h - 28, DEMI(status ? 52 : 48), ok ? '#a9d8b8' : PAL.soft, 'center');
}

function desktop(g, w, h, k) {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, tune('#35124f')); gr.addColorStop(0.55, tune('#8c2a6c')); gr.addColorStop(1, tune('#d8582c'));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c1f29'; g.fillRect(0, 0, w, 76);
  clock(g, w);
  const a = ramp(k, 0, 1);
  g.save(); g.translate(w / 2, 290); g.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); g.globalAlpha = a;
  rrect(g, -390, -170, 780, 340, 22, '#262a37');
  rrect(g, -390, -170, 780, 80, [22, 22, 0, 0], '#3a4052');
  text(g, 'Files', 0, -116, DEMI(52), PAL.text, 'center');
  ['Documents', 'Photos', 'Music'].forEach((n, i) => {
    const x = -250 + i * 250;
    rrect(g, x - 72, -40, 144, 106, 14, tune('#f7952c')); rrect(g, x - 72, -54, 62, 24, 8, tune('#f7952c'));
    text(g, n, x, 124, DEMI(46), PAL.text, 'center');
  });
  g.restore();
  rrect(g, w / 2 - 300, h - 130, 600, 108, 30, 'rgba(24,27,36,.85)');
  [PAL.uefi, PAL.ok, PAL.kernel, PAL.initramfs, PAL.systemd].forEach((c, i) => rrect(g, w / 2 - 270 + i * 116, h - 114, 76, 76, 18, c));
}

// s = {t: seconds into step 6, B: beat -> seconds, cold: the hook's finished screen, off: power-off amount}
export function loginScreen(g, w, h, s) {
  const { B, t } = s;
  if (s.cold) greeter(g, w, h, 10, '', false);
  else {
    const right = B.check + 0.5;
    const status = t >= right ? '✓ password matches' : t >= B.check - 0.3 ? 'Linux is checking …' : '';
    greeter(g, w, h, Math.floor(clamp((t - B.password + 0.4) / (B.check - B.password)) * 10), status, t >= right);
    // the screen wakes on "login screen"
    g.globalAlpha = 1 - ramp(t, B['login screen'] - 0.4, B['login screen'] + 0.3); fill(g, w, h, '#232837'); g.globalAlpha = 1;
    const open = ramp(t, B.desktop - 0.1, B.desktop + 0.5);
    if (open > 0) { g.globalAlpha = open; desktop(g, w, h, (t - B.desktop) / 0.9); g.globalAlpha = 1; }
  }
  if (s.off) { g.globalAlpha = s.off; fill(g, w, h, '#1a1f29'); g.globalAlpha = 1; } // power off
}
