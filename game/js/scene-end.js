// scene-end.js — paints the ending: the lit beam sweeping the water, the ship safe past the rocks.
// One job: the ending scene, composed from the shared harbor props.
import { sky, sea, lighthouse, shadow, sceneTitle, gullSilhouette } from './paint-kit.js';
import { drawCatNori, drawKeeperBram, drawGull, drawPayoffBurst } from './characters.js';
import { bramPosition } from './npc-memory.js';
import { lanternPost, crate, barrel, cottage, dock } from './scene-harbor.js';

export function paintEndingScene(ctx, s, t) {
  sky(ctx, '#081426', '#14304e', '#2a4a6b', t, true);
  // A shooting star, clear of the title and objective text.
  ctx.strokeStyle = 'rgba(255,250,230,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(168, 152); ctx.lineTo(226, 180); ctx.stroke();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(226, 180, 3, 0, 7); ctx.fill();
  sea(ctx, t, true);
  dock(ctx, t);
  cottage(ctx, t);
  lanternPost(ctx, 330, 490, t);
  lanternPost(ctx, 866, 492, t);
  lighthouse(ctx, true, t);
  // Beam sparkles deepen the focal diagonal from lamp to ship.
  for (const [x, y, phase] of [[760, 210, 0], [560, 300, 1.7]]) {
    const pulse = 0.35 + (Math.sin(t * 3 + phase) + 1) * 0.22;
    ctx.save(); ctx.globalAlpha = pulse; ctx.strokeStyle = '#fff2c5'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke();
    ctx.restore();
  }
  // The ship, safe past the rocks: lit portholes, rigging, foam wake.
  // A plotted course brings her within a near miss of the rocks.
  const plottedCourse = !!s.memory.plottedCourse;
  ctx.save(); ctx.translate(plottedCourse ? 452 : 392, 446);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-118, 16); ctx.quadraticCurveTo(-60, 6 + Math.sin(t * 1.6) * 3, -6, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-140, 26); ctx.quadraticCurveTo(-60, 16, 30, 24); ctx.stroke();
  ctx.fillStyle = '#1b3a5c';
  ctx.beginPath(); ctx.moveTo(-116, -16); ctx.lineTo(116, -16); ctx.lineTo(88, 12); ctx.lineTo(-88, 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 2; ctx.stroke(); // moonlit hull rim: ship reads against dark sea
  ctx.fillStyle = '#24486e'; ctx.fillRect(-70, -34, 62, 18); ctx.fillRect(6, -42, 44, 26);
  ctx.fillStyle = '#ffe9a8';
  for (const px of [-58, -42, -26, 14, 28]) ctx.fillRect(px, -28, 9, 8);
  for (const px of [-80, -52, -24, 4, 32, 60]) { ctx.beginPath(); ctx.arc(px, -4, 5, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#0d2036'; ctx.fillRect(-4, -96, 5, 56); ctx.fillRect(58, -76, 4, 36);
  ctx.strokeStyle = 'rgba(13,32,54,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-2, -96); ctx.lineTo(-112, -18); ctx.moveTo(-2, -96); ctx.lineTo(112, -18);
  ctx.moveTo(60, -76); ctx.lineTo(-2, -50); ctx.moveTo(60, -76); ctx.lineTo(112, -18); ctx.stroke();
  ctx.fillStyle = '#b3402e'; ctx.beginPath(); ctx.moveTo(1, -96); ctx.lineTo(20, -91); ctx.lineTo(1, -86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(-2, -100, 4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.3)'; ctx.beginPath(); ctx.arc(-2, -100, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(18, -56, 18, 12);
  if (plottedCourse) { // foam near-miss wake curling off the rocks
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(98, 18, 25, 7, -0.16, Math.PI, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // Dock props in front of the ship, for foreground depth.
  crate(ctx, 258, 440, 56, 44); crate(ctx, 268, 402, 46, 40);
  barrel(ctx, 736, 488);
  shadow(ctx, 552, 518, 22);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const rr of [16, 11, 6]) { ctx.beginPath(); ctx.ellipse(552, 512, rr, rr * 0.45, 0, 0, 7); ctx.stroke(); }
  // The gull on its post, wearing Bram's button when the trade route was taken.
  ctx.fillStyle = '#4a3626'; ctx.fillRect(466, 402, 14, 88); ctx.fillRect(448, 410, 50, 7);
  drawGull(ctx, 474, 402, t, s.memory.fedGull || s.memory.buttonTraded, s.memory.buttonTraded);
  // The lit beacon echoes the chosen route: a gold starburst for the traded
  // button, resting feathers and a feather burst for the fish supper.
  if (s.memory.litLamp) {
    if (s.memory.buttonTraded) {
      drawPayoffBurst(ctx, 474, 380, t, 'button');
    } else {
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.beginPath(); ctx.ellipse(490, 508, 4, 13, -0.55, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(505, 514, 4, 12, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawPayoffBurst(ctx, 474, 380, t, 'feather');
    }
  }
  // Gulls circling in the beam light.
  gullSilhouette(ctx, 560 + Math.sin(t * 0.5) * 30, 210, 1.1, t * 2.2);
  gullSilhouette(ctx, 640 + Math.cos(t * 0.4) * 26, 250, 0.8, t * 2.7 + 1);
  // The gull's keepsake glints on the dock until taken: a silver scale for the trade
  // route, a polished bottle cap for the fish route (hotspot 'keepsake', 540..586).
  if (s.memory.litLamp && !s.memory.keepsakeTaken) {
    ctx.save();
    const glow = ctx.createRadialGradient(563, 484, 2, 563, 484, 30);
    glow.addColorStop(0, 'rgba(255,233,168,0.55)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(563, 484, 30, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.35 + Math.sin(t * 3) * 0.08;
    ctx.fillStyle = '#f4df9a';
    ctx.beginPath(); ctx.ellipse(563, 493, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (s.memory.buttonTraded) {
      ctx.fillStyle = '#eef5fb'; ctx.strokeStyle = '#7e97ab'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(563, 468); ctx.quadraticCurveTo(581, 477, 575, 488);
      ctx.quadraticCurveTo(571, 495, 563, 496); ctx.quadraticCurveTo(555, 495, 551, 488);
      ctx.quadraticCurveTo(545, 477, 563, 468); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#a9bfd1'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(554, 483); ctx.quadraticCurveTo(563, 487, 572, 483);
      ctx.moveTo(556, 489); ctx.quadraticCurveTo(563, 492, 570, 489);
      ctx.moveTo(559, 493); ctx.quadraticCurveTo(563, 495, 567, 493);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#c6d1d7'; ctx.strokeStyle = '#edf3f4'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(563, 484, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b3402e'; ctx.strokeStyle = '#78291f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(563, 484, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e9876c';
      ctx.beginPath();
      for (let i = 0; i < 12; i += 1) {
        const a = (Math.PI * 2 * i) / 12;
        ctx.moveTo(563 + Math.cos(a) * 9, 484 + Math.sin(a) * 9);
        ctx.lineTo(563 + Math.cos(a) * 12, 484 + Math.sin(a) * 12);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    const glint = 3 + Math.sin(t * 5) * 1.5;
    ctx.beginPath();
    ctx.moveTo(563 - glint, 476); ctx.lineTo(563 + glint, 476);
    ctx.moveTo(563, 476 - glint); ctx.lineTo(563, 476 + glint);
    ctx.stroke();
    ctx.restore();
  }
  const bp = bramPosition(s.memory);
  if (bp.atStairs) {
    ctx.fillStyle = '#72777a'; ctx.strokeStyle = '#424b52'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const sx = 925 + i * 12, sy = 528 + i * 8;
      ctx.fillRect(sx, sy, 92 - i * 12, 7);
      ctx.strokeRect(sx, sy, 92 - i * 12, 7);
    }
  }
  drawKeeperBram(ctx, bp.x, bp.y, t, bp.pose);
  if (s.memory.keyDropped) {
    // The same memory receipt as the harbor: paired with the cover's tag, the
    // two routes' Bram lines contrast at a glance across the sheet.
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
  ctx.fillStyle = 'rgba(6,14,26,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(0, 528); ctx.lineTo(70, 540); ctx.lineTo(120, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 560); ctx.lineTo(1280, 524); ctx.lineTo(1206, 538); ctx.lineTo(1158, 560); ctx.closePath(); ctx.fill();
  sceneTitle(ctx, 'THE LIGHT KEEPS');
}
