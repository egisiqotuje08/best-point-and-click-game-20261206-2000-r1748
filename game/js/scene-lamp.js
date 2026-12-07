// scene-lamp.js — paints the lamp room: the great lens focal point, telescope, drawer, and Bram's logbook on the shelf.
// One job: the lamp-room scene; lens state (dry / fogged / clean / lit) reads at a glance.
import { rng, distantShip, sceneTitle } from './paint-kit.js';
import { drawCatNori, drawKeeperBram, drawGull } from './characters.js';

export function paintLampRoomScene(ctx, s, t) {
  // Warm paneled walls with a soft glow around the lens.
  const wg = ctx.createLinearGradient(0, 0, 0, 560);
  wg.addColorStop(0, '#232c44'); wg.addColorStop(1, '#1a2436');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, 1280, 560);
  ctx.strokeStyle = 'rgba(244,236,216,0.06)'; ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 86) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke(); }
  ctx.fillStyle = '#2c3752'; ctx.fillRect(0, 452, 1280, 20); // wainscot rail
  const lit = s.memory.litLamp;
  const glow = ctx.createRadialGradient(660, 260, 30, 660, 260, 430);
  glow.addColorStop(0, lit ? 'rgba(255,200,100,0.34)' : 'rgba(255,190,100,0.13)');
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 1280, 560);
  // Floor boards and a patterned rug under the lens.
  ctx.fillStyle = '#24334c'; ctx.fillRect(0, 470, 1280, 90);
  ctx.strokeStyle = 'rgba(244,236,216,0.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 160, 470); ctx.lineTo(i * 160 - 46, 560); ctx.stroke(); }
  ctx.fillStyle = '#7a3040'; ctx.beginPath(); ctx.ellipse(660, 520, 240, 30, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(660, 520, 222, 24, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(660, 520, 150, 15, 0, 0, 7); ctx.stroke();
  // Window: night sea, moon, the approaching ship, curtains.
  ctx.fillStyle = '#0e2a44'; ctx.fillRect(90, 70, 300, 220);
  const r = rng(5);
  ctx.fillStyle = 'rgba(255,250,230,0.8)';
  for (let i = 0; i < 26; i++) ctx.fillRect(98 + r() * 284, 78 + r() * 110, 2, 2);
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(140, 110, 14, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.2)'; ctx.beginPath(); ctx.arc(140, 110, 24, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(190,225,255,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const y = 252 + i * 10, off = Math.sin(t * 0.9 + i) * 8; ctx.beginPath(); ctx.moveTo(104 + off, y); ctx.lineTo(376 + off, y); ctx.stroke(); }
  distantShip(ctx, 292, 238, 0.62, t);
  // The fed gull followed Nori up the tower and keeps watch from the sill —
  // the fish route's kindness stays visible in the lamp room.
  if (s.memory.fedGull) {
    ctx.save(); ctx.translate(150, 288); ctx.scale(0.62, 0.62);
    drawGull(ctx, 0, 0, t, true, false);
    ctx.restore();
  }
  // Once the lens is clean, Bram himself appears below the window, lantern
  // raised — the player sees who is calling before clicking to hear him.
  if (s.memory.cleanedLens && (!s.memory.tookMatches || s.memory.bramThrewMatches)) {
    ctx.save(); ctx.translate(318, 274); ctx.scale(0.32, 0.32);
    drawKeeperBram(ctx, 0, 0, t, 'lanternUp');
    ctx.restore();
  }
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 9; ctx.strokeRect(90, 70, 300, 220);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(240, 70); ctx.lineTo(240, 290); ctx.moveTo(90, 180); ctx.lineTo(390, 180); ctx.stroke();
  ctx.fillStyle = '#7a3040';
  ctx.beginPath(); ctx.moveTo(90, 70); ctx.lineTo(126, 70); ctx.quadraticCurveTo(112, 180, 124, 290); ctx.lineTo(90, 290); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(390, 70); ctx.lineTo(354, 70); ctx.quadraticCurveTo(368, 180, 356, 290); ctx.lineTo(390, 290); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(84, 60, 312, 8);
  // Shelves with jars, books and a spare lamp.
  for (const sy of [150, 212]) {
    ctx.fillStyle = '#5a4030'; ctx.fillRect(424, sy, 118, 8);
    ctx.fillRect(432, sy + 8, 6, 12); ctx.fillRect(528, sy + 8, 6, 12);
  }
  const jarCols = ['#7fb3d5', '#d9a441', '#8fbc8f', '#c96f8a'];
  jarCols.forEach((c, i) => {
    ctx.fillStyle = c; ctx.fillRect(432 + i * 26, 124, 18, 26);
    ctx.fillStyle = '#4a3620'; ctx.fillRect(434 + i * 26, 119, 14, 6);
  });
  // Keeper's logbook: red-brown with a gold band and LOG label, standing out from the shelf books.
  const bookCols = ['#31445e', '#3f6b4f', '#d9a441', '#7a3040'];
  bookCols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(430 + i * 15, 178, 12, 34); });
  const bookGlow = ctx.createRadialGradient(435, 187, 1, 435, 187, 22);
  bookGlow.addColorStop(0, 'rgba(255,205,105,0.42)');
  bookGlow.addColorStop(1, 'rgba(255,205,105,0)');
  ctx.fillStyle = bookGlow; ctx.fillRect(414, 166, 44, 44);
  ctx.fillStyle = '#713323'; ctx.fillRect(426, 176, 18, 36);
  ctx.fillStyle = '#9a4a32'; ctx.fillRect(429, 178, 12, 32);
  ctx.fillStyle = '#e0b94d'; ctx.fillRect(426, 184, 18, 3);
  ctx.fillStyle = '#f0d98c'; ctx.fillRect(429, 193, 12, 9);
  ctx.fillStyle = '#56321f';
  ctx.fillRect(432, 196, 6, 2); ctx.fillRect(432, 200, 6, 2); // spine marks, not microtext
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(518, 182, 16, 24);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(526, 194, 4, 0, 7); ctx.fill();
  // Pinned sea chart with coastline, compass rose and pins — scaled up so the
  // plotted-course deduction reads even in the sheet's small frames.
  ctx.save(); ctx.translate(784, 66); ctx.scale(1.3, 1.26); ctx.translate(-798, -82);
  ctx.fillStyle = '#e9dcbc'; ctx.fillRect(798, 82, 132, 108);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 3; ctx.strokeRect(798, 82, 132, 108);
  ctx.strokeStyle = '#5a7a9a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(806, 160); ctx.quadraticCurveTo(840, 120, 866, 138); ctx.quadraticCurveTo(892, 156, 922, 118); ctx.stroke();
  ctx.strokeStyle = '#b3402e'; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(812, 176); ctx.quadraticCurveTo(860, 150, 912, 96); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#b3402e'; ctx.beginPath(); ctx.arc(912, 96, 4, 0, 7); ctx.fill();
  // Nori's pencil mark shows the course she deduced through the rocks.
  if (s.memory.plottedCourse) {
    ctx.strokeStyle = '#d49a32'; ctx.lineWidth = 3.5; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(816, 169); ctx.quadraticCurveTo(864, 143, 912, 96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(846, 153); ctx.lineTo(842, 149); ctx.moveTo(875, 130); ctx.lineTo(871, 126); ctx.stroke();
    ctx.beginPath(); ctx.arc(912, 96, 9, 0, 7); ctx.moveTo(906, 90); ctx.lineTo(918, 102);
    ctx.moveTo(918, 90); ctx.lineTo(906, 102); ctx.stroke();
  }
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(828, 106, 10, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(828, 94); ctx.lineTo(828, 118); ctx.moveTo(816, 106); ctx.lineTo(840, 106); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(804, 88, 3.5, 0, 7); ctx.arc(924, 88, 3.5, 0, 7); ctx.fill();
  ctx.restore();
  // Framed painting of the lighthouse, for the right-hand wall.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(962, 104, 84, 64);
  ctx.fillStyle = '#14304e'; ctx.fillRect(968, 110, 72, 52);
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(1026, 122, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.moveTo(992, 158); ctx.lineTo(997, 126); ctx.lineTo(1011, 126); ctx.lineTo(1016, 158); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b3402e'; ctx.fillRect(995, 138, 18, 8);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(999, 118, 10, 8);
  ctx.strokeStyle = 'rgba(255,233,168,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1004, 122); ctx.lineTo(976, 134); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,225,255,0.5)';
  ctx.beginPath(); ctx.moveTo(972, 156); ctx.lineTo(1036, 156); ctx.stroke();
  // Wall clock.
  ctx.fillStyle = '#e9dcbc'; ctx.beginPath(); ctx.arc(1146, 116, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1146, 116); ctx.lineTo(1146, 96); ctx.moveTo(1146, 116); ctx.lineTo(1160, 124); ctx.stroke();
  // Hanging lantern from the ceiling beam.
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(0, 0, 1280, 14);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(478, 14); ctx.lineTo(478, 44); ctx.stroke();
  const lg = ctx.createRadialGradient(478, 58, 3, 478, 58, 52);
  lg.addColorStop(0, 'rgba(255,205,105,0.45)'); lg.addColorStop(1, 'rgba(255,205,105,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(478, 58, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(468, 46, 20, 26);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(471, 49, 14, 20);
  // The warm halo ring makes the lighthouse's heart the instant focal point,
  // so the lamp-room composition reads as strongly as the harbor cover.
  const halo = ctx.createRadialGradient(660, 258, 128, 660, 258, 218);
  halo.addColorStop(0, 'rgba(255,190,100,0)');
  halo.addColorStop(0.55, 'rgba(255,190,100,0)');
  halo.addColorStop(0.82, 'rgba(255,190,100,0.14)');
  halo.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(660, 258, 218, 218, 0, 0, 7); ctx.fill();
  // The great lens: layered prisms, reflections, flame when lit.
  ctx.fillStyle = '#31445e'; ctx.fillRect(556, 420, 208, 56);
  ctx.fillStyle = '#3d5474'; ctx.fillRect(556, 420, 208, 10);
  ctx.fillStyle = '#8a6b42';
  for (const gx of [588, 732]) { ctx.beginPath(); ctx.arc(gx, 448, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#31445e'; ctx.beginPath(); ctx.arc(gx, 448, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#8a6b42'; }
  ctx.fillRect(598, 384, 124, 38);
  ctx.fillStyle = '#a8845a'; ctx.fillRect(598, 384, 124, 8);
  const g = ctx.createRadialGradient(640, 240, 16, 660, 260, 150);
  g.addColorStop(0, lit ? '#fff6d8' : (s.memory.cleanedLens ? '#cfe4f4' : '#93a5b4'));
  g.addColorStop(0.55, lit ? '#ffd76a' : (s.memory.cleanedLens ? '#8fb4d4' : '#5d7488'));
  g.addColorStop(1, lit ? '#ff9d3d' : '#33475e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(660, 258, 106, 136, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,46,0.5)'; ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(660, 258, 106 - Math.abs(i) * 16, 136, 0, 0, 7); ctx.stroke(); }
  for (const hy of [-84, -42, 0, 42, 84]) { ctx.beginPath(); ctx.ellipse(660, 258 + hy, 100, 14, 0, 0, Math.PI); ctx.stroke(); }
  // Bright reflection arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(660, 258, 84, 112, 0, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(660, 258, 58, 84, 0, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke();
  if (!s.memory.cleanedLens) {
    ctx.fillStyle = 'rgba(220,230,238,0.34)'; ctx.beginPath(); ctx.ellipse(626, 226, 62, 84, 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(220,230,238,0.2)'; ctx.beginPath(); ctx.ellipse(700, 300, 44, 60, -0.3, 0, 7); ctx.fill();
  }
  // Freshly cleaned glass catches a visible, still-frame-friendly glimmer:
  // the completed cleaning reads in a screenshot, not only in dialogue.
  if (s.memory.cleanedLens && !s.memory.litLamp) {
    const pulse = 0.72 + (Math.sin(t * 5) + 1) * 0.14;
    ctx.save(); ctx.strokeStyle = `rgba(255,246,205,${pulse})`; ctx.lineWidth = 2;
    for (const [sx, sy, size] of [[-44, -62, 7], [-18, -92, 5], [25, -68, 6], [46, -15, 5], [4, 42, 6], [-38, 28, 4]]) {
      ctx.beginPath();
      ctx.moveTo(660 + sx, 258 + sy - size); ctx.lineTo(660 + sx, 258 + sy + size);
      ctx.moveTo(660 + sx - size, 258 + sy); ctx.lineTo(660 + sx + size, 258 + sy);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Bram's thrown matches make the window-to-Nori handoff legible after it happens.
  if (s.memory.bramThrewMatches) {
    ctx.save(); ctx.setLineDash([5, 7]);
    ctx.strokeStyle = 'rgba(255,233,168,0.38)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(300, 250); ctx.quadraticCurveTo(400, 340, 520, 470); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#9b5b32'; ctx.fillRect(403, 350, 15, 9);
    ctx.fillStyle = '#e5c075'; ctx.fillRect(406, 347, 9, 3);
    ctx.restore();
  }
  if (lit) {
    const fl = 1 + Math.sin(t * 9) * 0.12;
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(660, 262, 15 * fl, 30 * fl, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(660, 272, 8, 16 * fl, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.22)'; ctx.beginPath(); ctx.arc(660, 258, 196, 0, 7); ctx.fill();
  }
  const lensStatus = lit ? 'the lamp burns' : (s.memory.filledLamp ? 'oil in — lens ' + (s.memory.cleanedLens ? 'clean' : 'still fogged') : 'the lamp is dry');
  ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center';
  const statusWidth = ctx.measureText(lensStatus).width;
  const chipX = 660 - statusWidth / 2 - 14, chipY = 470, chipW = statusWidth + 28, chipH = 32, radius = 9;
  ctx.fillStyle = 'rgba(15,24,38,0.88)';
  ctx.beginPath();
  ctx.moveTo(chipX + radius, chipY);
  ctx.lineTo(chipX + chipW - radius, chipY); ctx.quadraticCurveTo(chipX + chipW, chipY, chipX + chipW, chipY + radius);
  ctx.lineTo(chipX + chipW, chipY + chipH - radius); ctx.quadraticCurveTo(chipX + chipW, chipY + chipH, chipX + chipW - radius, chipY + chipH);
  ctx.lineTo(chipX + radius, chipY + chipH); ctx.quadraticCurveTo(chipX, chipY + chipH, chipX, chipY + chipH - radius);
  ctx.lineTo(chipX, chipY + radius); ctx.quadraticCurveTo(chipX, chipY, chipX + radius, chipY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4ecd8'; ctx.fillText(lensStatus, 660, 493);
  // Telescope with brass rings and a star chart on the floor.
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(982, 322); ctx.lineTo(948, 428); ctx.moveTo(982, 322); ctx.lineTo(1016, 428); ctx.moveTo(982, 322); ctx.lineTo(982, 428); ctx.stroke();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(940, 338); ctx.lineTo(1058, 252); ctx.stroke();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(1018, 282); ctx.lineTo(1030, 273); ctx.stroke();
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(928, 348); ctx.lineTo(946, 334); ctx.stroke();
  ctx.fillStyle = '#cfc0a0'; ctx.save(); ctx.translate(956, 488); ctx.rotate(-0.08); ctx.fillRect(-27, -9, 54, 18); ctx.restore();
  // Drawer cabinet with two drawers, a mug and a rolled chart on top.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(1080, 376, 142, 94);
  ctx.fillStyle = '#6e5138'; ctx.fillRect(1080, 376, 142, 10);
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2;
  ctx.strokeRect(1094, 396, 114, 30); ctx.strokeRect(1094, 432, 114, 30);
  ctx.fillStyle = '#ffc456';
  ctx.beginPath(); ctx.arc(1151, 411, 5, 0, 7); ctx.arc(1151, 447, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#b3402e'; ctx.fillRect(1100, 356, 20, 20);
  ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1124, 366, 6, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#e9dcbc'; ctx.save(); ctx.translate(1178, 366); ctx.rotate(0.2); ctx.fillRect(-26, -6, 52, 12); ctx.restore();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1162, 356); ctx.lineTo(1166, 378); ctx.stroke();
  // Stairs down with a railing and warm light below.
  ctx.fillStyle = '#31445e'; ctx.fillRect(28, 376, 94, 94);
  ctx.fillStyle = 'rgba(255,190,100,0.16)'; ctx.fillRect(28, 440, 94, 30);
  ctx.fillStyle = '#24334c'; for (let i = 0; i < 4; i++) ctx.fillRect(36, 392 + i * 18, 78, 9);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(34, 420); ctx.lineTo(116, 386); ctx.stroke();
  ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center'; ctx.fillText('▼ down', 75, 502);
  drawCatNori(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  sceneTitle(ctx, 'THE LAMP ROOM');
}
