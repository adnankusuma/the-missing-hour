// puzzles.js — the story state machine for "The Missing Hour".
//
// Puzzle chain:
//   1. Talk to Tobin -> he lends the fishing magnet.
//   2. Use magnet on fountain -> fish out the brass acorn (dirty with algae).
//   3. Take the linen cloth; polish the acorn with it (hotspot or inventory combine).
//   4. Give polished acorn to Tobin -> he fits it; the winding key is under the cat.
//      "She only moves for fish." He gives a spare brass button.
//   5. Trade the button for a fish at the stall; give the fish to the cat -> take the key.
//   6. Tower: use the winding key on the great clock -> noon bell, ending.
//
// Every wrong use gets a helpful dialogue line instead of silence.

import { addItem, removeItem, hasItem } from './inventory.js';
import { playSplashSound, playCatMeow, playClothPolishSound, playTradeCoinSound, playNoonBellChime, playClockTickTock } from './audio.js';

export function createGameState() {
  return {
    scene: 'workshop',
    talkedToTobin: false,
    hasMagnet: false,
    hasAcorn: false,
    acornPolished: false,
    hasClothTaken: false,
    acornFitted: false,
    hasButton: false,
    hasFish: false,
    catMoved: false,
    hasKey: false,
    clockWound: false,
    endingShown: false,
  };
}

export function currentObjective(gameState) {
  if (gameState.clockWound) return 'Noon! Bellwick breathes again.';
  if (gameState.hasKey) return 'Climb the tower and wind the great clock.';
  if (gameState.catMoved) return 'Take the winding key from under the cushion.';
  if (gameState.hasFish) return 'Give the fish to the sleeping cat.';
  if (gameState.hasButton) return 'Trade the brass button for a fish at the market stall.';
  if (gameState.acornFitted) return 'The winding key is under the cat. She only moves for fish…';
  if (gameState.acornPolished) return 'Give the polished acorn to Master Tobin.';
  if (gameState.hasAcorn && gameState.hasClothTaken) return 'Polish the acorn with the linen cloth.';
  if (gameState.hasAcorn) return 'The acorn is green with algae. Find something to clean it.';
  if (gameState.hasMagnet) return 'Fish the brass acorn out of the market fountain.';
  if (gameState.talkedToTobin) return 'Take the fishing magnet to the market fountain.';
  return 'Talk to Master Tobin about the stopped clock.';
}

export function currentHint(gameState) {
  if (gameState.clockWound) return 'The clock is wound and the noon bell is ringing. Bellwick is whole again.';
  if (gameState.hasKey) return 'Take the path up to the tower from the market square, then use the winding key on the great clock.';
  if (gameState.catMoved) return 'The cat moved! The winding key is glinting on her cushion in the workshop.';
  if (gameState.hasFish) return 'Carry the fish back to the workshop and give it to the sleeping cat on the purple cushion.';
  if (gameState.hasButton) return 'The stallkeeper loves brass. Trade the button at the fish stall in the market square.';
  if (gameState.acornFitted) return 'Tobin fitted the acorn, but the clock still needs winding — and the key is under the cat. Talk to Tobin if you need a plan.';
  if (gameState.acornPolished) return 'The acorn shines. Take it back to Master Tobin in the workshop.';
  if (gameState.hasAcorn && gameState.hasClothTaken) return 'Select the linen cloth in your satchel, then click the acorn — or use the cloth on the acorn in the fountain square.';
  if (gameState.hasAcorn) return 'Algae everywhere. Something clean and soft would polish brass… perhaps laundry drying in the market square.';
  if (gameState.hasMagnet) return 'Go through the door to the market, select the fishing magnet, then click the fountain.';
  if (gameState.talkedToTobin) return 'Tobin lent you his fishing magnet. The fountain is through the door to the market.';
  return 'Master Tobin is standing by the workbench. Click him to talk.';
}

// --- Milestone solvers ------------------------------------------------------

export function solveTalkToTobin(gameState, inventory, say) {
  if (!gameState.talkedToTobin) {
    gameState.talkedToTobin = true;
    gameState.hasMagnet = true;
    addItem(inventory, 'magnet');
    say([
      { speaker: 'wren', text: 'Master Tobin, the tower clock stopped at 11:59. The noon bell never rang!' },
      { speaker: 'tobin', text: 'I know, Wren. The brass acorn — the pendulum weight — slipped its hook this morning.' },
      { speaker: 'tobin', text: 'The acorn slipped into the fountain, Wren. Fish it out with my magnet — mind the algae!' },
      { speaker: 'wren', text: 'A fishing magnet? Clever. I\'ll bring the acorn back shining.' },
    ]);
    return;
  }
  if (gameState.hasAcorn && !gameState.acornPolished && !gameState.acornFitted) {
    say([
      { speaker: 'tobin', text: 'Green as a pond frog, that acorn. It needs a good polish before it can ride the pendulum.' },
      { speaker: 'tobin', text: 'A clean linen cloth would do it. There\'s laundry drying in the square.' },
    ]);
    return;
  }
  if (gameState.acornFitted && !gameState.hasButton && !gameState.hasFish && !gameState.catMoved && !gameState.hasKey) {
    gameState.hasButton = true;
    addItem(inventory, 'button');
    say([
      { speaker: 'tobin', text: 'The winding key, Wren… is under the cat. She only moves for fish.' },
      { speaker: 'tobin', text: 'Take my spare brass button. The stallkeeper will trade a fish for brass, mark my words.' },
    ]);
    return;
  }
  if (gameState.hasKey) {
    say([
      { speaker: 'tobin', text: 'You have the key! Up the tower with you — one good turn and Bellwick hears noon again.' },
    ]);
    return;
  }
  if (gameState.clockWound) {
    say([
      { speaker: 'tobin', text: 'Noon, Wren! Listen to that bell. Fine work, apprentice.' },
    ]);
    return;
  }
  say([
    { speaker: 'tobin', text: gameState.hasMagnet && !gameState.hasAcorn
      ? 'The fountain, Wren. Lower the magnet gently — the acorn is heavy brass, it will cling.'
      : 'One step at a time, Wren. The missing hour won\'t find itself.' },
  ]);
}

export function solveFishingPuzzle(gameState, inventory, say) {
  if (gameState.hasAcorn || gameState.acornFitted) {
    say([{ speaker: 'wren', text: 'The water is clear now. Nothing else down there but coins and wishes.' }]);
    return;
  }
  gameState.hasAcorn = true;
  addItem(inventory, 'acorn');
  playSplashSound();
  say([
    { speaker: 'wren', text: 'Got it! …Ugh, it\'s green with algae.' },
    { speaker: 'wren', text: 'Tobin won\'t fit a pond-green pendulum weight. I need to clean this.' },
  ]);
}

export function solveTakeCloth(gameState, inventory, say) {
  gameState.hasClothTaken = true;
  addItem(inventory, 'cloth');
  say([
    { speaker: 'wren', text: 'A clean linen cloth. Perfect for polishing brass — I\'ll return it before supper.' },
  ]);
}

export function solvePolishAcorn(gameState, inventory, say) {
  if (gameState.acornPolished) {
    say([{ speaker: 'wren', text: 'It already shines like a little sun.' }]);
    return;
  }
  gameState.acornPolished = true;
  inventory.selectedId = null;
  playClothPolishSound();
  say([
    { speaker: 'wren', text: 'Rub, rub… the algae comes right off. Look at that shine!' },
    { speaker: 'wren', text: 'Now Tobin can fit it to the pendulum.' },
  ]);
}

export function solveGiveAcornToTobin(gameState, inventory, say) {
  if (!gameState.acornPolished) {
    say([
      { speaker: 'tobin', text: 'Wren, that acorn is wearing a green coat. Polish it first — algae makes a pendulum sulk.' },
      { speaker: 'wren', text: 'Right. Linen cloth, elbow grease. On it.' },
    ]);
    return;
  }
  gameState.acornFitted = true;
  gameState.hasAcorn = false;
  removeItem(inventory, 'acorn');
  inventory.selectedId = null;
  playClockTickTock();
  say([
    { speaker: 'tobin', text: 'Beautifully polished! There — the acorn rides the pendulum again.' },
    { speaker: 'tobin', text: 'But the clock still needs winding, and the winding key is under the cat.' },
    { speaker: 'wren', text: 'Under… the cat? Can\'t we just lift her?' },
    { speaker: 'tobin', text: 'She only moves for fish. Take my spare brass button — the stallkeeper trades fish for brass.' },
  ]);
  gameState.hasButton = true;
  addItem(inventory, 'button');
}

export function solveTradeButtonForFish(gameState, inventory, say) {
  gameState.hasButton = false;
  removeItem(inventory, 'button');
  gameState.hasFish = true;
  addItem(inventory, 'fish');
  inventory.selectedId = null;
  playTradeCoinSound();
  say([
    { speaker: 'stallkeeper', text: 'A brass button! For my coat, that is. Here — the plumpest fish on the stall.' },
    { speaker: 'wren', text: 'Thank you! One cat is about to be very happy.' },
  ]);
}

export function solveGiveFishToCat(gameState, inventory, say) {
  gameState.hasFish = false;
  removeItem(inventory, 'fish');
  gameState.catMoved = true;
  inventory.selectedId = null;
  playCatMeow();
  say([
    { speaker: 'wren', text: 'Psst. Fish, your majesty.' },
    { speaker: 'narrator', text: 'The cat wakes, stretches, and relocates to her fish with great dignity.' },
    { speaker: 'wren', text: 'And there it is — the winding key, right where she was sleeping!' },
  ]);
}

export function solveTakeWindingKey(gameState, inventory, say) {
  gameState.hasKey = true;
  addItem(inventory, 'key');
  say([
    { speaker: 'wren', text: 'The winding key! Now — up the tower, before Bellwick misses another noon.' },
  ]);
}

export function solveWindTheClock(gameState, inventory, say, onEnding) {
  gameState.clockWound = true;
  inventory.selectedId = null;
  playNoonBellChime();
  say([
    { speaker: 'wren', text: 'One good turn…' },
    { speaker: 'narrator', text: 'Click. Tick. Tock. The pendulum swings — and the noon bell rings over Bellwick!' },
  ], onEnding);
}

// --- Hotspot dispatch --------------------------------------------------------

export function handleHotspotAction(hotspotId, gameState, inventory, context) {
  const { say, changeScene, setWrenPose, showEnding } = context;
  const selected = inventory.selectedId;

  switch (hotspotId) {
    case 'tobin': {
      if (selected === 'acorn') { solveGiveAcornToTobin(gameState, inventory, say); return; }
      if (selected === 'magnet') { say([{ speaker: 'tobin', text: 'Keep the magnet, Wren — you may need it again before noon.' }]); return; }
      if (selected === 'fish') { say([{ speaker: 'tobin', text: 'That fish is spoken for, Wren. The cat has seniority.' }]); return; }
      if (selected === 'key') { say([{ speaker: 'tobin', text: 'Don\'t show me the key — wind the clock with it!' }]); return; }
      if (selected) { say([{ speaker: 'tobin', text: 'Hmm. That won\'t mend a clock, Wren.' }]); return; }
      solveTalkToTobin(gameState, inventory, say);
      return;
    }
    case 'workbench': {
      if (selected === 'acorn') {
        say([{ speaker: 'wren', text: 'The bench has tools, but nothing soft enough to polish with. A cloth would be better.' }]);
        return;
      }
      say([
        { speaker: 'wren', text: 'Tobin\'s workbench: gears, springs, and a teacup going cold. The stopped clock has him rattled.' },
      ]);
      return;
    }
    case 'shelves': {
      say([{ speaker: 'wren', text: 'Jars of screws, spare springs, and two mantel clocks — both stopped at 11:59, like the tower.' }]);
      return;
    }
    case 'wall-clock': {
      say([{ speaker: 'wren', text: gameState.clockWound
        ? 'Ticking away happily at noon. Everything in Bellwick breathes easier.'
        : 'The regulator clock agrees with the tower: 11:59, frozen. Everything waits on the pendulum.' }]);
      return;
    }
    case 'cat': {
      if (selected === 'fish') { solveGiveFishToCat(gameState, inventory, say); return; }
      if (gameState.catMoved && !gameState.hasKey) { solveTakeWindingKey(gameState, inventory, say); return; }
      if (gameState.catMoved) {
        say([{ speaker: 'wren', text: 'She\'s polishing off the fish with great dignity. A fair trade.' }]);
        return;
      }
      if (selected === 'magnet') {
        say([{ speaker: 'wren', text: 'The magnet won\'t move her — she\'s not made of brass. Tobin said she only moves for fish.' }]);
        return;
      }
      say([
        { speaker: 'wren', text: 'Fast asleep on the purple cushion. And… is that a key-shaped lump under her?' },
        { speaker: 'wren', text: 'I shouldn\'t just shove her. There must be a kinder way — Tobin will know.' },
      ]);
      return;
    }
    case 'winding-key': {
      solveTakeWindingKey(gameState, inventory, say);
      return;
    }
    case 'door-market': {
      changeScene('market');
      return;
    }
    case 'fountain': {
      if (selected === 'magnet') {
        if (!gameState.hasMagnet) {
          say([{ speaker: 'wren', text: 'I can see something brass glinting down there… but I can\'t reach it by hand. I need a tool.' }]);
          return;
        }
        setWrenPose('fishing');
        solveFishingPuzzle(gameState, inventory, say);
        return;
      }
      if (selected === 'cloth') {
        say([{ speaker: 'wren', text: 'Wet linen won\'t polish anything. Better to use the cloth on the acorn itself.' }]);
        return;
      }
      if (selected === 'acorn') {
        say([{ speaker: 'wren', text: 'No — the acorn stays OUT of the fountain this time.' }]);
        return;
      }
      if (!gameState.hasMagnet && !gameState.hasAcorn && !gameState.acornFitted) {
        say([
          { speaker: 'wren', text: 'Something brass glints under the water — that must be the acorn! But it\'s too deep to grab.' },
          { speaker: 'wren', text: 'Master Tobin will have an idea. He always does.' },
        ]);
        return;
      }
      say([{ speaker: 'wren', text: 'The fountain sparkles in the late-morning sun. The square feels paused, waiting for noon.' }]);
      return;
    }
    case 'stall': {
      if (selected === 'button') { solveTradeButtonForFish(gameState, inventory, say); return; }
      if (selected === 'magnet') {
        say([{ speaker: 'stallkeeper', text: 'A magnet? My fish are fresh, not magnetic, dear.' }]);
        return;
      }
      if (selected === 'acorn') {
        say([{ speaker: 'stallkeeper', text: 'Lovely brass, but that belongs on a pendulum, not my stall.' }]);
        return;
      }
      if (gameState.hasButton) {
        say([
          { speaker: 'stallkeeper', text: 'Morning, Wren! Fish for lunch? I take coin… or anything brass and shiny.' },
          { speaker: 'wren', text: '(The brass button! I should offer it.)' },
        ]);
        return;
      }
      if (gameState.hasFish || gameState.catMoved) {
        say([{ speaker: 'stallkeeper', text: 'That fish found a good home, I hope. The market bell will ring any minute now!' }]);
        return;
      }
      say([
        { speaker: 'stallkeeper', text: 'Fresh fish! Though with the clock stopped, nobody knows if it\'s lunchtime…' },
        { speaker: 'wren', text: 'I\'m working on that. The clock, I mean.' },
      ]);
      return;
    }
    case 'cloth': {
      solveTakeCloth(gameState, inventory, say);
      return;
    }
    case 'laundry': {
      say([{ speaker: 'wren', text: 'Laundry drying in the breeze. Bellwick smells of soap and warm stone.' }]);
      return;
    }
    case 'tower-path': {
      changeScene('tower');
      return;
    }
    case 'workshop-path': {
      changeScene('workshop');
      return;
    }
    case 'great-clock': {
      if (selected === 'key') {
        setWrenPose('winding');
        solveWindTheClock(gameState, inventory, say, showEnding);
        return;
      }
      if (selected === 'magnet') {
        say([{ speaker: 'wren', text: 'The magnet sticks to the housing with a sad little clink. Not the tool for this.' }]);
        return;
      }
      if (!gameState.acornFitted) {
        say([
          { speaker: 'wren', text: 'The great clock, frozen at 11:59. The pendulum hangs still — its brass acorn is missing.' },
          { speaker: 'wren', text: 'No weight, no swing. No swing, no noon.' },
        ]);
        return;
      }
      say([
        { speaker: 'wren', text: 'The acorn rides the pendulum now. All it needs is winding — the socket is right there.' },
        { speaker: 'wren', text: gameState.hasKey ? 'I have the key. Time to turn it.' : 'If only I had the winding key…' },
      ]);
      return;
    }
    case 'pendulum': {
      if (selected === 'acorn') {
        say([{ speaker: 'wren', text: 'Fitting the acorn is Tobin\'s craft, not mine. I should take it to him.' }]);
        return;
      }
      say([{ speaker: 'wren', text: gameState.acornFitted
        ? 'The pendulum waits, patient as a held breath. One wind and it swings.'
        : 'An empty hook where the brass acorn should hang. That\'s the whole trouble.' }]);
      return;
    }
    case 'view': {
      say([{ speaker: 'wren', text: 'All of Bellwick below: rooftops, the fountain, the market holding its breath. It deserves its noon.' }]);
      return;
    }
    case 'stairs-down': {
      changeScene('market');
      return;
    }
    case 'gears': {
      say([{ speaker: 'wren', text: 'The gear train, oiled and ready. Everything is willing — it just needs the pendulum weighted and wound.' }]);
      return;
    }
    default: {
      say([{ speaker: 'wren', text: 'Hmm. Nothing to do there.' }]);
    }
  }
}

// Item used on a hotspot that has no specific rule: give a kind, useful line.
export function describeUselessItemUse(itemId, gameState) {
  const lines = {
    magnet: 'The magnet clings to nothing useful here. It\'s for fishing brass out of water.',
    acorn: gameState.acornPolished
      ? 'The polished acorn belongs with Tobin, to be fitted to the pendulum.'
      : 'The dirty acorn needs polishing before anyone will fit it.',
    cloth: 'The linen cloth is for polishing the brass acorn.',
    button: 'The brass button is trade goods — the stallkeeper loves brass.',
    fish: 'The fish is for the cat. She only moves for fish, remember?',
    key: 'The winding key fits the great clock in the tower.',
  };
  return lines[itemId] || 'That doesn\'t seem to help here.';
}
