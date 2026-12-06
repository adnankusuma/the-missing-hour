// inventory.js — the satchel: item definitions, drawn icons, selection and combining.
// Icons are painted on small canvases so the game needs no image files.

import { playPickupBlip } from './audio.js';

export const ITEMS = {
  magnet: { id: 'magnet', name: 'Fishing magnet', shortName: 'Magnet' },
  acorn: { id: 'acorn', name: 'Brass acorn', shortName: 'Acorn' },
  cloth: { id: 'cloth', name: 'Linen cloth', shortName: 'Cloth' },
  button: { id: 'button', name: 'Brass button', shortName: 'Button' },
  fish: { id: 'fish', name: 'Fish', shortName: 'Fish' },
  key: { id: 'key', name: 'Winding key', shortName: 'Key' },
};

// Paint one item icon into a 2d context of a 68x60 canvas (drawn at 2x for crispness).
export function paintItemIcon(ctx, itemId, state) {
  ctx.clearRect(0, 0, 68, 60);
  ctx.save();
  ctx.translate(34, 30);
  if (itemId === 'magnet') paintMagnetIcon(ctx);
  else if (itemId === 'acorn') paintAcornIcon(ctx, state && state.acornPolished);
  else if (itemId === 'cloth') paintClothIcon(ctx);
  else if (itemId === 'button') paintButtonIcon(ctx);
  else if (itemId === 'fish') paintFishIcon(ctx);
  else if (itemId === 'key') paintWindingKeyIcon(ctx);
  ctx.restore();
}

function paintMagnetIcon(ctx) {
  // Horseshoe magnet: red U with silver tips, on a string.
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -12); ctx.stroke();
  ctx.lineWidth = 11; ctx.strokeStyle = '#b83a2e'; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(0, -2, 13, Math.PI, 0, false); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, -2); ctx.lineTo(-13, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, -2); ctx.lineTo(13, 12); ctx.stroke();
  ctx.fillStyle = '#d9dee6';
  ctx.fillRect(-19, 10, 12, 8); ctx.fillRect(7, 10, 12, 8);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(-17, -14, 4, 18);
}

function paintAcornIcon(ctx, polished) {
  // Brass acorn pendulum weight. Dirty = green algae patches; polished = bright shine.
  const bodyGrad = ctx.createLinearGradient(-14, -10, 14, 20);
  bodyGrad.addColorStop(0, polished ? '#f2c14e' : '#b98a3a');
  bodyGrad.addColorStop(1, polished ? '#c07f1d' : '#7d5a22');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.bezierCurveTo(-14, 10, -6, 20, 0, 23);
  ctx.bezierCurveTo(6, 20, 14, 10, 13, -4);
  ctx.closePath(); ctx.fill();
  // Cap with cross-hatching.
  ctx.fillStyle = polished ? '#a86f24' : '#6e4f1e';
  ctx.beginPath(); ctx.ellipse(0, -6, 15, 7, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,8,.6)'; ctx.lineWidth = 1.4;
  for (let x = -11; x <= 11; x += 5.5) {
    ctx.beginPath(); ctx.moveTo(x, -12); ctx.lineTo(x + 3, -2); ctx.stroke();
  }
  ctx.strokeStyle = '#5a3d12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(2, -19, 6, -21); ctx.stroke();
  if (!polished) {
    ctx.fillStyle = 'rgba(74,124,58,.85)';
    [[-8, 6, 6], [7, 10, 7], [0, 16, 5], [-3, 0, 4]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(-6, 4, 3.5, 7, 0.3, 0, Math.PI * 2); ctx.fill();
    drawSparkle(ctx, 12, -8, 5);
  }
}

function paintClothIcon(ctx) {
  ctx.fillStyle = '#f7efda';
  ctx.beginPath();
  ctx.moveTo(-16, -12); ctx.lineTo(16, -12); ctx.lineTo(12, 14);
  ctx.quadraticCurveTo(0, 8, -12, 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9b98a'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(180,160,110,.7)'; ctx.lineWidth = 1.2;
  for (let y = -6; y <= 8; y += 5) { ctx.beginPath(); ctx.moveTo(-14, y); ctx.lineTo(14, y); ctx.stroke(); }
  ctx.fillStyle = '#b83a2e';
  ctx.fillRect(-16, -12, 32, 3);
}

function paintButtonIcon(ctx) {
  const grad = ctx.createRadialGradient(-4, -5, 2, 0, 0, 16);
  grad.addColorStop(0, '#f2c14e'); grad.addColorStop(1, '#9a6a1d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6e4f1e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#4a3410';
  [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
  });
  drawSparkle(ctx, 12, -12, 4);
}

function paintFishIcon(ctx) {
  ctx.fillStyle = '#7fb3c8';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-8, -11, 8, -11, 15, 0);
  ctx.bezierCurveTo(8, 11, -8, 11, -18, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d93ab';
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(24, -10); ctx.lineTo(24, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.beginPath(); ctx.ellipse(-4, -3, 9, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(-11, -2, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d6a80'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-4, 0, 6, -0.9, 0.9); ctx.stroke();
}

function paintWindingKeyIcon(ctx) {
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(8, -8); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  // Butterfly bow.
  ctx.beginPath(); ctx.ellipse(-16, 2, 8, 5.5, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-8, 14, 8, 5.5, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d0d';
  ctx.beginPath(); ctx.ellipse(-16, 2, 3.6, 2.4, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-8, 14, 3.6, 2.4, -0.7, 0, Math.PI * 2); ctx.fill();
  // Square socket end.
  ctx.fillStyle = '#a8832f';
  ctx.save(); ctx.translate(12, -11); ctx.rotate(-0.7);
  ctx.fillRect(-4, -4, 9, 9);
  ctx.fillStyle = '#2b1d0d'; ctx.fillRect(-1.5, -1.5, 4, 4);
  ctx.restore();
}

function drawSparkle(ctx, x, y, r) {
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.3); ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.3, y + r * 0.3); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.3, y + r * 0.3);
  ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.3, y - r * 0.3);
  ctx.closePath(); ctx.fill();
}

// ---- Inventory state + DOM rendering ----

export function createInventory() {
  return { items: [], selectedId: null };
}

export function addItem(inventory, itemId) {
  if (!inventory.items.includes(itemId)) {
    inventory.items.push(itemId);
    playPickupBlip();
  }
}

export function removeItem(inventory, itemId) {
  inventory.items = inventory.items.filter((id) => id !== itemId);
  if (inventory.selectedId === itemId) inventory.selectedId = null;
}

export function hasItem(inventory, itemId) {
  return inventory.items.includes(itemId);
}

// Render the inventory strip. onItemClick(itemId) is called for clicks;
// combining and selecting are decided by the caller (puzzles/main).
export function renderInventoryBar(inventory, gameState, onItemClick) {
  const slotsEl = document.getElementById('inventory-slots');
  const selectedEl = document.getElementById('selected-label');
  slotsEl.innerHTML = '';
  inventory.items.forEach((itemId) => {
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (inventory.selectedId === itemId ? ' selected' : '');
    slot.dataset.itemId = itemId;
    const icon = document.createElement('canvas');
    icon.width = 68; icon.height = 60;
    paintItemIcon(icon.getContext('2d'), itemId, gameState);
    const name = document.createElement('div');
    name.className = 'inv-name';
    name.textContent = displayItemName(itemId, gameState);
    slot.appendChild(icon);
    slot.appendChild(name);
    slot.addEventListener('click', (event) => {
      event.stopPropagation();
      onItemClick(itemId);
    });
    slotsEl.appendChild(slot);
  });
  selectedEl.textContent = inventory.selectedId
    ? 'Using: ' + displayItemName(inventory.selectedId, gameState)
    : '';
}

export function displayItemName(itemId, gameState) {
  if (itemId === 'acorn' && gameState && !gameState.acornPolished) return 'Dirty acorn';
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}

// The one inventory combine in the game: cloth + acorn polishes the acorn.
export function tryCombineItems(inventory, gameState, firstId, secondId) {
  const pair = [firstId, secondId].sort().join('+');
  if (pair === 'acorn+cloth' && hasItem(inventory, 'acorn') && hasItem(inventory, 'cloth')) {
    if (gameState.acornPolished) return 'already-polished';
    gameState.acornPolished = true;
    inventory.selectedId = null;
    return 'polished';
  }
  return null;
}
