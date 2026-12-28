// The recap flow chart, drawn on a 2D canvas: Power button, then six boxes joined by arrows.
// Used by the video (boxes draw in on the recap words) and by the 1080x1350 still.
import { PAL, clamp, ramp, rrect, text, HEAVY, DEMI, MONO } from './kit.js';

export const NODES = [
  { name: 'Power button', job: '', color: PAL.warm, say: /power|press/i },
  { name: 'UEFI', job: 'finds the bootloader', color: PAL.uefi, say: /uefi/i },
  { name: 'GRUB', job: 'loads Linux', color: PAL.grub, say: /grub/i },
  { name: 'Kernel', job: 'takes control', color: PAL.kernel, say: /kernel/i },
  { name: 'initramfs', job: 'helps reach the disk', color: PAL.initramfs, say: /initramfs/i },
  { name: 'systemd', job: 'starts services', color: PAL.systemd, say: /system ?d/i },
  { name: 'Login → desktop', job: 'you get your desktop', color: PAL.login, say: /log ?in|desktop/i },
];

// when each node draws: on its spoken word, else evenly spaced, leaving time to hold the full chart
export function nodeTimes(captions, from, to) {
  const words = captions.flatMap((c) => c.words).filter(([, a]) => a >= from - 0.05 && a < to);
  const step = Math.max(0.3, (to - from - 2.6) / (NODES.length - 1));
  let prev = from + 0.3 - step;
  return NODES.map((n) => {
    const hit = words.find(([w, a]) => n.say.test(w) && a > prev + 0.15);
    prev = hit ? hit[1] : prev + step;
    return prev;
  });
}

function arrow(g, x, y0, y1, k, color, baton) {
  if (k <= 0) return;
  const y = y0 + (y1 - y0) * k;
  g.strokeStyle = g.fillStyle = color; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y0 + 4); g.lineTo(x, Math.max(y0 + 4, y - 14)); g.stroke();
  g.beginPath(); g.moveTo(x - 16, y - 18); g.lineTo(x + 16, y - 18); g.lineTo(x, y - 1); g.closePath(); g.fill();
  if (baton) { // the baton rides the arrow down
    g.save(); g.shadowColor = PAL.warm; g.shadowBlur = 18; g.fillStyle = '#ffe6c4';
    g.beginPath(); g.arc(x, y - 10, 13, 0, 7); g.fill(); g.restore();
  }
}

// t: seconds (Infinity = complete chart); top: y of the headline block; pitch: box spacing
export function drawChart(g, W, t, times, { top, pitch = 132, type = 1, askAt = Infinity, wide = false }) {
  const bw = 860, bh = pitch - 40, bx = wide ? 1370 : W / 2; // wide: headline left, boxes right
  let cx = wide ? 450 : W / 2;
  // headline like the covers: heavy caps, key words on a solid bar; then a spaced mono kicker with a dot
  g.letterSpacing = '-2px';
  const ask = Number.isFinite(t) ? ramp(t, askAt - 0.1, askAt + 0.3) : 0;
  for (const [l1, l2, color, a] of [['Linux boot', 'in 6 steps', PAL.warm, clamp(1 - 2 * ask)], ['Comment “BOOT”', 'for full notes', PAL.login, clamp(2 * ask - 1)]]) {
    if (!a) continue;
    g.globalAlpha = a;
    text(g, l1, cx, top + 66, HEAVY(76), PAL.text, 'center');
    const bar = g.measureText(l2).width + 44;
    rrect(g, cx - bar / 2, top + 82, bar, 84, 12, color);
    text(g, l2, cx, top + 146, HEAVY(76), PAL.ink, 'center');
  }
  g.globalAlpha = 1;
  g.letterSpacing = '2px';
  text(g, 'Typical Linux PC', cx + 14, top + 202, MONO(30), PAL.soft, 'center');
  g.fillStyle = PAL.warm; g.beginPath(); g.arc(cx - g.measureText('Typical Linux PC').width / 2 - 4, top + 192, 8, 0, 7); g.fill();
  g.letterSpacing = '0px';
  cx = bx;
  if (wide) top = -154;
  const boxTop = (i) => top + 330 + (i - 1) * pitch;
  NODES.forEach((n, i) => {
    const at = times[i];
    const k = Number.isFinite(t) ? ramp(t, at - 0.1, at + 0.25) : 1;
    if (i > 0) {
      const travel = Number.isFinite(t) ? ramp(t, at - 0.5, at - 0.05) : 1;
      arrow(g, cx, i === 1 ? top + 290 : boxTop(i - 1) + bh, boxTop(i), travel, n.color, travel > 0 && travel < 1);
    }
    g.save(); g.globalAlpha *= 0.22 + 0.78 * clamp(k); // all boxes wait dimmed, each lights on its word
    if (i === 0) { // the start: a power button
      rrect(g, cx - 220, top + 216, 440, 74, 37, PAL.warm);
      g.strokeStyle = PAL.ink; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.arc(cx - 172, top + 255, 17, -1.0, Math.PI + 1.0); g.stroke();
      g.beginPath(); g.moveTo(cx - 172, top + 229); g.lineTo(cx - 172, top + 252); g.stroke();
      text(g, n.name, cx + 24, top + 267, MONO(40), PAL.ink, 'center');
    } else {
      const y = boxTop(i), x = cx - bw / 2;
      rrect(g, x, y, bw, bh, 22, '#141418', n.color, 5);
      rrect(g, x, y, 18, bh, 9, n.color);
      const wide = n.job && n.name.length > 9; // the last box stacks nothing, it just uses smaller type
      text(g, n.name, x + 42, y + bh / 2 + 15, MONO((wide ? 36 : 44) * type), n.color);
      text(g, n.job, x + bw - 30, y + bh / 2 + 13, DEMI((wide ? 34 : 38) * type), PAL.text, 'right');
    }
    g.restore();
  });
}
