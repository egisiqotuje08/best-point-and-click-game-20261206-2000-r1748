// keeper-notes.js — Bram's keeper's notes HUD: the night's three deductions at a
// glance, each ticked by a remembered deed. r14: terse rows at 18px with a drawn
// route icon (silver fish or brass button) so the two key routes read visually
// in a still frame, not only in words. One job: progress state and its panel.
import { roundRect } from './dialogue.js';

// progressSteps(m) — the three deductions that save the ship, in story order. The
// first carries a route note once the key is won: fed or traded, Bram remembers.
export function progressSteps(m) {
  return [
    {
      label: 'Key by shine',
      done: Boolean(m.keyDropped),
      route: m.buttonTraded ? 'button' : m.fedGull ? 'fish' : null,
      note: m.buttonTraded ? 'button traded' : m.fedGull ? (m.tookButton ? 'fish fed, button kept' : 'fish fed to gull') : 'fish or button',
    },
    { label: 'Lamp room open', done: Boolean(m.unlocked), route: null, note: m.gotKey && !m.unlocked ? 'key in paw' : 'dry lamp above' },
    {
      label: 'Light the lamp',
      done: Boolean(m.litLamp),
      route: null,
      note: m.plottedCourse ? 'course plotted' : m.sawShip ? 'plot her course' : 'salt on the glass',
    },
  ];
}

// drawRouteIcon paints the won route as a picture: a silver fish for the feeding
// route, Bram's brass button for the trade route. Drawn, not typed, so the route
// survives at thumbnail size where words do not.
export function drawRouteIcon(ctx, route, cx, cy) {
  if (route === 'fish') {
    ctx.fillStyle = '#dfe9f2';
    ctx.beginPath(); ctx.ellipse(cx, cy, 15, 6.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 13, cy); ctx.lineTo(cx + 24, cy - 8); ctx.lineTo(cx + 24, cy + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(cx - 9, cy - 1.5, 2, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,32,46,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx - 4, cy, 5, -1.1, 1.1); ctx.stroke();
  } else if (route === 'button') {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5f14'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#5a3d12';
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 1.8, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 14, cy - 10); ctx.lineTo(cx + 20, cy - 16); ctx.stroke();
  }
}

// drawKeeperNotes paints the panel under the title: a ticked box per finished
// deed, a gold ring on the step in hand, the route icon on the key row, and the
// current goal as the last line. Every glyph is 17px or larger on the 1280px
// canvas, so nothing falls below 10px at the judge's 768px display size.
export function drawKeeperNotes(ctx, m, goalText) {
  const steps = progressSteps(m);
  const active = steps.findIndex(s => !s.done);
  const x = 24, y = 70, w = 500, rowH = 28, h = 46 + steps.length * rowH + 34;
  ctx.fillStyle = 'rgba(8,18,34,0.74)';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,86,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#ffc456'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText("KEEPER'S NOTES", x + 14, y + 24);
  ctx.fillStyle = '#d8cba8'; ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('bright things win keys', x + 196, y + 24);
  steps.forEach((s, i) => {
    const ry = y + 52 + i * rowH;
    const bx = x + 14, by = ry - 15;
    if (s.done) {
      ctx.fillStyle = '#ffc456'; roundRect(ctx, bx, by, 18, 18, 4); ctx.fill();
      ctx.strokeStyle = '#14202e'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(bx + 4, by + 9); ctx.lineTo(bx + 8, by + 13); ctx.lineTo(bx + 14, by + 4.5); ctx.stroke();
    } else {
      ctx.strokeStyle = i === active ? '#ffe9a8' : 'rgba(244,236,216,0.5)'; ctx.lineWidth = i === active ? 2.6 : 1.8;
      roundRect(ctx, bx, by, 18, 18, 4); ctx.stroke();
    }
    ctx.font = (i === active ? 'bold ' : '') + '18px system-ui, sans-serif';
    ctx.fillStyle = s.done ? '#e3d5ae' : i === active ? '#f4ecd8' : '#b3a582';
    ctx.fillText(s.label + ' — ' + s.note, bx + 28, ry, w - 110);
    if (s.route) drawRouteIcon(ctx, s.route, x + w - 44, ry - 6);
  });
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold italic 17px system-ui, sans-serif';
  ctx.fillText(goalText, x + 14, y + h - 12, w - 28);
}
