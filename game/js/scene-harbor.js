// scene-harbor.js — paints the harbor at dusk: cottage, dock, gull post, bucket, lighthouse focal point.
// One job: the harbor scene and its dock props (shared with the ending scene).
import { sky, sea, distantShip, lighthouse, shadow, sceneTitle, rng } from './paint-kit.js';
import { drawCatNori, drawKeeperBram, drawGull, drawPayoffBurst } from './characters.js';
import { bramPosition } from './npc-memory.js';

export function lanternPost(ctx, x, y, t) {
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(x - 4, y - 86, 8, 86);
  ctx.fillRect(x - 16, y - 92, 32, 6);
  const flick = 0.85 + Math.sin(t * 7 + x) * 0.08;
  const g = ctx.createRadialGradient(x, y - 74, 3, x, y - 74, 58);
  g.addColorStop(0, `rgba(255,205,105,${0.5 * flick})`); g.addColorStop(1, 'rgba(255,205,105,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 74, 58, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,105,0.14)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 52, 9, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 9, y - 86, 18, 24);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 7, y - 84, 14, 20);
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(x, y - 74, 3.5, 6, 0, 0, 7); ctx.fill();
}

export function crate(ctx, x, y, w, h) {
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(x, y, w, 6);
  ctx.strokeStyle = '#4a3620'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
}

export function barrel(ctx, x, y) {
  ctx.fillStyle = '#6e5138'; ctx.beginPath(); ctx.ellipse(x, y - 22, 20, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7d5f40'; ctx.beginPath(); ctx.ellipse(x, y - 45, 17, 6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3d2c1c'; ctx.lineWidth = 3;
  for (const dy of [-36, -22, -9]) { ctx.beginPath(); ctx.ellipse(x, y + dy, 20, 5, 0, 0, Math.PI); ctx.stroke(); }
}

export function cottage(ctx, t) {
  // The keeper's cottage: warm windows against the dusk, chimney smoke.
  const x = 36, y = 336;
  ctx.fillStyle = 'rgba(255,205,105,0.10)'; ctx.beginPath(); ctx.ellipse(x + 90, y + 150, 130, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e6d9bd'; ctx.fillRect(x, y + 40, 190, 108);
  ctx.fillStyle = '#d8c8a6'; ctx.fillRect(x, y + 40, 190, 12);
  ctx.strokeStyle = 'rgba(120,95,60,0.35)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x, y + 40 + i * 18); ctx.lineTo(x + 190, y + 40 + i * 18); ctx.stroke(); }
  // Roof with shingles and a smoking chimney.
  ctx.fillStyle = '#8e3b2c';
  ctx.beginPath(); ctx.moveTo(x - 14, y + 44); ctx.lineTo(x + 95, y - 14); ctx.lineTo(x + 204, y + 44); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,25,18,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 12 + i * 8, y + 34 - i * 12); ctx.lineTo(x + 178 - i * 8, y + 34 - i * 12); ctx.stroke(); }
  ctx.fillStyle = '#9a8a74'; ctx.fillRect(x + 140, y - 26, 22, 34);
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.14 + i * 0.25) % 1;
    ctx.fillStyle = `rgba(230,235,240,${0.4 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(x + 151 + p * 26, y - 34 - p * 44, 6 + p * 12, 0, 7); ctx.fill();
  }
  // Glowing window with curtains, door with a hanging lantern.
  ctx.fillStyle = '#ffc456'; ctx.fillRect(x + 24, y + 66, 46, 40);
  ctx.fillStyle = 'rgba(255,196,86,0.25)'; ctx.beginPath(); ctx.arc(x + 47, y + 86, 40, 0, 7); ctx.fill();
  ctx.fillStyle = '#b3402e'; ctx.fillRect(x + 24, y + 66, 10, 40); ctx.fillRect(x + 60, y + 66, 10, 40);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3; ctx.strokeRect(x + 24, y + 66, 46, 40);
  ctx.beginPath(); ctx.moveTo(x + 47, y + 66); ctx.lineTo(x + 47, y + 106); ctx.stroke();
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x + 120, y + 62, 40, 86);
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2; ctx.strokeRect(x + 120, y + 62, 40, 86);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(x + 152, y + 106, 3.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x + 128, y + 70, 24, 16);
  ctx.strokeStyle = '#4a3220'; ctx.strokeRect(x + 128, y + 70, 24, 16);
  // Flower box under the window.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(x + 20, y + 108, 54, 10);
  for (const [fx, fc] of [[28, '#e06a8a'], [44, '#ffc456'], [60, '#e06a8a']]) { ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(x + fx, y + 106, 4, 0, 7); ctx.fill(); }
}

export function dock(ctx, t) {
  // Full-width boardwalk: planks, grain, nails, posts into the water.
  ctx.fillStyle = '#4a3626'; ctx.fillRect(0, 478, 1280, 82);
  const r = rng(31);
  for (let x = 0; x < 1280; x += 64) {
    ctx.fillStyle = (x / 64) % 2 ? '#5a4030' : '#634731';
    ctx.fillRect(x + 2, 480, 60, 78);
    ctx.strokeStyle = 'rgba(30,20,12,0.5)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) { const gy = 490 + r() * 60; ctx.beginPath(); ctx.moveTo(x + 8, gy); ctx.lineTo(x + 56, gy + (r() - 0.5) * 6); ctx.stroke(); }
    ctx.fillStyle = '#2e2013';
    ctx.beginPath(); ctx.arc(x + 10, 488, 2.4, 0, 7); ctx.arc(x + 54, 488, 2.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(0, 478, 1280, 7);
  ctx.fillStyle = 'rgba(255,205,105,0.10)'; ctx.fillRect(0, 478, 1280, 4);
  for (const px of [70, 330, 590, 850, 1110]) {
    ctx.fillStyle = '#3d2c1c'; ctx.fillRect(px, 500, 14, 60);
    ctx.strokeStyle = 'rgba(190,225,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px + 7, 548, 20, 4, 0, 0, Math.PI); ctx.stroke();
  }
}

// benchWithLogbook — Bram's bench beside him: the open logbook (clue source from the
// first minute) on the seat, and the drawer that holds his lucky button.
export function benchWithLogbook(ctx, s, t) {
  ctx.fillStyle = 'rgba(10,16,24,0.28)';
  ctx.beginPath(); ctx.ellipse(787, 495, 63, 8, 0, 0, 7); ctx.fill();
  // Backrest posts and plank.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(736, 426, 7, 39); ctx.fillRect(831, 426, 7, 39);
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(734, 433, 106, 10);
  ctx.strokeStyle = '#4a3620'; ctx.lineWidth = 2; ctx.strokeRect(734, 433, 106, 10);
  // Seat plank, legs, lower support.
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(730, 458, 114, 8);
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(732, 458, 110, 2);
  ctx.strokeStyle = '#4a3620'; ctx.strokeRect(730, 458, 114, 8);
  ctx.fillStyle = '#5a4030'; ctx.fillRect(736, 466, 8, 28); ctx.fillRect(830, 466, 8, 28);
  ctx.fillRect(746, 482, 84, 5);
  // Drawer beneath the right half, brass knob at its center; glints once the logbook names it.
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(778, 466, 60, 28);
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(780, 468, 56, 4);
  ctx.strokeStyle = '#4a3620'; ctx.strokeRect(778, 466, 60, 28);
  ctx.fillStyle = '#b8873f'; ctx.beginPath(); ctx.arc(808, 480, 3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e0b85c'; ctx.lineWidth = 1; ctx.stroke();
  if (s.memory.knowsButton && !s.memory.tookButton && !s.memory.buttonTraded) {
    const pulse = 0.55 + (Math.sin(t * 4) + 1) * 0.2;
    ctx.fillStyle = `rgba(255,220,125,${pulse})`;
    ctx.beginPath();
    ctx.moveTo(808, 472); ctx.lineTo(810, 478); ctx.lineTo(816, 480);
    ctx.lineTo(810, 482); ctx.lineTo(808, 488); ctx.lineTo(806, 482);
    ctx.lineTo(800, 480); ctx.lineTo(806, 478); ctx.closePath(); ctx.fill();
  }
  // Open logbook on the left of the seat: red-brown cover, cream pages, written lines.
  ctx.save(); ctx.translate(759, 450); ctx.rotate(-0.08);
  ctx.fillStyle = '#8e3b2c';
  ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(0, -12); ctx.lineTo(0, 9); ctx.lineTo(-22, 11); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(22, -10); ctx.lineTo(22, 11); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0e4c8';
  ctx.beginPath(); ctx.moveTo(-19, -7); ctx.lineTo(-2, -9); ctx.lineTo(-2, 6); ctx.lineTo(-19, 8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(19, -7); ctx.lineTo(19, 8); ctx.lineTo(2, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9a8060'; ctx.lineWidth = 0.8;
  for (const y of [-4, 0, 4]) {
    ctx.beginPath(); ctx.moveTo(-16, y - 1); ctx.lineTo(-5, y - 2); ctx.moveTo(5, y - 2); ctx.lineTo(16, y - 1); ctx.stroke();
  }
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 7); ctx.stroke();
  ctx.restore();
}

// paintHarborScene — the opening scene: every puzzle prop visible, the dark lighthouse the focal point.
export function paintHarborScene(ctx, s, t) {
  sky(ctx, '#10233f', '#2a4a6b', '#c96f3b', t, false);
  sea(ctx, t, false);
  distantShip(ctx, 555, 396, 1.18, t);
  // Rock spires on her course: the stakes the lamp answers, visible in every harbor frame.
  ctx.fillStyle = '#0d2036';
  for (const [rx, rh] of [[688, 30], [716, 42], [748, 26]]) {
    ctx.beginPath(); ctx.moveTo(rx - 13, 408); ctx.lineTo(rx, 408 - rh); ctx.lineTo(rx + 13, 408); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(rx - 10, 406); ctx.quadraticCurveTo(rx, 400, rx + 10, 406); ctx.stroke();
  }
  cottage(ctx, t);
  dock(ctx, t);
  // The moon-ring quietly points Nori toward the story's darkened beacon,
  // so the focal point reads instantly even in the smallest screenshot.
  const halo = ctx.createRadialGradient(1035, 120, 70, 1035, 120, 90);
  halo.addColorStop(0, 'rgba(255,205,112,0)');
  halo.addColorStop(0.78, 'rgba(255,205,112,0.12)');
  halo.addColorStop(1, 'rgba(255,205,112,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(1035, 120, 90, 0, Math.PI * 2); ctx.fill();
  lighthouse(ctx, false, t);
  // Props: crates, barrels, rope coils, draped fishing net, lantern posts.
  crate(ctx, 258, 440, 56, 44); crate(ctx, 268, 402, 46, 40);
  ctx.fillStyle = '#cfd8dc'; // fish tails poking from the top crate
  for (const fx of [282, 296]) { ctx.beginPath(); ctx.moveTo(fx, 402); ctx.lineTo(fx + 5, 388); ctx.lineTo(fx + 11, 402); ctx.closePath(); ctx.fill(); }
  barrel(ctx, 356, 486); barrel(ctx, 1120, 488);
  shadow(ctx, 552, 518, 22);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const rr of [16, 11, 6]) { ctx.beginPath(); ctx.ellipse(552, 512, rr, rr * 0.45, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = '#a98f63'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(552, 512, 13.5, 6, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(770, 522, 13, 6, 0, 0, 7); ctx.stroke();
  // Fishing net sagging between two posts, with cork floats along the top rope.
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(742, 424, 8, 66); ctx.fillRect(846, 424, 8, 66);
  ctx.strokeStyle = 'rgba(215,230,240,0.8)'; ctx.lineWidth = 1.8;
  for (let i = 0; i <= 6; i++) {
    const x = 746 + i * 17.5, sag = Math.sin((i / 6) * Math.PI) * 16;
    ctx.beginPath(); ctx.moveTo(x, 428); ctx.lineTo(x, 472 + sag * 0.4); ctx.stroke();
  }
  for (let j = 0; j <= 3; j++) {
    ctx.beginPath(); ctx.moveTo(746, 432 + j * 13);
    ctx.quadraticCurveTo(798, 448 + j * 13, 850, 432 + j * 13); ctx.stroke();
  }
  ctx.fillStyle = '#e0a458';
  for (let i = 0; i <= 6; i++) { const x = 746 + i * 17.5, sag = Math.sin((i / 6) * Math.PI) * 16; ctx.beginPath(); ctx.arc(x, 430 + sag * 0.55, 3.4, 0, 7); ctx.fill(); }
  lanternPost(ctx, 330, 490, t);
  lanternPost(ctx, 866, 492, t);
  benchWithLogbook(ctx, s, t);
  // Fish bucket on the dock — silver sparkles hint at the deduction until Nori looks inside.
  ctx.fillStyle = '#5f7484'; ctx.beginPath(); ctx.moveTo(148, 492); ctx.lineTo(156, 460); ctx.lineTo(200, 460); ctx.lineTo(208, 492); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#42586a'; ctx.fillRect(152, 453, 52, 10);
  ctx.strokeStyle = '#8fa5b5'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(178, 456, 22, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(174, 448, 19, 7.5, -0.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(189, 445); ctx.lineTo(205, 431); ctx.lineTo(206, 450); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aebfc9'; ctx.beginPath(); ctx.ellipse(166, 452, 12, 5, 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(163, 446, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7d94a6'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(178, 443); ctx.quadraticCurveTo(182, 448, 178, 453); ctx.stroke();
  if (!s.memory.sawFish) {
    const pulse = 0.55 + (Math.sin(t * 5) + 1) * 0.2;
    for (const [x, y, size, phase] of [[174, 447, 5, 0], [193, 441, 4, 1.7]]) {
      const glint = pulse * (0.82 + Math.sin(t * 4 + phase) * 0.18);
      ctx.fillStyle = `rgba(245,252,255,${glint})`;
      ctx.beginPath();
      ctx.moveTo(x, y - size); ctx.lineTo(x + size * 0.28, y - size * 0.28);
      ctx.lineTo(x + size, y); ctx.lineTo(x + size * 0.28, y + size * 0.28);
      ctx.lineTo(x, y + size); ctx.lineTo(x - size * 0.28, y + size * 0.28);
      ctx.lineTo(x - size, y); ctx.lineTo(x - size * 0.28, y - size * 0.28);
      ctx.closePath(); ctx.fill();
    }
  }
  if (!s.memory.tookOil) {
    ctx.fillStyle = '#c0392b'; ctx.fillRect(890, 450, 34, 30);
    ctx.beginPath(); ctx.moveTo(890, 450); ctx.lineTo(908, 434); ctx.lineTo(916, 434); ctx.lineTo(924, 450); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e2f20'; ctx.fillRect(890, 472, 34, 8);
    // Drawn oil drop on the can: a shape, not microtext.
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(907, 456); ctx.quadraticCurveTo(913, 464, 912, 468); ctx.quadraticCurveTo(911, 472, 907, 472); ctx.quadraticCurveTo(903, 472, 902, 468); ctx.quadraticCurveTo(901, 464, 907, 456); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(894, 454, 5, 22);
  }
  // Gull post with crossbar and a hanging rope.
  ctx.fillStyle = '#4a3626'; ctx.fillRect(466, 402, 14, 88);
  ctx.fillRect(448, 410, 50, 7);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(492, 414); ctx.quadraticCurveTo(498, 436, 490, 452); ctx.stroke();
  shadow(ctx, 474, 490, 26);
  drawGull(ctx, 474, 402, t, s.memory.fedGull || s.memory.buttonTraded, s.memory.buttonTraded);
  if (s.memory.keyDropped && !s.memory.gotKey) {
    // The gull's gift gets a distinct feather-or-button memory flare per route.
    drawPayoffBurst(ctx, 474, 380, t, s.memory.buttonTraded ? 'button' : 'feather');
    // Warm pool under the cat/key/gull group: one lit stage for the story's turn.
    const pool = ctx.createRadialGradient(505, 500, 8, 505, 500, 150);
    pool.addColorStop(0, 'rgba(255,205,105,0.20)'); pool.addColorStop(1, 'rgba(255,205,105,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(505, 500, 150, 30, 0, 0, 7); ctx.fill();
    const gl = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.fillStyle = `rgba(255,196,86,${0.16 * gl})`;
    ctx.beginPath(); ctx.arc(518, 493, 30, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(498, 492, 19, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(517, 492); ctx.lineTo(558, 492);
    ctx.moveTo(544, 492); ctx.lineTo(544, 510); ctx.moveTo(558, 492); ctx.lineTo(558, 506); ctx.stroke();
    ctx.strokeStyle = `rgba(255,246,220,${gl})`; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(498, 462); ctx.lineTo(498, 482); ctx.moveTo(488, 472); ctx.lineTo(508, 472);
    ctx.moveTo(540, 478); ctx.lineTo(540, 490); ctx.moveTo(534, 484); ctx.lineTo(546, 484); ctx.stroke();
  }
  // Bram stands by his bench until the key is won, then climbs the worn stone
  // steps to the lighthouse door — his move is visible in every later frame.
  const bp = bramPosition(s.memory);
  if (bp.atStairs) {
    ctx.fillStyle = '#72777a'; ctx.strokeStyle = '#424b52'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const sx = 925 + i * 12, sy = 504 + i * 8;
      ctx.fillRect(sx, sy, 92 - i * 12, 7);
      ctx.strokeRect(sx, sy, 92 - i * 12, 7);
    }
  }
  drawKeeperBram(ctx, bp.x, bp.y, t, bp.pose);
  if (s.memory.keyDropped) {
    // Memory receipt: Bram's remembered route rides beside him, so the NPC's
    // memory reads even before the dialogue line does.
    const tag = s.memory.buttonTraded ? 'Bram remembers: traded the button' : 'Bram remembers: fed the gull';
    ctx.font = 'bold 19px system-ui, sans-serif';
    const tw = ctx.measureText(tag).width + 30;
    const tx = bp.x - tw - 34, ty = bp.y - 206;
    ctx.fillStyle = 'rgba(8,18,34,0.85)';
    ctx.beginPath(); ctx.roundRect(tx, ty, tw, 36, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,196,86,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
    ctx.fillText(tag, tx + tw / 2, ty + 25);
  }
  drawCatNori(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  // Foreground silhouettes for depth.
  ctx.fillStyle = 'rgba(6,14,26,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(0, 528); ctx.lineTo(70, 540); ctx.lineTo(120, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 560); ctx.lineTo(1280, 524); ctx.lineTo(1206, 538); ctx.lineTo(1158, 560); ctx.closePath(); ctx.fill();
  sceneTitle(ctx, 'THE LAST LIGHTHOUSE CAT');
}
