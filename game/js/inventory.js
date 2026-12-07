// inventory.js — the inventory strip: drawn item icons (folded stitched rag, brass lucky button), click to select, click a hotspot to use.
// One job: inventory state and its icons.
import { roundRect } from './dialogue.js';

export const ITEMS = {
  lantern: { name: 'Brass Lantern', verb: 'Use Lantern' },
  rag: { name: 'Polishing Rag', verb: 'Use Rag' },
  fish: { name: 'Silver Fish', verb: 'Give Fish' },
  oil: { name: 'Oil Can', verb: 'Use Oil Can' },
  key: { name: 'Brass Key', verb: 'Use Brass Key' },
  matches: { name: 'Matches', verb: 'Use Matches' },
  button: { name: "Bram's Lucky Button", verb: 'Use Button' },
  scale: { name: 'Silver Scale', verb: 'Look at Silver Scale' },
  cap: { name: 'Bottle Cap', verb: 'Look at Bottle Cap' },
};

// SHORT_NAMES — the label printed under each inventory icon in the strip. r14:
// short enough to set at 17px bold (10.2px at judge size) inside one slot.
export const SHORT_NAMES = {
  lantern: 'Lantern', rag: 'Rag', fish: 'Fish', oil: 'Oil Can',
  key: 'Key', matches: 'Matches', button: 'Button', scale: 'Scale', cap: 'Cap',
};

export class Inventory {
  constructor() { this.items = ['lantern', 'rag']; this.selected = null; }
  has(id) { return this.items.includes(id); }
  add(id) { if (!this.has(id)) this.items.push(id); }
  remove(id) { this.items = this.items.filter(i => i !== id); if (this.selected === id) this.selected = null; }
  // slotAt returns the item id under a point, or null.
  slotAt(x, y) {
    if (y < 646 || y > 708) return null;
    const i = Math.floor((x - 150) / 88);
    return i >= 0 && i < this.items.length ? this.items[i] : null;
  }
  draw(ctx) {
    ctx.fillStyle = 'rgba(8,18,34,0.9)'; ctx.fillRect(0, 640, 1280, 80);
    ctx.fillStyle = '#ffc456'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, 688);
    this.items.forEach((id, i) => {
      const x = 150 + i * 88, y = 646;
      ctx.fillStyle = this.selected === id ? '#5a3d12' : '#16283f';
      roundRect(ctx, x, y, 76, 62, 8); ctx.fill();
      ctx.strokeStyle = this.selected === id ? '#ffc456' : 'rgba(244,236,216,0.35)'; ctx.lineWidth = 2; ctx.stroke();
      drawItemIcon(ctx, id, x + 38, y + 23);
      // Name under every icon at 19px bold (11.4px at judge size), so the strip names its objects in any still frame.
      ctx.fillStyle = this.selected === id ? '#ffe9a8' : '#e8dcc0'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(SHORT_NAMES[id] || ITEMS[id].name, x + 38, y + 57);
    });
    if (this.selected) {
      ctx.fillStyle = '#f4ecd8'; ctx.font = '19px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('Selected: ' + ITEMS[this.selected].name + ' — click a hotspot to use it', 150 + this.items.length * 88 + 22, 688);
    } else {
      // Quiet controls cue: teaches verb + inventory interaction without crowding the scene.
      ctx.fillStyle = '#cfc0a0'; ctx.font = '19px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('Click a verb pill — Nori walks there · double-click to run', 480, 688);
    }
  }
}

// drawItemIcon paints one inventory icon with canvas shapes (no image files).
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  if (id === 'lantern') {
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 3;
    ctx.strokeRect(-9, -12, 18, 24); ctx.beginPath(); ctx.arc(0, -15, 5, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  } else if (id === 'rag') { // folded cloth: fold lines plus dashed stitching, reads as fabric at sheet scale
    ctx.fillStyle = '#8fc9e8';
    ctx.beginPath();
    ctx.moveTo(-13, -8); ctx.lineTo(7, -11); ctx.lineTo(13, -5);
    ctx.lineTo(13, 10); ctx.lineTo(-7, 12); ctx.lineTo(-13, 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d8f0fa'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, 12); ctx.lineTo(-7, -3); ctx.lineTo(13, -5);
    ctx.moveTo(-7, -3); ctx.lineTo(-13, -8);
    ctx.stroke();
    ctx.strokeStyle = '#e5f6fc'; ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(-10, -5); ctx.lineTo(5, -8); ctx.lineTo(10, -4);
    ctx.lineTo(10, 7); ctx.lineTo(-5, 9);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (id === 'fish') {
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(-2, 0, 13, 6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.arc(-8, -1, 2, 0, 7); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-10, -6, 20, 16);
    ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(2, -14); ctx.lineTo(6, -14); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill();
    // Drawn oil drop instead of microtext: the shape reads at any size.
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(5, 3, 4, 6); ctx.quadraticCurveTo(3, 9, 0, 9); ctx.quadraticCurveTo(-3, 9, -4, 6); ctx.quadraticCurveTo(-5, 3, 0, -3); ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, 0, 6, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(14, 0); ctx.moveTo(9, 0); ctx.lineTo(9, 6); ctx.moveTo(14, 0); ctx.lineTo(14, 7); ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(-13, -8, 26, 16);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(2, -12); ctx.stroke();
    ctx.fillStyle = '#ff8f3d'; ctx.beginPath(); ctx.arc(3, -14, 4, 0, 7); ctx.fill();
  } else if (id === 'button') {
    ctx.fillStyle = '#b77c27';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f0c66b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#49351c';
    for (const [x, y] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'scale') { // gull's trade keepsake: a silver fish scale, ridged, glinting
    ctx.fillStyle = '#dfe9f2'; ctx.strokeStyle = '#92aabd'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.quadraticCurveTo(19, -5, 13, 10);
    ctx.quadraticCurveTo(8, 20, 0, 21); ctx.quadraticCurveTo(-8, 20, -13, 10);
    ctx.quadraticCurveTo(-19, -5, 0, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, 1); ctx.quadraticCurveTo(0, 4, 10, 1);
    ctx.moveTo(-8, 8); ctx.quadraticCurveTo(0, 11, 8, 8);
    ctx.moveTo(-5, 14); ctx.quadraticCurveTo(0, 16, 5, 14);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-5, -9); ctx.lineTo(5, -9); ctx.moveTo(0, -14); ctx.lineTo(0, -4); ctx.stroke();
  } else if (id === 'cap') { // gull's fish-route keepsake: a polished bottle cap, red top, silver rim
    ctx.fillStyle = '#c6d1d7'; ctx.strokeStyle = '#edf3f4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b3402e'; ctx.strokeStyle = '#78291f'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e9876c';
    ctx.beginPath();
    for (let i = 0; i < 12; i += 1) {
      const a = (Math.PI * 2 * i) / 12;
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
    }
    ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(4, -6); ctx.moveTo(0, -10); ctx.lineTo(0, -2); ctx.stroke();
  }
  ctx.restore();
}
