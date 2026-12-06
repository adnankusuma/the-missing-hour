// dialogue.js — the bottom dialogue box: speaker plate, portrait, typewriter text.
// Click (or Space/Enter) completes the current line, then advances. While dialogue
// is open, walking is disabled; clicks only advance the conversation.

import { paintPortrait } from './character.js';
import { playDialogueTick } from './audio.js';

export const SPEAKERS = {
  wren: { id: 'wren', name: 'Wren' },
  tobin: { id: 'tobin', name: 'Master Tobin' },
  stallkeeper: { id: 'stallkeeper', name: 'Stallkeeper' },
  narrator: { id: 'narrator', name: 'Bellwick' },
};

export function createDialogueState() {
  return {
    isOpen: false,
    lines: [],          // [{speaker, text}]
    lineIndex: 0,
    revealedChars: 0,
    typewriterTimer: 0,
    instantText: false, // shot mode: show full lines immediately
    onFinished: null,
  };
}

export function startDialogue(dialogue, lines, onFinished = null) {
  dialogue.lines = lines;
  dialogue.lineIndex = 0;
  dialogue.revealedChars = dialogue.instantText ? lines[0].text.length : 0;
  dialogue.typewriterTimer = 0;
  dialogue.onFinished = onFinished;
  dialogue.isOpen = true;
  renderDialogueLine(dialogue);
  document.getElementById('dialogue-box').hidden = false;
}

export function closeDialogue(dialogue) {
  dialogue.isOpen = false;
  document.getElementById('dialogue-box').hidden = true;
  const finished = dialogue.onFinished;
  dialogue.onFinished = null;
  if (finished) finished();
}

// Returns true if the click was consumed by the dialogue system.
export function advanceDialogue(dialogue) {
  if (!dialogue.isOpen) return false;
  const line = dialogue.lines[dialogue.lineIndex];
  if (dialogue.revealedChars < line.text.length) {
    dialogue.revealedChars = line.text.length;
    renderDialogueLine(dialogue);
    return true;
  }
  dialogue.lineIndex += 1;
  if (dialogue.lineIndex >= dialogue.lines.length) {
    closeDialogue(dialogue);
  } else {
    dialogue.revealedChars = dialogue.instantText ? dialogue.lines[dialogue.lineIndex].text.length : 0;
    dialogue.typewriterTimer = 0;
    renderDialogueLine(dialogue);
  }
  return true;
}

export function updateTypewriter(dialogue, deltaSeconds) {
  if (!dialogue.isOpen || dialogue.instantText) return;
  const line = dialogue.lines[dialogue.lineIndex];
  if (dialogue.revealedChars >= line.text.length) return;
  dialogue.typewriterTimer += deltaSeconds;
  const charsPerSecond = 46;
  const target = Math.floor(dialogue.typewriterTimer * charsPerSecond);
  if (target > dialogue.revealedChars) {
    dialogue.revealedChars = Math.min(line.text.length, target);
    if (dialogue.revealedChars % 3 === 0) playDialogueTick();
    renderDialogueLine(dialogue);
  }
}

function renderDialogueLine(dialogue) {
  const line = dialogue.lines[dialogue.lineIndex];
  if (!line) return;
  const speaker = SPEAKERS[line.speaker] || SPEAKERS.wren;
  document.getElementById('speaker-plate').textContent = speaker.name;
  document.getElementById('dialogue-text').textContent = line.text.slice(0, dialogue.revealedChars);
  const portraitCtx = document.getElementById('portrait').getContext('2d');
  paintPortrait(portraitCtx, line.speaker === 'narrator' ? 'wren' : line.speaker);
  const isLast = dialogue.lineIndex === dialogue.lines.length - 1;
  const isComplete = dialogue.revealedChars >= line.text.length;
  document.getElementById('dialogue-hint').textContent = isComplete ? (isLast ? 'click to close ▸' : 'click ▸') : 'click to show ▸';
}

// Convenience: a single Wren thought line.
export function wrenSays(text) {
  return [{ speaker: 'wren', text }];
}

export function tobinSays(text) {
  return [{ speaker: 'tobin', text }];
}
