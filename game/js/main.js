// main.js — game loop, input, scene management, and the deterministic ?shot= states.
// "The Missing Hour": a point-and-click mystery painted entirely in canvas 2D.
//
// Shot mode (?shot=cover|fountain|tower|ending): skips the title screen, freezes
// animation time at a fixed t, shows full dialogue lines instantly, and places
// the game in an exact, screenshot-ready state with hotspot highlights visible.

import { paintWorkshopScene, paintMarketScene, paintTowerScene } from './scenes.js';
import { createWrenState, walkTo, updateWrenWalk, drawWren, drawTobin, drawCat } from './character.js';
import { createDialogueState, startDialogue, advanceDialogue, updateTypewriter } from './dialogue.js';
import { createInventory, renderInventoryBar, tryCombineItems, displayItemName } from './inventory.js';
import { getHotspotsForScene, findHotspotAt, drawShotModeHotspotHighlights, drawHoverHotspotGlow } from './hotspots.js';
import { createGameState, currentObjective, currentHint, handleHotspotAction, describeUselessItemUse, solvePolishAcorn } from './puzzles.js';
import { ensureAudioStarted, toggleMute, playFootstepTick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const chipEl = document.getElementById('hotspot-chip');
const objectiveEl = document.getElementById('objective-text');
const fadeEl = document.getElementById('fade');

// --- Shot mode setup ---------------------------------------------------------
const shotMode = new URLSearchParams(window.location.search).get('shot');
const SHOT_FROZEN_TIME = 2.4; // fixed animation time for deterministic screenshots

// --- Core state --------------------------------------------------------------
let gameState = createGameState();
let inventory = createInventory();
let wren = createWrenState();
let dialogue = createDialogueState();
let wrenPose = 'stand'; // 'stand' | 'fishing' | 'winding'
let hoveredHotspot = null;
let mouseX = 0; let mouseY = 0;
let animationTime = 0;
let lastTimestamp = 0;
let isTransitioning = false;
let gameStarted = false;

const TOBIN_POSITION = { x: 896, y: 556 };
const CAT_POSITION = { x: 745, y: 525 };
const CAT_AWAKE_POSITION = { x: 805, y: 532 };

function say(lines, onFinished = null) {
  startDialogue(dialogue, lines, () => {
    inventory.selectedId = null;
    refreshUI();
    if (onFinished) onFinished();
  });
}

function refreshUI() {
  objectiveEl.textContent = currentObjective(gameState);
  renderInventoryBar(inventory, gameState, onInventoryItemClick);
  updateHotspotChip();
}

function setWrenPose(pose) {
  wrenPose = pose;
}

// --- Scene changes -----------------------------------------------------------
function changeScene(nextScene) {
  if (isTransitioning || nextScene === gameState.scene) return;
  isTransitioning = true;
  fadeEl.classList.add('on');
  window.setTimeout(() => {
    gameState.scene = nextScene;
    placeWrenAtSceneEntrance(nextScene);
    wrenPose = 'stand';
    refreshUI();
    fadeEl.classList.remove('on');
    window.setTimeout(() => { isTransitioning = false; }, 460);
  }, 460);
}

function placeWrenAtSceneEntrance(sceneId) {
  if (sceneId === 'workshop') { wren.x = 1000; wren.y = 620; wren.facing = -1; }
  if (sceneId === 'market') { wren.x = 180; wren.y = 630; wren.facing = 1; }
  if (sceneId === 'tower') { wren.x = 220; wren.y = 640; wren.facing = 1; }
  wren.targetX = wren.x; wren.targetY = wren.y;
  wren.isWalking = false; wren.pendingAction = null;
}

// --- Ending ------------------------------------------------------------------
function showEnding() {
  gameState.endingShown = true;
  // The bell rings over the market: move to the noon celebration scene.
  gameState.scene = 'market';
  wren.x = 640; wren.y = 690; wren.facing = 1;
  wren.targetX = wren.x; wren.targetY = wren.y; wren.isWalking = false;
  refreshUI();
  window.setTimeout(() => {
    document.getElementById('ending-card').hidden = false;
  }, 900);
}

function resetGame() {
  gameState = createGameState();
  inventory = createInventory();
  wren = createWrenState();
  dialogue = createDialogueState();
  dialogue.instantText = Boolean(shotMode);
  wrenPose = 'stand';
  document.getElementById('ending-card').hidden = true;
  document.getElementById('dialogue-box').hidden = true;
  refreshUI();
}

// --- Input -------------------------------------------------------------------
function canvasPointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function onInventoryItemClick(itemId) {
  ensureAudioStarted();
  if (dialogue.isOpen) return;
  if (inventory.selectedId && inventory.selectedId !== itemId) {
    const combined = tryCombineItems(inventory, gameState, inventory.selectedId, itemId);
    if (combined === 'polished') {
      solvePolishAcorn(gameState, inventory, say);
      refreshUI();
      return;
    }
    if (combined === 'already-polished') {
      say([{ speaker: 'wren', text: 'It already shines like a little sun.' }]);
      refreshUI();
      return;
    }
    // No combination: switch selection to the newly clicked item.
    inventory.selectedId = itemId;
    refreshUI();
    return;
  }
  inventory.selectedId = inventory.selectedId === itemId ? null : itemId;
  refreshUI();
}

function onCanvasClick(event) {
  ensureAudioStarted();
  if (!gameStarted) return;
  if (isTransitioning) return;
  if (dialogue.isOpen) { advanceDialogue(dialogue); refreshUI(); return; }
  if (gameState.endingShown) return;

  const point = canvasPointFromEvent(event);
  const hotspots = getHotspotsForScene(gameState.scene, gameState, inventory.selectedId);
  const hotspot = findHotspotAt(hotspots, point.x, point.y);

  if (hotspot) {
    const selectedBeforeWalk = inventory.selectedId;
    walkTo(wren, hotspot.walkTo.x, hotspot.walkTo.y, () => {
      wrenPose = 'stand';
      runHotspotAction(hotspot.id, selectedBeforeWalk);
    });
    return;
  }
  // Plain ground click: walk there (clamped to the walkable band).
  const walkY = Math.max(500, Math.min(700, point.y));
  const walkX = Math.max(40, Math.min(1240, point.x));
  wrenPose = 'stand';
  walkTo(wren, walkX, walkY, null);
}

function runHotspotAction(hotspotId, selectedItemId) {
  const context = {
    say,
    changeScene,
    setWrenPose,
    showEnding,
  };
  const previousSelected = inventory.selectedId;
  inventory.selectedId = selectedItemId;
  handleHotspotAction(hotspotId, gameState, inventory, context);
  // If the action did not consume the selection and nothing was said, explain.
  if (!dialogue.isOpen && previousSelected && inventory.selectedId === previousSelected
      && !isSceneChangeHotspot(hotspotId)) {
    say([{ speaker: 'wren', text: describeUselessItemUse(previousSelected, gameState) }]);
  }
  if (!dialogue.isOpen) inventory.selectedId = null;
  refreshUI();
}

function isSceneChangeHotspot(hotspotId) {
  return ['door-market', 'tower-path', 'workshop-path', 'stairs-down'].includes(hotspotId);
}

function onCanvasMouseMove(event) {
  const point = canvasPointFromEvent(event);
  mouseX = point.x; mouseY = point.y;
  if (dialogue.isOpen || !gameStarted) {
    hoveredHotspot = null;
    updateHotspotChip();
    return;
  }
  const hotspots = getHotspotsForScene(gameState.scene, gameState, inventory.selectedId);
  hoveredHotspot = findHotspotAt(hotspots, point.x, point.y);
  canvas.classList.toggle('pointer', Boolean(hoveredHotspot));
  updateHotspotChip();
}

function updateHotspotChip() {
  if (!hoveredHotspot || dialogue.isOpen) {
    chipEl.hidden = true;
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const stageRect = document.getElementById('stage').getBoundingClientRect();
  chipEl.textContent = hoveredHotspot.label;
  chipEl.hidden = false;
  chipEl.style.left = `${(mouseX / 1280) * stageRect.width}px`;
  chipEl.style.top = `${(mouseY / 800) * stageRect.height}px`;
  void rect;
}

function onKeyDown(event) {
  if (event.key === ' ' || event.key === 'Enter') {
    if (dialogue.isOpen) { advanceDialogue(dialogue); refreshUI(); event.preventDefault(); }
  }
  if (event.key.toLowerCase() === 'h') toggleHintPanel();
  if (event.key === 'Escape') {
    document.getElementById('hint-panel').hidden = true;
    inventory.selectedId = null;
    refreshUI();
  }
}

function toggleHintPanel() {
  const panel = document.getElementById('hint-panel');
  document.getElementById('hint-text').textContent = currentHint(gameState);
  panel.hidden = !panel.hidden;
}

// --- Rendering ---------------------------------------------------------------
function renderScene() {
  const time = shotMode ? SHOT_FROZEN_TIME : animationTime;
  if (gameState.scene === 'workshop') paintWorkshopScene(ctx, time, gameState);
  else if (gameState.scene === 'market') paintMarketScene(ctx, time, gameState, shotMode);
  else if (gameState.scene === 'tower') paintTowerScene(ctx, time, gameState, shotMode);

  // Characters, painter-sorted by y so nearer figures overlap correctly.
  const drawables = [];
  if (gameState.scene === 'workshop') {
    drawables.push({ y: TOBIN_POSITION.y, draw: () => drawTobin(ctx, TOBIN_POSITION.x, TOBIN_POSITION.y, time, gameState.acornFitted) });
    const catPos = gameState.catMoved ? CAT_AWAKE_POSITION : CAT_POSITION;
    drawables.push({ y: catPos.y, draw: () => drawCat(ctx, catPos.x, catPos.y, time, !gameState.catMoved) });
  }
  drawables.push({ y: wren.y, draw: () => drawWren(ctx, wren, time, wrenPose) });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.draw());

  // Fishing line + magnet over the fountain in the fountain shot.
  if (shotMode === 'fountain') drawFishingLineOverFountain(time);

  // Hotspot affordances.
  const hotspots = getHotspotsForScene(gameState.scene, gameState, inventory.selectedId);
  if (shotMode) drawShotModeHotspotHighlights(ctx, hotspots);
  else drawHoverHotspotGlow(ctx, hoveredHotspot);
}

function drawFishingLineOverFountain(time) {
  // Wren's hand (fishing pose, facing right) to the surfacing acorn.
  const handX = wren.x + 28; const handY = wren.y - 49;
  const acornX = 670; const acornY = 492;
  ctx.strokeStyle = 'rgba(60,44,20,.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo((handX + acornX) / 2, handY + 26, acornX, acornY - 16);
  ctx.stroke();
  // The magnet clamped to the acorn.
  ctx.save(); ctx.translate(acornX, acornY - 10);
  ctx.lineWidth = 8; ctx.strokeStyle = '#b83a2e'; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-9, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(9, 7); ctx.stroke();
  ctx.fillStyle = '#d9dee6'; ctx.fillRect(-13, 5, 8, 5); ctx.fillRect(5, 5, 8, 5);
  ctx.restore();
  // The algae-green acorn just surfacing.
  ctx.save(); ctx.translate(acornX, acornY + 6);
  const grad = ctx.createLinearGradient(-10, -8, 10, 14);
  grad.addColorStop(0, '#b98a3a'); grad.addColorStop(1, '#7d5a22');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.bezierCurveTo(-11, 8, -5, 14, 0, 16);
  ctx.bezierCurveTo(5, 14, 11, 8, 10, -2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4f1e';
  ctx.beginPath(); ctx.ellipse(0, -3, 11.5, 5, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(74,124,58,.85)';
  [[-5, 5, 4.4], [5, 8, 5], [0, 12, 3.6]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
  void time;
}

function gameLoop(timestamp) {
  const deltaSeconds = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0);
  lastTimestamp = timestamp;
  if (!shotMode) {
    animationTime += deltaSeconds;
    if (gameStarted && !dialogue.isOpen) {
      updateWrenWalk(wren, deltaSeconds, playFootstepTick);
    }
    updateTypewriter(dialogue, deltaSeconds);
  }
  renderScene();
  window.requestAnimationFrame(gameLoop);
}

// --- Shot states ---------------------------------------------------------------
// Each shot places the exact state the screenshot brief requires.
function applyShotState(shot) {
  gameStarted = true;
  dialogue.instantText = true;
  document.getElementById('title-screen').classList.add('hidden');

  if (shot === 'cover') {
    gameState.scene = 'workshop';
    gameState.talkedToTobin = true;
    gameState.hasMagnet = true;
    gameState.hasAcorn = true;
    gameState.acornPolished = false;
    inventory.items = ['magnet', 'acorn'];
    inventory.selectedId = null;
    wren.x = 625; wren.y = 545; wren.facing = 1;
    wren.targetX = wren.x; wren.targetY = wren.y;
    say([{ speaker: 'tobin', text: 'The acorn slipped into the fountain, Wren. Fish it out with my magnet — mind the algae!' }]);
  } else if (shot === 'fountain') {
    gameState.scene = 'market';
    gameState.talkedToTobin = true;
    gameState.hasMagnet = true;
    gameState.hasAcorn = true;
    gameState.acornPolished = false;
    inventory.items = ['magnet', 'acorn'];
    inventory.selectedId = 'magnet';
    wren.x = 475; wren.y = 545; wren.facing = 1;
    wren.targetX = wren.x; wren.targetY = wren.y;
    wrenPose = 'fishing';
    say([{ speaker: 'wren', text: 'Got it! …Ugh, it\'s green with algae.' }]);
  } else if (shot === 'tower') {
    gameState.scene = 'tower';
    gameState.talkedToTobin = true;
    gameState.hasMagnet = true;
    gameState.acornFitted = true;
    gameState.hasKey = true;
    gameState.hasClothTaken = true;
    inventory.items = ['magnet', 'key'];
    inventory.selectedId = 'key';
    wren.x = 764; wren.y = 545; wren.facing = 1;
    wren.targetX = wren.x; wren.targetY = wren.y;
    wrenPose = 'winding';
    say([{ speaker: 'wren', text: 'One good turn…' }]);
  } else if (shot === 'ending') {
    gameState.scene = 'market';
    gameState.talkedToTobin = true;
    gameState.hasMagnet = true;
    gameState.acornFitted = true;
    gameState.hasKey = true;
    gameState.clockWound = true;
    gameState.endingShown = true;
    inventory.items = ['magnet'];
    inventory.selectedId = null;
    wren.x = 640; wren.y = 690; wren.facing = 1;
    wren.targetX = wren.x; wren.targetY = wren.y;
    document.getElementById('ending-card').hidden = false;
  }
  refreshUI();
}

// --- Boot ----------------------------------------------------------------------
function boot() {
  canvas.addEventListener('click', onCanvasClick);
  canvas.addEventListener('mousemove', onCanvasMouseMove);
  document.getElementById('dialogue-box').addEventListener('click', () => {
    ensureAudioStarted();
    advanceDialogue(dialogue);
    refreshUI();
  });
  document.getElementById('begin-btn').addEventListener('click', () => {
    ensureAudioStarted();
    document.getElementById('title-screen').classList.add('hidden');
    gameStarted = true;
    say([
      { speaker: 'narrator', text: 'Bellwick, one minute to noon. The tower clock has stopped at 11:59, and the market bell never rang.' },
      { speaker: 'wren', text: 'Master Tobin will know what\'s wrong. He always does.' },
    ]);
  });
  document.getElementById('hint-btn').addEventListener('click', toggleHintPanel);
  document.getElementById('hint-close').addEventListener('click', () => {
    document.getElementById('hint-panel').hidden = true;
  });
  document.getElementById('mute-btn').addEventListener('click', (event) => {
    ensureAudioStarted();
    const muted = toggleMute();
    event.currentTarget.classList.toggle('muted', muted);
  });
  document.getElementById('play-again-btn').addEventListener('click', resetGame);
  window.addEventListener('keydown', onKeyDown);

  if (shotMode) applyShotState(shotMode);
  else refreshUI();

  window.requestAnimationFrame(gameLoop);
}

boot();
