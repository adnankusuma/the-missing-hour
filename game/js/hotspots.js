// hotspots.js — clickable regions per scene, hover labels, and shot-mode highlights.
// Each hotspot has a rect, a walk-target (where Wren stands to use it), a label
// function (label depends on game state + selected item), and an action id that
// puzzles.js interprets.

export function getHotspotsForScene(sceneId, gameState, selectedItemId) {
  if (sceneId === 'workshop') return workshopHotspots(gameState, selectedItemId);
  if (sceneId === 'market') return marketHotspots(gameState, selectedItemId);
  if (sceneId === 'tower') return towerHotspots(gameState, selectedItemId);
  return [];
}

function useLabel(itemName, targetName) {
  return `Use ${itemName} on ${targetName}`;
}

function workshopHotspots(gameState, selectedItemId) {
  const hotspots = [
    {
      id: 'tobin',
      rect: { x: 836, y: 356, w: 120, h: 196 },
      walkTo: { x: 850, y: 554 },
      label: selectedItemId === 'acorn'
        ? (gameState.acornPolished ? 'Give polished acorn to Master Tobin' : 'Show acorn to Master Tobin')
        : selectedItemId ? useLabel(itemLabel(selectedItemId), 'Master Tobin')
        : 'Talk to Master Tobin',
    },
    {
      id: 'workbench',
      rect: { x: 250, y: 372, w: 440, h: 150 },
      walkTo: { x: 470, y: 555 },
      label: selectedItemId ? useLabel(itemLabel(selectedItemId), 'workbench') : 'Look at workbench',
    },
    {
      id: 'cat',
      rect: { x: 661, y: 458, w: 156, h: 96 },
      walkTo: { x: 688, y: 550 },
      label: selectedItemId === 'fish' ? 'Give fish to the cat'
        : gameState.catMoved && !gameState.hasKey ? 'Take winding key'
        : selectedItemId ? useLabel(itemLabel(selectedItemId), 'the cat')
        : gameState.catMoved ? 'Look at the cat' : 'Look at sleeping cat',
    },
    {
      id: 'door-market',
      rect: { x: 1030, y: 300, w: 160, h: 340 },
      walkTo: { x: 1060, y: 555 },
      chipY: 330, // chip inside the door top, clear of the wall-clock box
      label: 'Door to market',
    },
    {
      id: 'wall-clock',
      rect: { x: 1052, y: 84, w: 118, h: 196 },
      walkTo: { x: 1060, y: 555 },
      label: 'Look at wall clock',
    },
    {
      id: 'shelves',
      rect: { x: 350, y: 92, w: 430, h: 200 },
      walkTo: { x: 540, y: 560 },
      label: 'Look at shelves',
    },
  ];
  if (gameState.catMoved && !gameState.hasKey) {
    hotspots.push({
      id: 'winding-key',
      rect: { x: 715, y: 488, w: 84, h: 52 },
      walkTo: { x: 690, y: 550 },
      label: 'Take winding key',
    });
  }
  return hotspots;
}

function marketHotspots(gameState, selectedItemId) {
  const hotspots = [
    {
      id: 'fountain',
      rect: { x: 422, y: 384, w: 436, h: 194 },
      walkTo: { x: 480, y: 552 },
      chipY: 318, // above the cherub, clear of the cloth/laundry chips
      label: selectedItemId === 'magnet' ? 'Use fishing magnet on fountain'
        : selectedItemId ? useLabel(itemLabel(selectedItemId), 'fountain')
        : 'Look at fountain',
    },
    {
      id: 'stall',
      rect: { x: 104, y: 420, w: 296, h: 190 },
      walkTo: { x: 280, y: 555 },
      chipY: 395, // centered over the awning, staggered below the workshop chip
      label: selectedItemId === 'button' ? 'Trade brass button for a fish'
        : selectedItemId ? useLabel(itemLabel(selectedItemId), 'market stall')
        : 'Talk to stallkeeper',
    },
    {
      id: 'tower-path',
      rect: { x: 1004, y: 150, w: 180, h: 340 },
      walkTo: { x: 1080, y: 555 },
      label: 'Path up to tower',
    },
    {
      id: 'workshop-path',
      rect: { x: 0, y: 410, w: 96, h: 140 },
      walkTo: { x: 110, y: 555 },
      chipY: 360, // far-left, staggered above the stall chip
      label: 'Back to workshop',
    },
  ];
  if (!gameState.hasClothTaken) {
    hotspots.push({
      id: 'cloth',
      rect: { x: 532, y: 386, w: 80, h: 84 },
      walkTo: { x: 560, y: 552 },
      label: 'Take linen cloth',
    });
  } else {
    hotspots.push({
      id: 'laundry',
      rect: { x: 452, y: 372, w: 360, h: 100 },
      walkTo: { x: 620, y: 555 },
      chipY: 352, // staggered below the fountain chip
      label: 'Look at laundry line',
    });
  }
  return hotspots;
}

function towerHotspots(gameState, selectedItemId) {
  return [
    {
      id: 'great-clock',
      rect: { x: 410, y: 90, w: 460, h: 476 },
      walkTo: { x: 764, y: 545 }, // onto the winding step, hand at the socket
      label: selectedItemId === 'key' ? 'Use winding key on great clock'
        : selectedItemId ? useLabel(itemLabel(selectedItemId), 'great clock')
        : 'Look at great clock',
    },
    {
      id: 'pendulum',
      rect: { x: 574, y: 486, w: 132, h: 80 },
      walkTo: { x: 640, y: 558 },
      label: selectedItemId === 'acorn' ? 'Use acorn on pendulum' : 'Look at pendulum',
    },
    {
      id: 'view',
      rect: { x: 880, y: 430, w: 330, h: 130 }, // clear of the winding socket
      walkTo: { x: 1000, y: 555 },
      label: 'View of Bellwick',
    },
    {
      id: 'stairs-down',
      rect: { x: 56, y: 530, w: 150, h: 130 },
      walkTo: { x: 150, y: 555 },
      label: 'Stairs down',
    },
    {
      id: 'gears',
      rect: { x: 176, y: 168, w: 220, h: 240 },
      walkTo: { x: 300, y: 555 },
      label: 'Look at gear train',
    },
  ];
}

function itemLabel(itemId) {
  const labels = {
    magnet: 'fishing magnet', acorn: 'brass acorn', cloth: 'linen cloth',
    button: 'brass button', fish: 'fish', key: 'winding key',
  };
  return labels[itemId] || itemId;
}

export function findHotspotAt(hotspots, x, y) {
  // Later hotspots win ties (e.g. winding key over the cat cushion).
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const r = hotspots[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return hotspots[i];
  }
  return null;
}

// In shot mode every hotspot gets a dashed outline + a small label chip so the
// screenshot clearly shows at least three usable hotspots.
export function drawShotModeHotspotHighlights(ctx, hotspots) {
  hotspots.forEach((hotspot) => {
    const r = hotspot.rect;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,247,196,.95)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([9, 6]);
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.setLineDash([]);
    // Label chip centered on the top edge of the rect, unless the hotspot
    // pins its own chip spot (chipY / chipCenterX) to avoid chip collisions.
    // Chip x is always clamped so the full text fits inside the canvas.
    ctx.font = 'bold 16px Georgia, serif';
    const textWidth = ctx.measureText(hotspot.label).width;
    const chipW = textWidth + 22;
    const chipCenterX = hotspot.chipCenterX ?? (r.x + r.w / 2);
    const chipX = Math.max(6, Math.min(1280 - chipW - 6, chipCenterX - chipW / 2));
    const chipY = hotspot.chipY ?? Math.max(8, r.y - 34);
    ctx.fillStyle = 'rgba(253,246,224,.96)';
    ctx.strokeStyle = '#b08d45'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(chipX, chipY, chipW, 27, 13); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2a12';
    ctx.textAlign = 'center';
    ctx.fillText(hotspot.label, chipX + chipW / 2, chipY + 19);
    ctx.textAlign = 'left';
    ctx.restore();
  });
}

// Subtle hover glow on the hotspot under the cursor (normal play).
export function drawHoverHotspotGlow(ctx, hotspot) {
  if (!hotspot) return;
  const r = hotspot.rect;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,247,196,.75)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}
