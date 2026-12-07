// dialogue.js — the dialogue box: large readable text, 120 char/s typewriter, click skips instantly.
// One job: dialogue state and rendering, plus the shared roundRect/wrapText helpers.
export class Dialogue {
  constructor() { this.lines = []; this.index = 0; this.shown = 0; this.active = false; }
  say(lines) { this.lines = lines; this.index = 0; this.shown = 0; this.active = lines.length > 0; }
  get current() { return this.active ? this.lines[this.index] : null; }
  // advance returns true when the click was consumed by dialogue.
  advance() {
    if (!this.active) return false;
    const full = this.current[1].length;
    if (this.shown < full) { this.shown = full; return true; }
    this.index++; this.shown = 0;
    if (this.index >= this.lines.length) { this.active = false; this.lines = []; }
    return true;
  }
  // tick advances the typewriter at 120 characters per second — brisk, never a wait.
  tick(dt) { if (this.active) this.shown = Math.min(this.current[1].length, this.shown + dt * 120); }
  draw(ctx, W) {
    if (!this.active) return;
    const [who, text] = this.current;
    if (who === 'Logbook') return this.drawLogbook(ctx, W, text);
    const x = 24, y = 538, w = W - 48, h = 100;
    ctx.fillStyle = 'rgba(8,18,34,0.88)';
    roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,196,86,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    // Speaker badge: initial in a gold ring, so who speaks reads before the words do.
    ctx.beginPath(); ctx.arc(x + 34, y + 50, 17, 0, 7);
    ctx.fillStyle = who === 'Bram' ? '#5a3d12' : '#7a3b12'; ctx.fill();
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(who.charAt(0), x + 34, y + 57);
    ctx.fillStyle = '#ffc456'; ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(who, x + 62, y + 32);
    ctx.fillStyle = '#f4ecd8'; ctx.font = '26px Georgia, serif';
    wrapText(ctx, text.slice(0, Math.floor(this.shown)), x + 62, y + 64, w - 150, 31);
    ctx.fillStyle = 'rgba(244,236,216,0.8)'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('click ▸', x + w - 16, y + h - 12);
  }
  // drawLogbook renders the keeper's logbook as an open two-page panel at top right,
  // so the clue text is fully readable while the cat, bench and cursor stay visible.
  drawLogbook(ctx, W, text) {
    const x = W - 632, y = 88, w = 608, h = 216;
    ctx.fillStyle = 'rgba(24,20,14,0.94)';
    roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = '#c8a85d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d8bd77'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText("Keeper's Logbook", x + 20, y + 36);
    // Small open-book glyph at the header's right.
    ctx.strokeStyle = '#d8bd77'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w - 67, y + 17); ctx.quadraticCurveTo(x + w - 48, y + 12, x + w - 30, y + 19);
    ctx.lineTo(x + w - 30, y + 39); ctx.quadraticCurveTo(x + w - 48, y + 32, x + w - 67, y + 38);
    ctx.closePath(); ctx.moveTo(x + w - 48, y + 16); ctx.lineTo(x + w - 48, y + 35); ctx.stroke();
    // Two pages: the entry's sentences split across the spine, silver clue first.
    const shownText = text.slice(0, Math.floor(this.shown));
    const sentences = shownText.split(/(?<=\.)\s+/).filter(Boolean);
    const mid = Math.max(1, Math.ceil(sentences.length / 2));
    const leftPage = sentences.slice(0, mid).join(' ');
    const rightPage = sentences.slice(mid).join(' ');
    ctx.fillStyle = '#f7efda'; ctx.font = '22px Georgia, serif';
    if (rightPage) {
      wrapText(ctx, leftPage, x + 20, y + 70, 272, 27);
      wrapText(ctx, rightPage, x + 316, y + 70, 272, 27);
      ctx.strokeStyle = 'rgba(216,189,119,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + 304, y + 54); ctx.lineTo(x + 304, y + 184); ctx.stroke();
    } else {
      wrapText(ctx, leftPage, x + 20, y + 70, w - 40, 27);
    }
    // Nori's reaction rides as the panel footer once the entry is fully shown.
    const footer = this.lines[this.index + 1];
    if (footer && this.shown >= text.length) {
      ctx.fillStyle = '#d8bd77'; ctx.font = 'bold 17px Georgia, serif';
      const prefix = footer[0] + ' — ';
      ctx.fillText(prefix, x + 20, y + h - 18);
      const prefixWidth = ctx.measureText(prefix).width;
      ctx.fillStyle = '#e8dcc0'; ctx.font = 'italic 18px Georgia, serif';
      ctx.fillText(footer[1], x + 20 + prefixWidth, y + h - 18, w - 130 - prefixWidth);
    }
    ctx.fillStyle = 'rgba(216,189,119,0.9)'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('click ▸', x + w - 16, y + h - 18);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lineH; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
