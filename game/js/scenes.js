// scenes.js — painted backdrops for the three Bellwick scenes.
// Everything is canvas 2D gradients and shapes: warm amber/teal/cream palette,
// layered light, drop shadows, wood grain, stone, sparkling water.
// Coordinates are in the 1280x800 canvas space; the playfield is the top ~720px
// (the inventory strip occupies the bottom of the screen).

export const SCENE_WIDTH = 1280;
export const SCENE_HEIGHT = 720; // above the inventory strip

function verticalGradient(ctx, y0, y1, stops) {
  const grad = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
  return grad;
}

function paintLightPool(ctx, x, y, radius, color = 'rgba(255,214,130,.30)') {
  const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
}

function paintWoodPlanks(ctx, x, y, w, h, plankH, baseColor, grainColor) {
  ctx.fillStyle = baseColor; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = grainColor; ctx.lineWidth = 1.4;
  for (let py = y + plankH; py < y + h; py += plankH) {
    ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70,45,18,.28)'; ctx.lineWidth = 1;
  for (let i = 0; i < Math.floor(w / 46); i++) {
    const gx = x + 14 + i * 46 + ((i * 37) % 17);
    const gy = y + 8 + ((i * 53) % Math.max(10, h - 18));
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.bezierCurveTo(gx + 8, gy + 2, gx + 16, gy - 2, gx + 26, gy + 1);
    ctx.stroke();
  }
}

function paintShadowEllipse(ctx, x, y, w, alpha = 0.3) {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, w);
  grad.addColorStop(0, `rgba(30,18,6,${alpha})`);
  grad.addColorStop(1, 'rgba(30,18,6,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.24, 0, 0, Math.PI * 2); ctx.fill();
}

function paintSparkle(ctx, x, y, r, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff7c4';
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.28, y - r * 0.28); ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.28, y + r * 0.28); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.28, y + r * 0.28);
  ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.28, y - r * 0.28);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scene 1: the clockmaker's workshop
// ---------------------------------------------------------------------------
export function paintWorkshopScene(ctx, time, gameState) {
  // Warm plaster wall.
  ctx.fillStyle = verticalGradient(ctx, 0, 720, [[0, '#7a5a34'], [0.55, '#8a683c'], [1, '#6b4e2a']]);
  ctx.fillRect(0, 0, 1280, 720);
  // Wall panels / wainscot line.
  ctx.fillStyle = 'rgba(60,40,16,.35)';
  ctx.fillRect(0, 470, 1280, 8);
  // Wooden floor with planks and perspective seams.
  paintWoodPlanks(ctx, 0, 478, 1280, 242, 34, '#8a5f30', 'rgba(70,45,18,.5)');
  ctx.strokeStyle = 'rgba(70,45,18,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const fx = 60 + i * 150;
    ctx.beginPath(); ctx.moveTo(fx, 478); ctx.lineTo(fx - 40 + i * 6, 720); ctx.stroke();
  }
  // Rug under the work area.
  ctx.fillStyle = '#9c4a34';
  ctx.beginPath(); ctx.ellipse(560, 652, 330, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8c88a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(560, 652, 300, 42, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7a3524'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(560, 652, 240, 30, 0, 0, Math.PI * 2); ctx.stroke();

  paintWorkshopWindow(ctx, time);
  paintWorkshopShelves(ctx, time);
  paintHangingTools(ctx);
  paintWorkbench(ctx, time, gameState);
  paintCatCushion(ctx, gameState);
  paintWorkshopDoor(ctx);
  paintWallClock(ctx, gameState);
  paintLightPool(ctx, 300, 200, 340, 'rgba(255,222,150,.28)');
  paintLightPool(ctx, 720, 380, 260, 'rgba(255,200,110,.18)');
}

function paintWorkshopWindow(ctx, time) {
  // Arched window top-left with a light shaft.
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.roundRect(96, 56, 196, 268, 10); ctx.fill();
  const sky = verticalGradient(ctx, 66, 314, [[0, '#bfe3ea'], [0.6, '#f6e3ae'], [1, '#f2c98a']]);
  ctx.fillStyle = sky;
  ctx.beginPath(); ctx.roundRect(108, 68, 172, 244, 8); ctx.fill();
  // Rooftops seen through the window.
  ctx.fillStyle = '#c47a4a';
  ctx.beginPath(); ctx.moveTo(108, 250); ctx.lineTo(160, 216); ctx.lineTo(212, 250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a85f38';
  ctx.beginPath(); ctx.moveTo(190, 262); ctx.lineTo(238, 232); ctx.lineTo(280, 262); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5f30'; ctx.fillRect(108, 250, 172, 62);
  // Sun disc + tower silhouette at 11:59.
  ctx.fillStyle = '#fff2b8';
  ctx.beginPath(); ctx.arc(246, 108, 20, 0, Math.PI * 2); ctx.fill();
  paintSparkle(ctx, 246, 108, 30, 0.5);
  ctx.fillStyle = '#7a5a34'; ctx.fillRect(126, 150, 30, 100);
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.arc(141, 172, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(141, 172); ctx.lineTo(141, 163); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(141, 172); ctx.lineTo(139.5, 164); ctx.stroke();
  // Window cross bars.
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(194, 68); ctx.lineTo(194, 312); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(108, 190); ctx.lineTo(280, 190); ctx.stroke();
  // Light shaft across the room.
  ctx.fillStyle = 'rgba(255,230,160,.13)';
  ctx.beginPath();
  ctx.moveTo(120, 320); ctx.lineTo(280, 320); ctx.lineTo(560, 640); ctx.lineTo(240, 640);
  ctx.closePath(); ctx.fill();
  // Dust motes drifting in the shaft.
  ctx.fillStyle = 'rgba(255,244,200,.55)';
  for (let i = 0; i < 10; i++) {
    const mx = 200 + ((i * 83 + time * 9) % 260);
    const my = 350 + ((i * 61 + time * 5) % 200);
    ctx.beginPath(); ctx.arc(mx, my, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // Curtain.
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath();
  ctx.moveTo(100, 56); ctx.lineTo(150, 56); ctx.quadraticCurveTo(140, 160, 148, 250);
  ctx.quadraticCurveTo(122, 262, 104, 250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(116, 66, 7, 170);
}

function paintWorkshopShelves(ctx, time) {
  // Two shelves on the back wall with jars, clocks and gears.
  const shelfY = [150, 252];
  shelfY.forEach((sy) => {
    paintShadowEllipse(ctx, 560, sy + 44, 240, 0.18);
    ctx.fillStyle = '#5a3d1c'; ctx.fillRect(350, sy + 30, 430, 12);
    ctx.fillStyle = '#7a5526'; ctx.fillRect(350, sy + 30, 430, 4);
    ctx.fillStyle = '#4a3419';
    ctx.fillRect(378, sy + 42, 10, 18); ctx.fillRect(740, sy + 42, 10, 18);
  });
  // Top shelf: jars of screws and springs.
  const jarColors = ['#bfe3ea', '#f2c98a', '#cdeac0', '#f3c6d3'];
  jarColors.forEach((color, i) => {
    const jx = 380 + i * 58;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(jx, 108, 36, 44, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(jx + 5, 114, 7, 30);
    ctx.fillStyle = '#8a6c33'; ctx.fillRect(jx + 4, 100, 28, 9);
    ctx.fillStyle = 'rgba(90,60,20,.7)';
    for (let d = 0; d < 4; d++) ctx.fillRect(jx + 7 + d * 7, 138, 4, 3);
  });
  // Top shelf: two small mantel clocks (hands stopped at 11:59).
  [640, 716].forEach((cx) => {
    ctx.fillStyle = '#6e4a26';
    ctx.beginPath(); ctx.roundRect(cx - 26, 100, 52, 52, 8); ctx.fill();
    ctx.fillStyle = '#fdf3da';
    ctx.beginPath(); ctx.arc(cx, 126, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a12'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx, 126); ctx.lineTo(cx, 114); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 126); ctx.lineTo(cx - 2, 114.5); ctx.stroke();
  });
  // Lower shelf: books, a gear, an oil can.
  const bookColors = ['#9c4a34', '#2e7d78', '#c9a45c', '#5a6e9c'];
  bookColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(372 + i * 26, 218, 20, 64);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(372 + i * 26, 228, 20, 3);
  });
  paintGear(ctx, 540, 248, 26, 10, time * 0.1, '#c9a45c');
  paintGear(ctx, 586, 256, 17, 8, -time * 0.14, '#a8832f');
  ctx.fillStyle = '#7d8fb0';
  ctx.beginPath(); ctx.roundRect(660, 230, 34, 52, 6); ctx.fill();
  ctx.fillStyle = '#5d6e8a';
  ctx.beginPath(); ctx.moveTo(672, 230); ctx.lineTo(688, 206); ctx.lineTo(694, 208); ctx.lineTo(680, 230); ctx.closePath(); ctx.fill();
  // A potted plant for warmth.
  ctx.fillStyle = '#b85c38';
  ctx.beginPath(); ctx.moveTo(726, 282); ctx.lineTo(758, 282); ctx.lineTo(752, 252); ctx.lineTo(732, 252); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a8a4a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [[742, 252, 726, 228], [742, 252, 742, 222], [742, 252, 758, 230]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 12, x2, y2); ctx.stroke();
  });
}

function paintGear(ctx, x, y, radius, teeth, rotation, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-radius * 0.16, -radius * 1.22, radius * 0.32, radius * 0.4);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintHangingTools(ctx) {
  // Pegboard with hanging tools on the right wall area.
  ctx.fillStyle = '#6b4e2a';
  ctx.beginPath(); ctx.roundRect(830, 120, 170, 190, 8); ctx.fill();
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(40,26,10,.5)';
  for (let px = 846; px < 990; px += 18) for (let py = 136; py < 300; py += 18) {
    ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Wrench.
  ctx.strokeStyle = '#b9bec6'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(872, 160); ctx.lineTo(872, 210); ctx.stroke();
  ctx.beginPath(); ctx.arc(872, 154, 9, 0.6, 5.2); ctx.stroke();
  // Screwdriver.
  ctx.strokeStyle = '#b83a2e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(916, 150); ctx.lineTo(916, 176); ctx.stroke();
  ctx.strokeStyle = '#b9bec6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(916, 176); ctx.lineTo(916, 212); ctx.stroke();
  // Pliers.
  ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(956, 150); ctx.lineTo(966, 196); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(972, 150); ctx.lineTo(960, 196); ctx.stroke();
  ctx.strokeStyle = '#2e7d78'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(966, 196); ctx.lineTo(972, 218); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(960, 196); ctx.lineTo(954, 218); ctx.stroke();
  // Coiled spring + magnifier on lower pegs.
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const sx = 856 + i * 2.2; const sy = 252 + Math.sin(i * 1.6) * 7;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(946, 256, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(957, 268); ctx.lineTo(970, 284); ctx.stroke();
  ctx.fillStyle = 'rgba(191,227,234,.35)';
  ctx.beginPath(); ctx.arc(946, 256, 14, 0, Math.PI * 2); ctx.fill();
}

function paintWorkbench(ctx, time, gameState) {
  // Sturdy workbench center-left with vise, lamp, gears and the spare-parts tray.
  paintShadowEllipse(ctx, 470, 560, 250, 0.32);
  ctx.fillStyle = '#5a3d1c';
  ctx.fillRect(268, 500, 18, 62); ctx.fillRect(654, 500, 18, 62);
  paintWoodPlanks(ctx, 250, 466, 440, 40, 13, '#9a6a38', 'rgba(70,45,18,.45)');
  ctx.fillStyle = '#7a5526'; ctx.fillRect(250, 500, 440, 8);
  // Drawer fronts with knobs.
  ctx.fillStyle = '#8a5f30';
  ctx.fillRect(286, 512, 110, 30); ctx.fillRect(412, 512, 110, 30); ctx.fillRect(538, 512, 110, 30);
  ctx.fillStyle = '#c9a45c';
  [341, 467, 593].forEach((kx) => { ctx.beginPath(); ctx.arc(kx, 527, 4.5, 0, Math.PI * 2); ctx.fill(); });
  // On the bench: gear pair, scattered screws, the fishing magnet (until taken),
  // a parts tray, an open clock movement, and Tobin's teacup.
  paintGear(ctx, 340, 452, 24, 10, time * 0.06, '#c9a45c');
  paintGear(ctx, 382, 458, 15, 8, -time * 0.09, '#a8832f');
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.roundRect(428, 446, 96, 20, 4); ctx.fill();
  ctx.fillStyle = '#c9a45c';
  for (let i = 0; i < 6; i++) ctx.fillRect(436 + i * 14, 452, 5, 3);
  if (!gameState.hasMagnet && !gameState.talkedToTobin) {
    // The horseshoe magnet waits on the bench before Tobin lends it.
    ctx.save(); ctx.translate(580, 448);
    ctx.lineWidth = 10; ctx.strokeStyle = '#b83a2e'; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 10); ctx.stroke();
    ctx.fillStyle = '#d9dee6'; ctx.fillRect(-17, 8, 10, 6); ctx.fillRect(7, 8, 10, 6);
    ctx.restore();
  }
  // Open clock movement with balance wheel.
  ctx.fillStyle = '#8a6c33';
  ctx.beginPath(); ctx.arc(640, 452, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3d1c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(640, 452, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(630, 452); ctx.lineTo(650, 452); ctx.stroke();
  // Teacup with steam.
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(288, 448, 26, 16, 4); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(317, 455, 5, -1.2, 1.2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(296, 442);
  ctx.bezierCurveTo(292, 434, 300, 428, 296, 420 + Math.sin(time * 2) * 2);
  ctx.stroke();
  // Bench lamp with a warm pool of light.
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(500, 466); ctx.lineTo(486, 408); ctx.lineTo(514, 386); ctx.stroke();
  ctx.fillStyle = '#2e7d78';
  ctx.beginPath(); ctx.moveTo(500, 372); ctx.lineTo(532, 372); ctx.lineTo(524, 392); ctx.lineTo(508, 392); ctx.closePath(); ctx.fill();
  paintLightPool(ctx, 516, 430, 110, 'rgba(255,224,150,.34)');
}

function paintCatCushion(ctx, gameState) {
  // Round cushion on a low stool left of Tobin, raised so the sleeping cat
  // sits clear above the dialogue box; the winding key glints beneath it
  // once the cat moves.
  paintShadowEllipse(ctx, 745, 592, 86, 0.3);
  // Low wooden stool under the cushion.
  ctx.fillStyle = '#5a3d1c';
  ctx.fillRect(688, 544, 11, 44); ctx.fillRect(791, 544, 11, 44);
  ctx.fillRect(688, 572, 114, 7);
  paintWoodPlanks(ctx, 672, 530, 146, 15, 7, '#9a6a38', 'rgba(70,45,18,.45)');
  ctx.fillStyle = '#7a4a6e';
  ctx.beginPath(); ctx.ellipse(745, 524, 84, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8f5a82';
  ctx.beginPath(); ctx.ellipse(745, 516, 76, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8c88a'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.ellipse(745, 516, 62, 16, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  if (gameState.catMoved && !gameState.hasKey) {
    // The revealed winding key under where the cat slept.
    ctx.save(); ctx.translate(757, 522); ctx.rotate(-0.5);
    ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 6); ctx.lineTo(10, -8); ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.ellipse(-19, 0, 8, 5.4, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-11, 12, 8, 5.4, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8832f'; ctx.fillRect(9, -13, 9, 9);
    ctx.restore();
    paintSparkle(ctx, 775, 508, 8, 0.9);
  }
}

function paintWorkshopDoor(ctx) {
  // Arched door to the market on the right.
  paintShadowEllipse(ctx, 1110, 640, 90, 0.28);
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.roundRect(1030, 300, 160, 340, 12); ctx.fill();
  const doorGrad = verticalGradient(ctx, 310, 640, [[0, '#8a5f30'], [1, '#6b4e2a']]);
  ctx.fillStyle = doorGrad;
  ctx.beginPath(); ctx.roundRect(1042, 312, 136, 328, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,18,.55)'; ctx.lineWidth = 2;
  [1076, 1110, 1144].forEach((dx) => { ctx.beginPath(); ctx.moveTo(dx, 322); ctx.lineTo(dx, 630); ctx.stroke(); });
  // Small round window in the door showing market daylight.
  ctx.fillStyle = '#f6e3ae';
  ctx.beginPath(); ctx.arc(1110, 392, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath(); ctx.moveTo(1088, 392); ctx.lineTo(1110, 374); ctx.lineTo(1132, 392); ctx.closePath(); ctx.fill();
  // Brass knob + "TO MARKET" sign.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(1058, 478, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(1066, 440, 88, 26, 5); ctx.fill();
  ctx.fillStyle = '#3a2a12'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TO MARKET', 1110, 458);
  ctx.textAlign = 'left';
}

function paintWallClock(ctx, gameState) {
  // The big regulator clock on the wall — stopped at 11:59 until the ending.
  ctx.fillStyle = '#5a3d1c';
  ctx.beginPath(); ctx.roundRect(1052, 84, 118, 196, 10); ctx.fill();
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.arc(1111, 146, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(1111 + Math.sin(a) * 36, 146 - Math.cos(a) * 36, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  const minuteAngle = gameState.clockWound ? 0 : -0.1; // 11:59 -> just before twelve
  ctx.strokeStyle = '#3a2a12'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1111, 146); ctx.lineTo(1111, 120); ctx.stroke(); // hour hand at 12-ish
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1111, 146);
  ctx.lineTo(1111 + Math.sin(minuteAngle) * 32, 146 - Math.cos(minuteAngle) * 32); ctx.stroke();
  // Pendulum behind glass.
  ctx.strokeStyle = 'rgba(253,243,218,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(1076, 200, 70, 66, 6); ctx.stroke();
  const swing = gameState.clockWound ? Math.sin(performance.now() / 500) * 8 : 0;
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1111, 200); ctx.lineTo(1111 + swing, 248); ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(1111 + swing, 252, 8, 0, Math.PI * 2); ctx.fill();
}

// ---------------------------------------------------------------------------
// Scene 2: market square & fountain
// ---------------------------------------------------------------------------
export function paintMarketScene(ctx, time, gameState, shotMode) {
  // Sky: late-morning gradient, sun near the tower.
  ctx.fillStyle = verticalGradient(ctx, 0, 420, [[0, '#8ec9dd'], [0.55, '#cfe8dd'], [1, '#f6e3ae']]);
  ctx.fillRect(0, 0, 1280, 430);
  ctx.fillStyle = '#fff2b8';
  ctx.beginPath(); ctx.arc(1060, 96, 34, 0, Math.PI * 2); ctx.fill();
  paintSparkle(ctx, 1060, 96, 52, 0.45);
  paintCloud(ctx, 240 + Math.sin(time * 0.05) * 8, 92, 1);
  paintCloud(ctx, 560, 60, 0.7);
  paintCloud(ctx, 880, 140, 0.85);
  // Distant hills.
  ctx.fillStyle = '#9dc49a';
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.bezierCurveTo(200, 300, 340, 340, 520, 352);
  ctx.bezierCurveTo(760, 368, 980, 318, 1280, 356);
  ctx.lineTo(1280, 430); ctx.lineTo(0, 430); ctx.closePath(); ctx.fill();

  paintClockTowerBackdrop(ctx, gameState, shotMode);
  paintMarketHouses(ctx);
  // Cobblestone square.
  ctx.fillStyle = verticalGradient(ctx, 430, 720, [[0, '#c9a877'], [1, '#a9835a']]);
  ctx.fillRect(0, 430, 1280, 290);
  paintCobblestones(ctx);
  paintMarketStall(ctx, time, gameState);
  paintLaundryLine(ctx, time, gameState);
  paintFountain(ctx, time, gameState, shotMode);
  paintMarketPaths(ctx);
  if (gameState.clockWound || shotMode === 'ending') paintNoonCelebration(ctx, time);
  paintLightPool(ctx, 640, 560, 420, 'rgba(255,230,160,.16)');
}

function paintCloud(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,255,255,.88)';
  [[0, 0, 34], [30, -8, 26], [-30, -6, 24], [8, 8, 26]].forEach(([cx, cy, r]) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function paintClockTowerBackdrop(ctx, gameState, shotMode) {
  // The tower rises behind the square; its face shows 11:59 (12:00 at the ending).
  const tx = 1010;
  ctx.fillStyle = '#b09a7a'; ctx.fillRect(tx, 150, 130, 300);
  ctx.fillStyle = 'rgba(120,96,64,.4)';
  for (let ry = 170; ry < 440; ry += 26) ctx.fillRect(tx, ry, 130, 3);
  ctx.fillStyle = '#8a6c4a'; ctx.fillRect(tx - 8, 150, 146, 14);
  // Spire + bell arch.
  ctx.fillStyle = '#5a6e8a';
  ctx.beginPath(); ctx.moveTo(tx - 10, 150); ctx.lineTo(tx + 65, 74); ctx.lineTo(tx + 140, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a12'; ctx.fillRect(tx + 52, 118, 26, 30);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(tx + 65, 136, 8, 0, Math.PI * 2); ctx.fill();
  if (gameState.clockWound || shotMode === 'ending') {
    // Bell ringing arcs.
    ctx.strokeStyle = 'rgba(232,182,76,.85)'; ctx.lineWidth = 3;
    [20, 32, 44].forEach((r) => {
      ctx.beginPath(); ctx.arc(tx + 65, 136, r, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx + 65, 136, r, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    });
  }
  // Clock face.
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.arc(tx + 65, 230, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(tx + 65 + Math.sin(a) * 37, 230 - Math.cos(a) * 37, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  const wound = gameState.clockWound || shotMode === 'ending' || shotMode === 'tower';
  const minuteAngle = wound && shotMode !== 'tower' ? 0 : -0.105;
  ctx.strokeStyle = '#3a2a12'; ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(tx + 65, 230); ctx.lineTo(tx + 65, 202); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(tx + 65, 230);
  ctx.lineTo(tx + 65 + Math.sin(minuteAngle) * 36, 230 - Math.cos(minuteAngle) * 36); ctx.stroke();
  // Tower door + steps (path up).
  ctx.fillStyle = '#5a3d1c';
  ctx.beginPath(); ctx.roundRect(tx + 42, 386, 46, 64, 8); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(tx + 78, 420, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a8468';
  ctx.fillRect(tx + 30, 450, 70, 8); ctx.fillRect(tx + 22, 458, 86, 8);
}

function paintMarketHouses(ctx) {
  // Timber-framed houses lining the square.
  const houses = [
    { x: 30, w: 170, roof: '#b85c38', wall: '#f3e6c8' },
    { x: 216, w: 150, roof: '#9c4a34', wall: '#f7ead0' },
    { x: 830, w: 150, roof: '#b85c38', wall: '#f3e6c8' },
  ];
  houses.forEach((house) => {
    ctx.fillStyle = house.wall; ctx.fillRect(house.x, 320, house.w, 130);
    ctx.fillStyle = house.roof;
    ctx.beginPath();
    ctx.moveTo(house.x - 10, 322); ctx.lineTo(house.x + house.w / 2, 262); ctx.lineTo(house.x + house.w + 10, 322);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5f30'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(house.x, 370); ctx.lineTo(house.x + house.w, 370); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(house.x + house.w / 2, 322); ctx.lineTo(house.x + house.w / 2, 450); ctx.stroke();
    ctx.fillStyle = '#bfe3ea';
    ctx.fillRect(house.x + 18, 336, 34, 28); ctx.fillRect(house.x + house.w - 52, 336, 34, 28);
    ctx.fillStyle = '#5a3d1c';
    ctx.fillRect(house.x + house.w / 2 - 16, 396, 32, 54);
    // Flower boxes.
    ctx.fillStyle = '#b83a2e';
    ctx.fillRect(house.x + 16, 366, 38, 8); ctx.fillRect(house.x + house.w - 54, 366, 38, 8);
    ctx.fillStyle = '#e88ab0';
    [22, 34, 46].forEach((off) => { ctx.beginPath(); ctx.arc(house.x + off, 364, 3.4, 0, Math.PI * 2); ctx.fill(); });
  });
  // Workshop door on the left edge (path back).
  ctx.fillStyle = '#5a3d1c';
  ctx.beginPath(); ctx.roundRect(8, 420, 74, 110, 8); ctx.fill();
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(14, 446, 62, 22, 4); ctx.fill();
  ctx.fillStyle = '#3a2a12'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('WORKSHOP', 45, 461);
  ctx.textAlign = 'left';
}

function paintCobblestones(ctx) {
  ctx.strokeStyle = 'rgba(120,92,54,.35)'; ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 462 + row * 38;
    const offset = row % 2 === 0 ? 0 : 44;
    for (let x = -20 + offset; x < 1280; x += 88) {
      ctx.beginPath(); ctx.ellipse(x + 40, y, 40, 15, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function paintMarketStall(ctx, time, gameState) {
  // Fish stall with striped awning, crates, and the stallkeeper.
  paintShadowEllipse(ctx, 250, 610, 170, 0.3);
  ctx.fillStyle = '#6e4a26';
  ctx.fillRect(120, 470, 14, 130); ctx.fillRect(366, 470, 14, 130);
  // Striped awning.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b83a2e' : '#fdf3da';
    const ax = 104 + i * 37;
    ctx.beginPath();
    ctx.moveTo(ax, 470); ctx.lineTo(ax + 37, 470); ctx.lineTo(ax + 30, 428); ctx.lineTo(ax + 8, 428);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#b83a2e';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(122 + i * 37, 470, 12, 0, Math.PI); ctx.fill();
  }
  // Counter + crates of fish.
  paintWoodPlanks(ctx, 116, 540, 272, 34, 11, '#9a6a38', 'rgba(70,45,18,.45)');
  ctx.fillStyle = '#7a5526'; ctx.fillRect(116, 574, 272, 26);
  [140, 222, 304].forEach((cx, i) => {
    ctx.fillStyle = '#a87c44'; ctx.fillRect(cx, 500, 68, 42);
    ctx.strokeStyle = '#7a5526'; ctx.lineWidth = 2.4; ctx.strokeRect(cx, 500, 68, 42);
    ctx.beginPath(); ctx.moveTo(cx, 514); ctx.lineTo(cx + 68, 514); ctx.stroke();
    if (!(gameState.hasFish || gameState.catMoved) || i < 2) {
      paintCrateFish(ctx, cx + 18, 506);
      paintCrateFish(ctx, cx + 42, 512);
    }
  });
  // Hanging scale + sign.
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(336, 470); ctx.lineTo(336, 496); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.ellipse(336, 502, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Sign sits on the awning valance, clear of the stallkeeper's head.
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(176, 434, 152, 26, 5); ctx.fill();
  ctx.strokeStyle = '#b08d45'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#3a2a12'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('FRESH FISH', 252, 452);
  ctx.textAlign = 'left';
  paintStallkeeper(ctx, 252, 540, time);
}

function paintCrateFish(ctx, x, y) {
  ctx.fillStyle = '#7fb3c8';
  ctx.beginPath();
  ctx.moveTo(x - 13, y);
  ctx.bezierCurveTo(x - 5, y - 7, x + 6, y - 7, x + 11, y);
  ctx.bezierCurveTo(x + 6, y + 7, x - 5, y + 7, x - 13, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d93ab';
  ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 18, y - 6); ctx.lineTo(x + 18, y + 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(x - 7, y - 1.5, 1.5, 0, Math.PI * 2); ctx.fill();
}

function paintStallkeeper(ctx, x, y, time) {
  // Stallkeeper behind the counter: russet cap, teal apron, friendly wave.
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#3d6a80';
  ctx.beginPath();
  ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(16, -44); ctx.lineTo(-16, -44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(-16, -44, 32, 10);
  ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -40); ctx.lineTo(-26, -16); ctx.stroke();
  const wave = Math.sin(time * 2.4) * 3;
  ctx.beginPath(); ctx.moveTo(16, -40); ctx.lineTo(28, -52 + wave); ctx.stroke();
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath(); ctx.arc(0, -58, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath(); ctx.arc(0, -64, 15, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(-17, -65, 34, 5);
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(-4.5, -57, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4.5, -57, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -52, 5.4, 0.2, 2.9); ctx.stroke();
  ctx.restore();
}

function paintLaundryLine(ctx, time, gameState) {
  // Laundry line between two poles; the linen cloth is takeable until taken.
  ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(452, 560); ctx.lineTo(452, 372); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(812, 560); ctx.lineTo(812, 372); ctx.stroke();
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(452, 380);
  ctx.quadraticCurveTo(632, 406, 812, 380);
  ctx.stroke();
  const sway = Math.sin(time * 1.4) * 3;
  // A shirt and a small towel always hang here.
  paintHangingCloth(ctx, 466, 388, 40, 48, '#7fb3c8', sway);
  paintHangingCloth(ctx, 716, 388, 40, 46, '#e88ab0', -sway);
  if (!gameState.hasClothTaken) {
    // The takeable linen cloth, cream with a red stripe, on the left span of
    // the line so it hangs clear of the fountain's upper bowl.
    paintHangingCloth(ctx, 540, 392, 66, 66, '#fdf6e0', sway * 0.6);
    ctx.fillStyle = '#b83a2e';
    ctx.fillRect(540, 392, 66, 5);
    paintSparkle(ctx, 614, 396, 7, 0.8);
  }
  // Laundry basket below, left of the fountain basin.
  ctx.fillStyle = '#a87c44';
  ctx.beginPath(); ctx.moveTo(408, 600); ctx.lineTo(480, 600); ctx.lineTo(472, 556); ctx.lineTo(416, 556); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5526'; ctx.lineWidth = 2.2;
  [566, 578, 590].forEach((yy) => { ctx.beginPath(); ctx.moveTo(414, yy); ctx.lineTo(474, yy); ctx.stroke(); });
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.ellipse(444, 556, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
}

function paintHangingCloth(ctx, x, y, w, h, color, sway) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y);
  ctx.quadraticCurveTo(x + w + sway, y + h * 0.6, x + w - 4 + sway, y + h);
  ctx.quadraticCurveTo(x + w / 2 + sway * 0.5, y + h - 7, x + 4 + sway, y + h);
  ctx.quadraticCurveTo(x + sway, y + h * 0.6, x, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,92,54,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#8a6c33';
  ctx.fillRect(x + 4, y - 5, 4, 7); ctx.fillRect(x + w - 8, y - 5, 4, 7);
}

function paintFountain(ctx, time, gameState, shotMode) {
  // Stone fountain centerpiece with sparkling water and a little cherub spout.
  const fx = 640; const fy = 520; // basin rim/water sit clear above the dialogue box
  paintShadowEllipse(ctx, fx, fy + 56, 230, 0.3);
  // Basin wall.
  ctx.fillStyle = '#b8a888';
  ctx.beginPath(); ctx.ellipse(fx, fy + 20, 218, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cbbd9c';
  ctx.beginPath(); ctx.ellipse(fx, fy, 218, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a8468'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(fx, fy, 218, 52, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(154,132,104,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(fx, fy + 22, 212, 48, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  // Water surface.
  const waterGrad = ctx.createRadialGradient(fx - 40, fy - 10, 10, fx, fy, 200);
  waterGrad.addColorStop(0, '#bfeef2'); waterGrad.addColorStop(0.6, '#6fc3d4'); waterGrad.addColorStop(1, '#3d8aa8');
  ctx.fillStyle = waterGrad;
  ctx.beginPath(); ctx.ellipse(fx, fy, 192, 42, 0, 0, Math.PI * 2); ctx.fill();
  // Ripple rings.
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
  [0, 1, 2].forEach((i) => {
    const phase = (time * 0.5 + i / 3) % 1;
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath(); ctx.ellipse(fx, fy + 2, 30 + phase * 130, 8 + phase * 28, 0, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.globalAlpha = 1;
  // Sparkle dots on the water.
  for (let i = 0; i < 22; i++) {
    const sx = fx - 170 + ((i * 67) % 340);
    const sy = fy - 22 + ((i * 29) % 44);
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i * 1.7));
    paintSparkle(ctx, sx, sy, 4.5, twinkle * 0.8);
  }
  // Central pillar + upper bowl + cherub spout.
  ctx.fillStyle = '#b8a888';
  ctx.fillRect(fx - 16, fy - 96, 32, 92);
  ctx.fillStyle = '#cbbd9c';
  ctx.beginPath(); ctx.ellipse(fx, fy - 98, 66, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6fc3d4';
  ctx.beginPath(); ctx.ellipse(fx, fy - 100, 54, 11, 0, 0, Math.PI * 2); ctx.fill();
  // Water jets arcing from the bowl.
  ctx.strokeStyle = 'rgba(191,238,242,.85)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(fx + side * 8, fy - 118);
    ctx.quadraticCurveTo(fx + side * 66, fy - 132, fx + side * 96, fy - 8);
    ctx.stroke();
  });
  ctx.fillStyle = '#d9c8a8';
  ctx.beginPath(); ctx.arc(fx, fy - 122, 11, 0, Math.PI * 2); ctx.fill(); // cherub head
  ctx.beginPath(); ctx.ellipse(fx, fy - 106, 9, 10, 0, 0, Math.PI * 2); ctx.fill(); // body
  // The brass acorn glints under the water until fished out.
  if (!gameState.hasAcorn && !gameState.acornFitted) {
    const glint = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.fillStyle = 'rgba(242,193,78,.75)';
    ctx.beginPath(); ctx.ellipse(fx + 74, fy + 8, 11, 7, 0.3, 0, Math.PI * 2); ctx.fill();
    paintSparkle(ctx, fx + 74, fy + 4, 7 + glint * 3, 0.9);
  }
  // Shot state: acorn surfacing with splash rings (fountain screenshot).
  // Positioned near the back of the water so it stays clear of the dialogue box.
  if (shotMode === 'fountain') {
    const splashX = fx + 30; const splashY = fy - 30;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
    [26, 44, 64].forEach((r) => {
      ctx.beginPath(); ctx.ellipse(splashX, splashY, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.fillStyle = '#d9f4f7';
    [[-18, -14], [0, -22], [18, -12], [-8, -28], [10, -26]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(splashX + dx, splashY + dy, 3.4, 0, Math.PI * 2); ctx.fill();
    });
    paintSparkle(ctx, splashX + 24, splashY - 22, 9, 1);
    paintSparkle(ctx, splashX - 24, splashY - 14, 6, 0.9);
  }
}

function paintMarketPaths(ctx) {
  // Signposts for the two paths.
  ctx.fillStyle = '#6e4a26'; ctx.fillRect(66, 556, 8, 64);
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(30, 548, 96, 24, 5); ctx.fill();
  ctx.fillStyle = '#3a2a12'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('← WORKSHOP', 78, 564);
  ctx.fillStyle = '#6e4a26'; ctx.fillRect(1168, 556, 8, 64);
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(1124, 548, 104, 24, 5); ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillText('TOWER ↑', 1176, 564);
  ctx.textAlign = 'left';
}

function paintNoonCelebration(ctx, time) {
  // Ending dressing: bunting across the square and townsfolk silhouettes.
  const flagColors = ['#b83a2e', '#e8b64c', '#2e7d78', '#e88ab0', '#5a6e9c'];
  ctx.strokeStyle = 'rgba(90,60,30,.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(60, 300); ctx.quadraticCurveTo(640, 380, 1220, 300); ctx.stroke();
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const bx = 60 + t * 1160;
    const by = 300 + Math.sin(t * Math.PI) * 44 + Math.sin(time * 2 + i) * 2;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(bx - 11, by); ctx.lineTo(bx + 11, by); ctx.lineTo(bx, by + 24);
    ctx.closePath(); ctx.fill();
  }
  // Townsfolk: simple cheerful silhouettes with raised arms.
  const folk = [
    { x: 430, y: 660, color: '#5a6e9c' }, { x: 500, y: 676, color: '#b83a2e' },
    { x: 790, y: 664, color: '#2e7d78' }, { x: 860, y: 680, color: '#c9853a' },
    { x: 930, y: 656, color: '#7a4a6e' }, { x: 360, y: 680, color: '#4a8a4a' },
  ];
  folk.forEach((person, i) => {
    const bounce = Math.abs(Math.sin(time * 3 + i * 1.3)) * 4;
    ctx.save(); ctx.translate(person.x, person.y - bounce);
    paintShadowEllipse(ctx, 0, 4, 18, 0.28);
    ctx.fillStyle = person.color;
    ctx.beginPath(); ctx.roundRect(-9, -34, 18, 32, 6); ctx.fill();
    ctx.strokeStyle = person.color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -28); ctx.lineTo(-16, -44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -28); ctx.lineTo(16, -44); ctx.stroke();
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath(); ctx.arc(0, -42, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  paintSparkle(ctx, 640, 330, 10, 0.9);
  paintSparkle(ctx, 300, 380, 8, 0.8);
  paintSparkle(ctx, 980, 380, 8, 0.8);
}

// ---------------------------------------------------------------------------
// Scene 3: clock tower top
// ---------------------------------------------------------------------------
export function paintTowerScene(ctx, time, gameState, shotMode) {
  // Sky + rooftops view.
  ctx.fillStyle = verticalGradient(ctx, 0, 720, [[0, '#8ec9dd'], [0.45, '#cfe8dd'], [0.7, '#f6e3ae'], [1, '#e8c88a']]);
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff2b8';
  ctx.beginPath(); ctx.arc(180, 110, 36, 0, Math.PI * 2); ctx.fill();
  paintSparkle(ctx, 180, 110, 54, 0.45);
  paintCloud(ctx, 1080, 90, 0.9);
  paintCloud(ctx, 760, 56, 0.65);
  paintRooftopsView(ctx, gameState);
  // Wooden tower platform.
  paintWoodPlanks(ctx, 0, 560, 1280, 160, 30, '#8a5f30', 'rgba(70,45,18,.5)');
  ctx.fillStyle = '#6b4e2a'; ctx.fillRect(0, 556, 1280, 10);
  // Support beams + railing.
  ctx.fillStyle = '#5a3d1c';
  ctx.fillRect(60, 470, 16, 96); ctx.fillRect(1204, 470, 16, 96);
  ctx.fillRect(40, 466, 1200, 10);
  for (let rx = 90; rx < 1210; rx += 60) ctx.fillRect(rx, 476, 7, 84);
  paintGreatClock(ctx, time, gameState, shotMode);
  paintTowerGearsAndRope(ctx, time, gameState);
  paintTowerStairs(ctx);
  paintLightPool(ctx, 640, 300, 380, 'rgba(255,230,160,.2)');
}

function paintRooftopsView(ctx, gameState) {
  // Bellwick rooftops below, market square tiny in the middle distance.
  ctx.fillStyle = '#9dc49a';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.bezierCurveTo(300, 420, 700, 450, 1280, 430);
  ctx.lineTo(1280, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  const roofs = [
    { x: 60, y: 486, w: 120, color: '#b85c38' }, { x: 200, y: 500, w: 96, color: '#9c4a34' },
    { x: 920, y: 492, w: 110, color: '#b85c38' }, { x: 1050, y: 504, w: 130, color: '#a85f38' },
    { x: 330, y: 512, w: 84, color: '#c47a4a' }, { x: 850, y: 516, w: 80, color: '#c47a4a' },
  ];
  roofs.forEach((roof) => {
    ctx.fillStyle = '#f3e6c8'; ctx.fillRect(roof.x, roof.y + 16, roof.w, 40);
    ctx.fillStyle = roof.color;
    ctx.beginPath();
    ctx.moveTo(roof.x - 8, roof.y + 18); ctx.lineTo(roof.x + roof.w / 2, roof.y - 14); ctx.lineTo(roof.x + roof.w + 8, roof.y + 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5f30'; ctx.fillRect(roof.x + roof.w - 26, roof.y - 4, 12, 18);
  });
  // Tiny fountain + market in the square below.
  ctx.fillStyle = '#cbbd9c';
  ctx.beginPath(); ctx.ellipse(640, 528, 46, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6fc3d4';
  ctx.beginPath(); ctx.ellipse(640, 526, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b83a2e'; ctx.fillRect(540, 512, 40, 10);
  ctx.fillStyle = '#fdf3da'; ctx.fillRect(700, 512, 40, 10);
  if (gameState.clockWound) {
    // Little people dots celebrate below.
    ctx.fillStyle = '#3a2a12';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath(); ctx.arc(560 + (i * 31) % 170, 540 + (i * 7) % 12, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function paintGreatClock(ctx, time, gameState, shotMode) {
  // The great clock: stone arch, huge face, pendulum rod with the brass acorn,
  // and the winding socket. In the tower shot the pendulum is mid-swing.
  const cx = 640; const cy = 300;
  paintShadowEllipse(ctx, cx, 566, 240, 0.3);
  // Stone housing.
  ctx.fillStyle = '#b09a7a';
  ctx.beginPath(); ctx.roundRect(cx - 230, 90, 460, 476, 18); ctx.fill();
  ctx.fillStyle = 'rgba(120,96,64,.35)';
  for (let ry = 130; ry < 550; ry += 34) ctx.fillRect(cx - 230, ry, 460, 3);
  ctx.fillStyle = '#8a6c4a';
  ctx.beginPath(); ctx.roundRect(cx - 246, 74, 492, 26, 10); ctx.fill();
  // Face.
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.arc(cx, cy, 168, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.stroke();
  // Hour numerals as ticks + XII.
  ctx.fillStyle = '#3a2a12';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    ctx.save();
    ctx.translate(cx + Math.sin(a) * 134, cy - Math.cos(a) * 134);
    ctx.rotate(a);
    ctx.fillRect(big ? -3.4 : -2, big ? -11 : -7, big ? 6.8 : 4, big ? 22 : 14);
    ctx.restore();
  }
  ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('XII', cx, cy - 96);
  ctx.textAlign = 'left';
  // Hands: 11:59, sweeping to 12:00 when wound (frozen mid-move in the tower shot).
  let minuteAngle = -0.105;
  if (gameState.clockWound) minuteAngle = 0;
  if (shotMode === 'tower') minuteAngle = -0.045;
  ctx.strokeStyle = '#3a2a12'; ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 92); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minuteAngle) * 128, cy - Math.cos(minuteAngle) * 128); ctx.stroke();
  ctx.fillStyle = '#8a6c33';
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  // Pendulum window below the face: rod + acorn weight.
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath(); ctx.roundRect(cx - 66, 486, 132, 80, 10); ctx.fill();
  const swinging = gameState.clockWound || shotMode === 'tower';
  const swingAngle = swinging ? Math.sin(time * 2.2) * 0.32 : 0;
  ctx.save();
  ctx.translate(cx, 488); ctx.rotate(swingAngle);
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 52); ctx.stroke();
  if (gameState.acornFitted || shotMode === 'tower') {
    // The fitted brass acorn.
    const grad = ctx.createLinearGradient(-12, 50, 12, 76);
    grad.addColorStop(0, '#f2c14e'); grad.addColorStop(1, '#c07f1d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-12, 54);
    ctx.bezierCurveTo(-13, 66, -6, 74, 0, 77);
    ctx.bezierCurveTo(6, 74, 13, 66, 12, 54);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a86f24';
    ctx.beginPath(); ctx.ellipse(0, 53, 14, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath(); ctx.ellipse(-5, 62, 3, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  } else {
    // Empty hook — the acorn is missing.
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 58, 7, 0.4, 4.4); ctx.stroke();
  }
  ctx.restore();
  // Winding step in front of the housing: Wren stands on it to reach the socket.
  ctx.fillStyle = '#5a3d1c';
  ctx.fillRect(728, 557, 11, 46); ctx.fillRect(843, 557, 11, 46);
  ctx.fillRect(728, 584, 126, 7);
  paintWoodPlanks(ctx, 716, 545, 150, 13, 6, '#9a6a38', 'rgba(70,45,18,.45)');
  // Winding socket low on the right of the housing, at Wren's hand height
  // when she stands on the winding step.
  ctx.fillStyle = '#5a3d1c';
  ctx.beginPath(); ctx.arc(cx + 196, 466, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d0d';
  ctx.fillRect(cx + 188, 458, 16, 16);
  if (shotMode === 'tower') {
    // The winding key inserted in the socket, bow toward Wren's hand.
    ctx.save(); ctx.translate(cx + 196, 466); ctx.rotate(0.12);
    ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-36, 0); ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.ellipse(-46, -10, 11, 7, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-46, 10, 11, 7, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    paintSparkle(ctx, cx + 226, 438, 9, 1);
  }
  // Bell above the housing, with ringing arcs when wound.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(cx - 26, 74); ctx.quadraticCurveTo(cx - 30, 34, cx, 26);
  ctx.quadraticCurveTo(cx + 30, 34, cx + 26, 74);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(cx - 32, 72, 64, 7);
  ctx.fillStyle = '#8a6c33';
  ctx.beginPath(); ctx.arc(cx, 84, 6, 0, Math.PI * 2); ctx.fill();
  if (gameState.clockWound || shotMode === 'tower') {
    ctx.strokeStyle = 'rgba(232,182,76,.9)'; ctx.lineWidth = 3.4;
    [46, 64, 82].forEach((r) => {
      ctx.beginPath(); ctx.arc(cx, 56, r, -1.1, -0.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, 56, r, Math.PI + 0.3, Math.PI + 1.1); ctx.stroke();
    });
  }
}

function paintTowerGearsAndRope(ctx, time, gameState) {
  // Exposed gear train on the left, bell rope on the right.
  // Backing panel first, then gears, then the frame ring on top.
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.roundRect(176, 168, 220, 240, 12); ctx.fill();
  ctx.fillStyle = '#5a3d1c';
  ctx.beginPath(); ctx.roundRect(186, 178, 200, 220, 10); ctx.fill();
  const spin = gameState.clockWound ? time * 0.8 : time * 0.04;
  paintGear(ctx, 250, 250, 52, 12, spin, '#c9a45c');
  paintGear(ctx, 336, 300, 34, 10, -spin * 1.5, '#a8832f');
  paintGear(ctx, 256, 346, 28, 9, spin * 1.8, '#b98a3a');
  ctx.strokeStyle = '#3a2a12'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(176, 168, 220, 240, 12); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  [[188, 180], [384, 180], [188, 396], [384, 396]].forEach(([bx, by]) => {
    ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
  });
  // Roof beam over the right side of the platform, carrying the bell rope.
  ctx.fillStyle = '#5a3d1c';
  ctx.fillRect(884, 92, 356, 16); // beam from the clock housing to the post
  ctx.fillRect(1216, 92, 16, 378); // post down to the railing
  ctx.strokeStyle = '#5a3d1c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1218, 188); ctx.lineTo(1132, 106); ctx.stroke(); // brace
  // Pulley mounted under the beam.
  ctx.fillStyle = '#4a3419'; ctx.fillRect(1014, 108, 12, 14);
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(1020, 134, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1020, 121); ctx.lineTo(1020, 147); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1007, 134); ctx.lineTo(1033, 134); ctx.stroke();
  // Bell rope from the pulley down to a fringed tassel by the railing.
  ctx.strokeStyle = '#c9b98a'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1020, 149);
  ctx.quadraticCurveTo(1030, 310, 1018, 452);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,96,64,.7)'; ctx.lineWidth = 2;
  [200, 260, 320, 380, 430].forEach((ry) => {
    ctx.beginPath(); ctx.moveTo(1018 + (ry % 3) * 3, ry); ctx.lineTo(1026 + (ry % 3) * 3, ry + 8); ctx.stroke();
  });
  // Tassel: gold cap over red fringe strands.
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.ellipse(1018, 458, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath();
  ctx.moveTo(1008, 462); ctx.lineTo(1028, 462); ctx.lineTo(1032, 494); ctx.lineTo(1004, 494);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a2418'; ctx.lineWidth = 1.8;
  [1010, 1015, 1020, 1025].forEach((tx) => {
    ctx.beginPath(); ctx.moveTo(tx, 464); ctx.lineTo(tx - 1, 492); ctx.stroke();
  });
  // Oil can + toolbox on the platform.
  ctx.fillStyle = '#7d8fb0';
  ctx.beginPath(); ctx.roundRect(920, 596, 30, 44, 6); ctx.fill();
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath(); ctx.roundRect(300, 606, 86, 38, 6); ctx.fill();
  ctx.strokeStyle = '#7a2418'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(343, 606, 18, Math.PI, 0); ctx.stroke();
}

function paintTowerStairs(ctx) {
  // Stairs down on the left with a "DOWN" sign.
  ctx.fillStyle = '#6b4e2a';
  for (let i = 0; i < 5; i++) ctx.fillRect(66 + i * 6, 640 - i * 18, 130 - i * 10, 16);
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(70, 560); ctx.lineTo(180, 640); ctx.stroke();
  ctx.fillStyle = '#fdf3da';
  ctx.beginPath(); ctx.roundRect(76, 540, 84, 24, 5); ctx.fill();
  ctx.fillStyle = '#3a2a12'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('STAIRS ↓', 118, 557);
  ctx.textAlign = 'left';
}
