// game/js/paint-kit.js — shared canvas paint helpers: deterministic rng, sky, sea, lighthouse, shadows.
// One job: the reusable scenery primitives every scene painter composes.
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

export function cloud(ctx, x, y, w, tone, rim) {
  ctx.fillStyle = tone;
  for (const [dx, dy, r] of [[0, 0, 0.32], [0.3, -0.14, 0.42], [0.62, -0.06, 0.36], [0.9, 0.04, 0.26]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w * 0.3, r * w, r * w * 0.34, 0, 0, 7); ctx.fill();
  }
  if (rim) { // warm dusk rim along the cloud belly
    ctx.strokeStyle = rim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x + w * 0.45, y + w * 0.06, w * 0.42, w * 0.12, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
}

export function gullSilhouette(ctx, x, y, s, flap) {
  ctx.strokeStyle = 'rgba(10,22,38,0.85)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  const f = Math.sin(flap) * 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y - f); ctx.quadraticCurveTo(x - 5 * s, y + 3 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y + 3 * s, x + 14 * s, y - f); ctx.stroke();
}

// drawCatConstellation — the harbor's signature: eleven bright stars joined by
// hairlines into a sitting cat, tail curled, watching the lamp. The game's own
// mark in the sky, present in harbor and ending frames alike.
export function drawCatConstellation(ctx, t) {
  const pts = [
    [748, 58], [766, 50], [786, 58], [794, 78], [802, 106], [838, 126],
    [852, 110], [818, 130], [742, 130], [738, 96], [746, 80],
  ];
  const tw = 0.75 + 0.25 * Math.sin(t * 1.3);
  ctx.strokeStyle = `rgba(255,220,150,${0.34 * tw})`; ctx.lineWidth = 1.3;
  ctx.beginPath();
  pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.closePath(); ctx.stroke();
  // Ear triangles and the curled tail line.
  ctx.beginPath();
  ctx.moveTo(748, 58); ctx.lineTo(752, 44); ctx.lineTo(762, 54);
  ctx.moveTo(786, 58); ctx.lineTo(784, 44); ctx.lineTo(774, 54);
  ctx.moveTo(802, 106); ctx.quadraticCurveTo(830, 118, 852, 110);
  ctx.stroke();
  ctx.fillStyle = `rgba(255,246,220,${0.9 * tw})`;
  for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = `rgba(255,246,220,${0.95 * tw})`;
  for (const [x, y] of [[752, 44], [784, 44]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
}

export function sky(ctx, top, mid, bot, t, night) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, top); g.addColorStop(0.5, mid); g.addColorStop(0.82, bot); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 560);
  // Horizon glow band so the sea line never reads empty.
  const hg = ctx.createLinearGradient(0, 330, 0, 410);
  hg.addColorStop(0, 'rgba(255,157,61,0)'); hg.addColorStop(1, night ? 'rgba(120,160,220,0.18)' : 'rgba(255,157,61,0.30)');
  ctx.fillStyle = hg; ctx.fillRect(0, 330, 1280, 80);
  // Stars: varied sizes, a few bright with sparkle crosses.
  const r = rng(42);
  for (let i = 0; i < 150; i++) {
    const x = r() * 1280, y = r() * 300, s = r();
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + i * 1.7));
    ctx.fillStyle = `rgba(255,250,230,${(0.25 + s * 0.65) * tw})`;
    ctx.fillRect(x, y, s > 0.85 ? 3 : 2, s > 0.85 ? 3 : 2);
    if (s > 0.93) { ctx.fillRect(x - 4, y + 1, 11, 1); ctx.fillRect(x + 1, y - 4, 1, 11); }
  }
  // Layered clouds fill the upper sky.
  cloud(ctx, 60, 120, 300, 'rgba(24,44,74,0.85)', night ? null : 'rgba(255,160,80,0.35)');
  cloud(ctx, 300, 60, 240, 'rgba(20,38,66,0.8)', null);
  cloud(ctx, 760, 96, 320, 'rgba(24,44,74,0.85)', night ? null : 'rgba(255,160,80,0.3)');
  cloud(ctx, 1020, 180, 260, 'rgba(28,50,80,0.8)', night ? null : 'rgba(255,150,70,0.28)');
  cloud(ctx, 430, 210, 220, 'rgba(30,54,86,0.55)', null);
  cloud(ctx, 40, 260, 200, 'rgba(30,54,86,0.5)', null);
  cloud(ctx, 500, 150, 250, 'rgba(26,48,80,0.5)', null);
  cloud(ctx, 860, 300, 230, 'rgba(30,54,86,0.45)', null);
  drawCatConstellation(ctx, t);
  // Moon with halo rings and craters — kept quieter than the lamp so the
  // lighthouse column stays the frame's one bright vertical.
  ctx.fillStyle = 'rgba(247,234,208,0.03)'; ctx.beginPath(); ctx.arc(620, 82, 44, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.06)'; ctx.beginPath(); ctx.arc(620, 82, 32, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9cba6'; ctx.beginPath(); ctx.arc(620, 82, 21, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.55)';
  for (const [dx, dy, rr] of [[-9, -6, 6], [8, 4, 4.5], [-3, 11, 3.5], [12, -11, 3]]) { ctx.beginPath(); ctx.arc(620 + dx, 82 + dy, rr, 0, 7); ctx.fill(); }
  // A small flock crossing the dusk.
  for (let i = 0; i < 6; i++) gullSilhouette(ctx, 180 + i * 46 + Math.sin(t * 0.4 + i) * 6, 150 + (i % 3) * 22 - i * 4, 0.8 + (i % 2) * 0.25, t * 2.4 + i * 1.3);
  gullSilhouette(ctx, 880, 240, 1.0, t * 2.1);
  gullSilhouette(ctx, 940, 262, 0.7, t * 2.6 + 2);
}

export function sea(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 400, 0, 560);
  g.addColorStop(0, '#1a4a6e'); g.addColorStop(0.4, '#123a5c'); g.addColorStop(1, '#0a2438');
  ctx.fillStyle = g; ctx.fillRect(0, 400, 1280, 160);
  // Distant headland on the left horizon.
  ctx.fillStyle = 'rgba(12,28,48,0.9)';
  ctx.beginPath(); ctx.moveTo(0, 400); ctx.lineTo(90, 372); ctx.lineTo(210, 388); ctx.lineTo(300, 400); ctx.closePath(); ctx.fill();
  // Moon glitter column.
  const r = rng(7);
  for (let i = 0; i < 46; i++) {
    const y = 408 + r() * 140, w = 12 + r() * 46, x = 620 + (r() - 0.5) * (60 + (y - 400) * 0.9);
    ctx.strokeStyle = `rgba(247,234,208,${0.12 + r() * 0.3})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  }
  // Wave strokes with foam caps.
  for (let i = 0; i < 12; i++) {
    const y = 416 + i * 12, off = Math.sin(t * 0.7 + i * 1.3) * 16;
    ctx.strokeStyle = 'rgba(190,225,255,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30 + off + (i % 3) * 60, y); ctx.lineTo(280 + off + (i % 3) * 60, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(700 - off, y + 5); ctx.lineTo(1010 - off, y + 5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(120 + off, y); ctx.lineTo(150 + off, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(820 - off, y + 5); ctx.lineTo(856 - off, y + 5); ctx.stroke();
  }
  // Warm lantern reflections shimmering on the water (kept in the visible band above the dock).
  for (const lx of [210, 850]) {
    for (let i = 0; i < 8; i++) {
      const y = 418 + i * 7, w = 14 + i * 5, off = Math.sin(t * 1.6 + i * 2 + lx) * 5;
      ctx.strokeStyle = `rgba(255,180,80,${0.32 - i * 0.03})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lx + off - w / 2, y); ctx.lineTo(lx + off + w / 2, y); ctx.stroke();
    }
  }
  // Channel buoys with blinking lights.
  for (const [bx, ph] of [[420, 0], [1130, 2.2]]) {
    ctx.fillStyle = '#7a2e22'; ctx.beginPath(); ctx.moveTo(bx - 12, 446); ctx.lineTo(bx + 12, 446); ctx.lineTo(bx + 6, 430); ctx.lineTo(bx - 6, 430); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22344a'; ctx.fillRect(bx - 2, 416, 4, 14);
    const on = Math.sin(t * 2 + ph) > 0.2;
    ctx.fillStyle = on ? '#ffd76a' : '#8a6b42'; ctx.beginPath(); ctx.arc(bx, 413, 4, 0, 7); ctx.fill();
    if (on) { ctx.fillStyle = 'rgba(255,215,106,0.25)'; ctx.beginPath(); ctx.arc(bx, 413, 13, 0, 7); ctx.fill(); }
  }
  if (lit) {
    const lg = ctx.createLinearGradient(0, 400, 0, 560);
    lg.addColorStop(0, 'rgba(255,220,140,0.30)'); lg.addColorStop(1, 'rgba(255,220,140,0.05)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(610, 400); ctx.lineTo(770, 400); ctx.lineTo(920, 560); ctx.lineTo(460, 560); ctx.closePath(); ctx.fill();
  }
}

// distantShip — a far silhouette with rigging and lit portholes on the horizon.
export function distantShip(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#0a1c30';
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(52, 14); ctx.lineTo(-52, 14); ctx.closePath(); ctx.fill();
  ctx.fillRect(-52, -10, 34, 10); ctx.fillRect(6, -14, 26, 14);
  ctx.fillRect(-4, -52, 4, 52); ctx.fillRect(38, -40, 3, 40);
  ctx.strokeStyle = 'rgba(10,28,48,0.9)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-2, -52); ctx.lineTo(-68, -2); ctx.moveTo(-2, -52); ctx.lineTo(68, -2);
  ctx.moveTo(39, -40); ctx.lineTo(-2, -20); ctx.moveTo(39, -40); ctx.lineTo(68, -2); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  for (const px of [-44, -32, -20, 12, 22]) ctx.fillRect(px, -7, 5, 4);
  ctx.beginPath(); ctx.arc(-2, -56, 3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.35)'; ctx.beginPath(); ctx.arc(-2, -56, 8, 0, 7); ctx.fill();
  ctx.restore();
  // reflection dashes
  ctx.strokeStyle = 'rgba(255,233,168,0.3)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const yy = y + 22 + i * 8; ctx.beginPath(); ctx.moveTo(x - 30 + Math.sin(t + i) * 5, yy); ctx.lineTo(x + 30 + Math.sin(t + i) * 5, yy); ctx.stroke(); }
}

export function beam(ctx, t) {
  // Volumetric beam: nested cones, ray streaks, drifting sparkles.
  const a = Math.PI - 0.28 + Math.sin(t * 0.5) * 0.14;
  for (const [spread, alpha] of [[0.16, 0.10], [0.11, 0.16], [0.065, 0.22]]) {
    const g = ctx.createLinearGradient(1040, 120, 1040 + Math.cos(a) * 800, 120 + Math.sin(a) * 800);
    g.addColorStop(0, `rgba(255,233,168,${alpha + 0.25})`); g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(1040, 120);
    ctx.lineTo(1040 + Math.cos(a - spread) * 860, 120 + Math.sin(a - spread) * 860);
    ctx.lineTo(1040 + Math.cos(a + spread) * 860, 120 + Math.sin(a + spread) * 860); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,243,196,0.35)'; ctx.lineWidth = 2;
  for (const d of [-0.05, 0, 0.05]) {
    ctx.beginPath(); ctx.moveTo(1040, 120);
    ctx.lineTo(1040 + Math.cos(a + d) * 700, 120 + Math.sin(a + d) * 700); ctx.stroke();
  }
  const r = rng(99);
  for (let i = 0; i < 40; i++) {
    const d = 60 + r() * 640, off = (r() - 0.5) * 0.16;
    const x = 1040 + Math.cos(a + off) * d, y = 120 + Math.sin(a + off) * d;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i * 2.1));
    ctx.fillStyle = `rgba(255,243,196,${0.5 * tw})`;
    ctx.fillRect(x, y, 3, 3);
  }
  const bg = ctx.createRadialGradient(1040, 120, 4, 1040, 120, 52);
  bg.addColorStop(0, 'rgba(255,243,196,0.5)'); bg.addColorStop(1, 'rgba(255,243,196,0)');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(1040, 120, 52, 0, 7); ctx.fill();
}

export function lighthouse(ctx, lit, t) {
  // Rocky base with foam.
  ctx.fillStyle = '#2a415c';
  ctx.beginPath(); ctx.moveTo(870, 472); ctx.lineTo(950, 416); ctx.lineTo(1130, 416); ctx.lineTo(1190, 472); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#38536f';
  ctx.beginPath(); ctx.moveTo(950, 416); ctx.lineTo(1030, 416); ctx.lineTo(1000, 448); ctx.lineTo(920, 452); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
  for (const [x, y, w] of [[890, 466, 60], [1120, 462, 70], [980, 474, 46]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 6 + Math.sin(t * 1.4 + x) * 2, x + w, y); ctx.stroke();
  }
  // Tower body with a shaded left flank and stone courses.
  const tg = ctx.createLinearGradient(980, 0, 1100, 0);
  tg.addColorStop(0, '#cbbfa4'); tg.addColorStop(0.35, '#f0e7d2'); tg.addColorStop(1, '#e2d6ba');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#a52a1e';
  ctx.fillRect(980, 300, 120, 72); ctx.fillRect(980, 203, 120, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(980, 300, 120, 8); ctx.fillRect(980, 203, 120, 6);
  // Dark band edges + a cream rim on the tower's left flank: the red reads by
  // silhouette against the dusk sky, not by luminance alone.
  ctx.strokeStyle = 'rgba(24,10,8,0.65)'; ctx.lineWidth = 3;
  ctx.strokeRect(981, 300, 118, 72); ctx.strokeRect(981, 203, 118, 48);
  ctx.strokeStyle = 'rgba(255,246,220,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(998, 172); ctx.lineTo(982, 468); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,50,0.22)'; ctx.lineWidth = 1.5;
  for (let y = 186; y < 470; y += 22) { ctx.beginPath(); ctx.moveTo(982, y); ctx.lineTo(1098, y); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,32,46,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.stroke();
  // Small warm windows up the tower.
  for (const wy of [262, 398]) {
    ctx.fillStyle = '#ffc456'; ctx.fillRect(1030, wy, 20, 26);
    ctx.fillStyle = 'rgba(255,196,86,0.22)'; ctx.beginPath(); ctx.arc(1040, wy + 13, 22, 0, 7); ctx.fill();
    ctx.strokeStyle = '#22344a'; ctx.lineWidth = 2.5; ctx.strokeRect(1030, wy, 20, 26);
    ctx.beginPath(); ctx.moveTo(1040, wy); ctx.lineTo(1040, wy + 26); ctx.moveTo(1030, wy + 13); ctx.lineTo(1050, wy + 13); ctx.stroke();
  }
  // Gallery with railing, lamp glass with mullions, roof and finial.
  ctx.fillStyle = '#22344a'; ctx.fillRect(982, 140, 116, 14);
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 2.5;
  for (let x = 988; x <= 1092; x += 13) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 126); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(984, 126); ctx.lineTo(1096, 126); ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6b7d'; ctx.fillRect(1008, 98, 64, 44);
  if (lit) { ctx.fillStyle = '#fff6d8'; ctx.fillRect(1024, 106, 32, 28); }
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 3; ctx.strokeRect(1008, 98, 64, 44);
  ctx.beginPath(); ctx.moveTo(1029, 98); ctx.lineTo(1029, 142); ctx.moveTo(1051, 98); ctx.lineTo(1051, 142); ctx.stroke();
  ctx.fillStyle = '#22344a';
  ctx.beginPath(); ctx.moveTo(998, 98); ctx.lineTo(1040, 58); ctx.lineTo(1082, 98); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(1040, 52, 5, 0, 7); ctx.fill();
  if (lit) beam(ctx, t);
  // Door with planks, step stones and grass tufts.
  ctx.fillStyle = '#4a3220'; ctx.fillRect(1016, 398, 48, 72);
  ctx.strokeStyle = '#2e1f12'; ctx.lineWidth = 2;
  for (const dx of [1028, 1040, 1052]) { ctx.beginPath(); ctx.moveTo(dx, 400); ctx.lineTo(dx, 468); ctx.stroke(); }
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(1016, 398, 48, 72);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(1056, 436, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a97a5';
  ctx.beginPath(); ctx.ellipse(1040, 478, 34, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1006, 488, 22, 6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3f6b4f'; ctx.lineWidth = 2.5;
  for (const gx of [978, 1106, 962]) for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(gx, 470); ctx.quadraticCurveTo(gx + i * 6, 458, gx + i * 10, 450); ctx.stroke(); }
}

export function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(4,10,20,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.18, 0, 0, 7); ctx.fill();
}

export function sceneTitle(ctx, text) {
  ctx.fillStyle = 'rgba(8,18,34,0.55)'; ctx.fillRect(24, 18, 470, 44);
  ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(text, 40, 49);
}

// drawClickRipple — a gold pawprint ring expanding from the clicked hotspot for
// 0.35s: the click answers instantly, before Nori even arrives.
export function drawClickRipple(ctx, ripple) {
  if (!ripple) return;
  const alpha = Math.max(0, 0.9 * (1 - ripple.age / 0.35));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#f4c45e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 6 + ripple.age * 70, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffe3a0';
  ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 2.2, 0, Math.PI * 2); ctx.fill();
  for (const [dx, dy] of [[-3, -3], [0, -4], [3, -3]]) {
    ctx.beginPath(); ctx.arc(ripple.x + dx, ripple.y + dy, 1.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

