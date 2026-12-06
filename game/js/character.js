// character.js — Wren (the player), Master Tobin (NPC) and the cat.
// Characters are drawn with canvas shapes so they read clearly by silhouette:
// Wren = teal cap + apron + satchel; Tobin = grey beard + waistcoat + spectacles;
// the cat = curled orange shape with tail and floating "Zzz".

export function createWrenState() {
  return {
    x: 420, y: 610,           // feet position in scene coordinates
    targetX: 420, targetY: 610,
    facing: 1,                // 1 = right, -1 = left
    walkPhase: 0,             // advances while walking (leg/arm swing)
    isWalking: false,
    pendingAction: null,      // hotspot action to run on arrival
    speed: 260,               // pixels per second
  };
}

// Depth scale: characters lower on screen (larger y) are slightly bigger.
export function depthScaleForY(y) {
  return 0.82 + (y - 430) / 900;
}

export function walkTo(wren, x, y, onArrive = null) {
  wren.targetX = x;
  wren.targetY = y;
  wren.pendingAction = onArrive;
  wren.isWalking = true;
  if (x !== wren.x) wren.facing = x > wren.x ? 1 : -1;
}

export function updateWrenWalk(wren, deltaSeconds, onStep) {
  if (!wren.isWalking) return;
  const dx = wren.targetX - wren.x;
  const dy = wren.targetY - wren.y;
  const distance = Math.hypot(dx, dy);
  const step = wren.speed * deltaSeconds;
  if (distance <= step) {
    wren.x = wren.targetX;
    wren.y = wren.targetY;
    wren.isWalking = false;
    const action = wren.pendingAction;
    wren.pendingAction = null;
    if (action) action();
    return;
  }
  wren.x += (dx / distance) * step;
  wren.y += (dy / distance) * step;
  wren.walkPhase += deltaSeconds * 9;
  if (onStep && Math.sin(wren.walkPhase) > 0.92) onStep();
}

function drawSoftShadow(ctx, x, y, width) {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, width);
  grad.addColorStop(0, 'rgba(30,18,6,.38)');
  grad.addColorStop(1, 'rgba(30,18,6,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, width, width * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Wren: teal cap, cream shirt, brown apron, satchel, swinging arms/legs while walking.
export function drawWren(ctx, wren, time, pose = 'stand') {
  // Winding the great clock reads larger: Wren stands on the winding step,
  // nearer the viewer, with her hand up at the socket.
  const scale = depthScaleForY(wren.y) * (pose === 'winding' ? 1.35 : 1);
  const bob = wren.isWalking ? Math.abs(Math.sin(wren.walkPhase)) * 3 : Math.sin(time * 1.6) * 1.2;
  const legSwing = wren.isWalking ? Math.sin(wren.walkPhase) * 9 : 0;
  const armSwing = wren.isWalking ? Math.sin(wren.walkPhase) * 7 : 0;
  drawSoftShadow(ctx, wren.x, wren.y + 4, 30 * scale);
  ctx.save();
  ctx.translate(wren.x, wren.y - bob);
  ctx.scale(wren.facing * scale, scale);

  // Legs + shoes.
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-9 + legSwing * 0.6, -34, 8, 32);
  ctx.fillRect(2 - legSwing * 0.6, -34, 8, 32);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-11 + legSwing * 0.6, -4, 12, 5);
  ctx.fillRect(1 - legSwing * 0.6, -4, 12, 5);

  // Apron over a cream shirt.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(-13, -78); ctx.lineTo(13, -78); ctx.lineTo(15, -34); ctx.lineTo(-15, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.moveTo(-11, -72); ctx.lineTo(11, -72); ctx.lineTo(13, -36); ctx.lineTo(-13, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a06a38';
  ctx.fillRect(-7, -52, 14, 12); // apron pocket
  ctx.strokeStyle = '#6e4520'; ctx.lineWidth = 1.6;
  ctx.strokeRect(-7, -52, 14, 12);

  // Satchel on the hip.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.roundRect(-22, -58, 13, 15, 3); ctx.fill();
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(-17, -52, 4, 4);

  // Arms. In the "fishing" pose the front arm reaches forward holding the magnet string.
  ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -72); ctx.lineTo(-16 + armSwing * 0.5, -48); ctx.stroke();
  ctx.strokeStyle = '#e8b48a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-16 + armSwing * 0.5, -48); ctx.lineTo(-17 + armSwing * 0.5, -42); ctx.stroke();
  if (pose === 'fishing') {
    ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(11, -72); ctx.lineTo(26, -58); ctx.stroke();
    ctx.strokeStyle = '#e8b48a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(26, -58); ctx.lineTo(30, -52); ctx.stroke();
  } else if (pose === 'winding') {
    ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(11, -72); ctx.lineTo(24, -66); ctx.stroke();
    ctx.strokeStyle = '#e8b48a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(24, -66); ctx.lineTo(28, -62); ctx.stroke();
  } else {
    ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(11, -72); ctx.lineTo(16 - armSwing * 0.5, -48); ctx.stroke();
    ctx.strokeStyle = '#e8b48a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(16 - armSwing * 0.5, -48); ctx.lineTo(17 - armSwing * 0.5, -42); ctx.stroke();
  }

  // Head: warm skin, brown hair, teal cap with a brass button.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(0, -90, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath(); ctx.arc(-6, -88, 9, Math.PI * 0.6, Math.PI * 1.5); ctx.fill();
  ctx.fillStyle = '#2e7d78';
  ctx.beginPath(); ctx.arc(0, -94, 13.5, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(-13, -95, 26, 4);
  ctx.fillStyle = '#1f5c58';
  ctx.beginPath(); ctx.ellipse(11, -93, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill(); // cap brim
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(0, -104, 3, 0, Math.PI * 2); ctx.fill();
  // Face.
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(5, -90, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(6, -84, 4, 0.15, 1.5); ctx.stroke();
  ctx.fillStyle = 'rgba(230,140,110,.45)';
  ctx.beginPath(); ctx.arc(9, -86, 3, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

// Master Tobin: tall, grey beard, brown waistcoat, spectacles with a glint.
export function drawTobin(ctx, x, y, time, holdingAcorn = false) {
  const scale = depthScaleForY(y) * 1.12;
  const breathe = Math.sin(time * 1.2) * 1.4;
  drawSoftShadow(ctx, x, y + 4, 34 * scale);
  ctx.save();
  ctx.translate(x, y - breathe);
  ctx.scale(scale, scale);

  // Legs + shoes.
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(-11, -36, 9, 34); ctx.fillRect(3, -36, 9, 34);
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(-13, -4, 13, 5); ctx.fillRect(2, -4, 13, 5);

  // Waistcoat over cream shirt, brass buttons.
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(-16, -86); ctx.lineTo(16, -86); ctx.lineTo(17, -36); ctx.lineTo(-17, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4a26';
  ctx.beginPath();
  ctx.moveTo(-16, -86); ctx.lineTo(-4, -86); ctx.lineTo(-3, -36); ctx.lineTo(-17, -36);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -86); ctx.lineTo(4, -86); ctx.lineTo(3, -36); ctx.lineTo(17, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  [-76, -64, -52].forEach((yy) => { ctx.beginPath(); ctx.arc(0, yy, 2.2, 0, Math.PI * 2); ctx.fill(); });

  // Arms; one raised when holding the fitted acorn up to the light.
  ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -80); ctx.lineTo(-21, -52); ctx.stroke();
  ctx.strokeStyle = '#e0a878'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-21, -52); ctx.lineTo(-22, -46); ctx.stroke();
  if (holdingAcorn) {
    ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(15, -80); ctx.lineTo(26, -88); ctx.stroke();
    ctx.strokeStyle = '#e0a878'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(26, -88); ctx.lineTo(30, -90); ctx.stroke();
  } else {
    ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(15, -80); ctx.lineTo(21, -52); ctx.stroke();
    ctx.strokeStyle = '#e0a878'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(21, -52); ctx.lineTo(22, -46); ctx.stroke();
  }

  // Head with grey beard and spectacles.
  ctx.fillStyle = '#e0a878';
  ctx.beginPath(); ctx.arc(0, -98, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfd3d8';
  ctx.beginPath();
  ctx.moveTo(-13, -96);
  ctx.bezierCurveTo(-13, -78, -6, -70, 0, -68);
  ctx.bezierCurveTo(6, -70, 13, -78, 13, -96);
  ctx.bezierCurveTo(7, -88, -7, -88, -13, -96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b9bec6';
  ctx.beginPath(); ctx.arc(-12, -102, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, -102, 5, 0, Math.PI * 2); ctx.fill();
  // Spectacles + glint.
  ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(-6, -99, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(6, -99, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1, -99); ctx.lineTo(1, -99); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(3.5, -102); ctx.lineTo(7, -97.5); ctx.stroke();
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(-6, -99, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -99, 1.5, 0, Math.PI * 2); ctx.fill();
  // Kind eyebrows.
  ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-10, -106); ctx.lineTo(-2, -105); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -105); ctx.lineTo(10, -106); ctx.stroke();

  ctx.restore();
}

// The workshop cat. Asleep: curled with tail wrap and "Zzz". Awake: sitting, tail up.
export function drawCat(ctx, x, y, time, isAsleep) {
  ctx.save();
  ctx.translate(x, y);
  drawSoftShadow(ctx, 0, 6, 30);
  if (isAsleep) {
    const breathe = Math.sin(time * 1.8) * 1.6;
    // Curled body.
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath(); ctx.ellipse(0, -6 + breathe * 0.3, 30, 15 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#b86a24'; ctx.lineWidth = 3;
    [-14, -4, 7].forEach((xx) => {
      ctx.beginPath(); ctx.arc(xx, -8, 9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    });
    // Head tucked in, ear triangles.
    ctx.fillStyle = '#eda14f';
    ctx.beginPath(); ctx.arc(20, -12, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath(); ctx.moveTo(12, -20); ctx.lineTo(16, -30); ctx.lineTo(20, -21); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -21); ctx.lineTo(29, -29); ctx.lineTo(31, -19); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b8c6';
    ctx.beginPath(); ctx.moveTo(14.5, -21); ctx.lineTo(16.5, -27); ctx.lineTo(19, -21.5); ctx.closePath(); ctx.fill();
    // Closed eye + nose.
    ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(24, -12, 3.4, 0.2, 2.6); ctx.stroke();
    ctx.fillStyle = '#c65b6e';
    ctx.beginPath(); ctx.arc(30, -8, 1.8, 0, Math.PI * 2); ctx.fill();
    // Tail wrapped around.
    ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(2, -4, 27, Math.PI * 0.15, Math.PI * 0.75); ctx.stroke();
    ctx.strokeStyle = '#b86a24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-17, 0); ctx.stroke();
    // Floating Zzz.
    ctx.fillStyle = '#7d8fb0';
    ctx.font = 'bold 15px Georgia, serif';
    const drift = (time * 6) % 12;
    ctx.globalAlpha = 0.9;
    ctx.fillText('z', 34, -26 - drift * 0.4);
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('Z', 42, -38 - drift * 0.6);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Z', 52, -54 - drift * 0.8);
    ctx.globalAlpha = 1;
  } else {
    // Awake and sitting by the cushion, tail up, looking pleased.
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath(); ctx.ellipse(0, -10, 17, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(13, -14); ctx.quadraticCurveTo(24, -30, 20, -44 + Math.sin(time * 3) * 3); ctx.stroke();
    ctx.fillStyle = '#eda14f';
    ctx.beginPath(); ctx.arc(0, -32, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath(); ctx.moveTo(-11, -40); ctx.lineTo(-7, -51); ctx.lineTo(-3, -41); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(3, -41); ctx.lineTo(7, -51); ctx.lineTo(11, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33241a';
    ctx.beginPath(); ctx.arc(-4.5, -32, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4.5, -32, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c65b6e';
    ctx.beginPath(); ctx.arc(0, -28, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -27, 4, 0.3, 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -27, 4, 1.7, 2.8); ctx.stroke();
  }
  ctx.restore();
}

// Mini portraits for the dialogue box (72x72 canvas).
export function paintPortrait(ctx, speakerId) {
  ctx.clearRect(0, 0, 72, 72);
  const bg = ctx.createLinearGradient(0, 0, 0, 72);
  bg.addColorStop(0, '#f7ead0'); bg.addColorStop(1, '#e8d0a0');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 72, 72);
  if (speakerId === 'tobin') {
    ctx.fillStyle = '#e0a878';
    ctx.beginPath(); ctx.arc(36, 36, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd3d8';
    ctx.beginPath();
    ctx.moveTo(18, 38); ctx.bezierCurveTo(18, 58, 28, 66, 36, 67);
    ctx.bezierCurveTo(44, 66, 54, 58, 54, 38);
    ctx.bezierCurveTo(46, 46, 26, 46, 18, 38);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6c33'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(29, 34, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(43, 34, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#33241a';
    ctx.beginPath(); ctx.arc(29, 34, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(43, 34, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e4a26'; ctx.fillRect(16, 64, 40, 8);
  } else if (speakerId === 'stallkeeper') {
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(36, 38, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a3b2e';
    ctx.beginPath(); ctx.arc(36, 30, 19, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(15, 28, 42, 5);
    ctx.fillStyle = '#33241a';
    ctx.beginPath(); ctx.arc(30, 38, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(42, 38, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(36, 44, 6, 0.2, 2.9); ctx.stroke();
    ctx.fillStyle = '#3d6a80'; ctx.fillRect(18, 62, 36, 10);
  } else {
    // Wren.
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath(); ctx.arc(36, 40, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a1e';
    ctx.beginPath(); ctx.arc(24, 40, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = '#2e7d78';
    ctx.beginPath(); ctx.arc(36, 34, 19, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(17, 33, 38, 5);
    ctx.beginPath(); ctx.ellipse(52, 36, 9, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(36, 17, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33241a';
    ctx.beginPath(); ctx.arc(42, 40, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(30, 40, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(36, 46, 6, 0.2, 2.9); ctx.stroke();
    ctx.fillStyle = 'rgba(230,140,110,.5)';
    ctx.beginPath(); ctx.arc(47, 45, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(25, 45, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(20, 62, 32, 10);
  }
}
