// npc-memory.js — Keeper Bram remembers everything Nori does; his lines, the logbook, and the ending change with each deed.
// One job: NPC memory — bramRemembers(m, deed) is the single source of truth for remembered deeds.
export function createMemory() {
  return {
    metBram: false, fedGull: false, tookOil: false, gotKey: false,
    unlocked: false, filledLamp: false, cleanedLens: false, tookMatches: false,
    sawShip: false, plottedCourse: false, litLamp: false, talks: 0,
    sawFish: false, readLogbook: false, logbookFinal: false, tookButton: false,
    knowsSilver: false, knowsButton: false, keyDropped: false, buttonTraded: false,
    triedLockedDoor: false, wipedBeforeOil: false, litBeforeClean: false,
    ragToGull: false, fishToLens: false, drawerEarly: false, keepsakeTaken: false,
    bramThrewMatches: false, matchesFromDrawer: false,
  };
}

const rememberedDeeds = {
  fedGull: 'fedGull', gotKey: 'gotKey', unlocked: 'unlocked', sawShip: 'sawShip',
  cleanedLens: 'cleanedLens', litLamp: 'litLamp', tookButton: 'tookButton',
  buttonTraded: 'buttonTraded', keyDropped: 'keyDropped', knowsSilver: 'knowsSilver',
  knowsButton: 'knowsButton', readLogbook: 'readLogbook', keepsakeTaken: 'keepsakeTaken',
  bramThrewMatches: 'bramThrewMatches',
};

// bramRemembers(m, deed) — true when Bram has witnessed (or heard of) the deed.
export function bramRemembers(m, deed) {
  const flag = rememberedDeeds[deed];
  return Boolean(flag && m && m[flag]);
}

// bramPosition(m) — where Bram stands and how he holds himself: by his bench until
// the key is won, then up the lighthouse steps, lantern raised or pointing at the
// bucket that fed the gull. His move is the mid-game reaction the player can see.
export function bramPosition(m) {
  if (m.litLamp) return {
    x: 968, y: 468, walkX: 945, hx: 928, hy: 274, hw: 84, hh: 234, pillDx: -64,
    atStairs: true, pose: 'lanternUp',
  };
  if (m.keyDropped) return {
    x: 968, y: 468, walkX: 945, hx: 928, hy: 274, hw: 84, hh: 234, pillDx: -64,
    atStairs: true, pose: m.buttonTraded ? 'lanternUp' : 'pointBucket',
  };
  return {
    x: 618, y: 500, walkX: 578, hx: 574, hy: 306, hw: 92, hh: 234, pillDx: -60,
    atStairs: false, pose: null,
  };
}

// bramGreeting returns Bram's dialogue for the current memory state — route-aware:
// the fish route and the button-trade route each get their own remembered lines,
// spoken from the lighthouse steps once Bram has climbed up to meet the key.
export function bramGreeting(m) {
  m.talks++;
  if (bramRemembers(m, 'litLamp')) return [
    ['Bram', 'Look at her sweep the water. Forty years I kept that light, Nori.'],
    ['Bram', 'Tonight the cat kept it. I will not forget that.'],
  ];
  if (m.buttonTraded && !m.gotKey) {
    m.metBram = true; m.knowsSilver = true;
    return [
      ['Bram', 'You read my logbook and traded my lucky button instead of chasing him, Nori — and he dropped my key.'],
      ['Bram', 'Take it: the lamp is dry, the glass is salt-blind, and a ship is coming.'],
    ];
  }
  if (m.fedGull && !m.gotKey) {
    m.metBram = true; m.knowsSilver = true;
    return [
      ['Bram', 'You read my logbook, fed the gull from that bucket instead of chasing him, Nori — and he dropped my key.'],
      ['Bram', 'Take it: the lamp is dry, the glass is salt-blind, and a ship is coming.'],
    ];
  }
  if (!m.metBram) {
    m.metBram = true;
    m.knowsSilver = true;
    return [
      ['Bram', 'Nori! The lamp died at dusk, and a ship is due past the rocks. My knees will not climb tonight.'],
      ['Bram', 'The gull loves something silver.'],
      ['Bram', 'I write things down sideways, but true. The logbook is on the bench.'],
    ];
  }
  if (m.gotKey && !m.unlocked) return [
    ['Bram', 'Up you go. I will keep the dark company below.'],
  ];
  if (m.unlocked) return [
    ['Bram', m.sawShip ? 'You saw her yourself through my telescope. She is close now.' : 'A ship is due past the rocks before full dark.'],
    ['Bram', m.fedGull ? 'Your gull friend keeps tapping my window frame, by the way. He watches the water like a second keeper.' : m.buttonTraded ? 'He still wears my button up there. Fair trade, fair weather.' : 'If the drawer fails you, I carry a spare match below.'],
  ];
  if (m.tookButton && !m.buttonTraded) return [
    ['Bram', 'My lucky button has found its way into your paws. It has a fine shine.'],
    ['Bram', 'The gull has a keen eye for bright things.'],
  ];
  return [
    ['Bram', m.fedGull ? 'The gull still watches you. Friends now, eh?' : 'The gull keeps one bright eye on the harbor.'],
    ['Bram', 'And I keep one on the old lamp.'],
  ];
}

// logbookEntry returns the keeper's logbook page for the current deeds — readable on the
// harbor bench from the first minute. The notes are suggestive, never instructions:
// Nori (and the player) must connect bright things, silver, salt and charts themselves.
export function logbookEntry(m) {
  m.readLogbook = true;
  m.knowsSilver = true;
  m.knowsButton = true;
  let entry;
  if (m.litLamp) {
    entry = 'The beam has found the water again. A ship’s bell answered from beyond the rocks.';
  } else if (m.cleanedLens) {
    m.logbookFinal = true;
    entry = 'Clear glass, and oil waiting below it. Matches sleep where charts sleep; or a spare rides in a keeper’s pocket below.';
  } else if (m.filledLamp) {
    entry = 'The lamp has drunk its oil. Salt fog scatters light; cloth alone only smears. The rag remembers the shape of a circle.';
  } else if (m.unlocked) {
    entry = 'The lamp-room door stands open. The oil can waits by the steps; salt has made a veil of the lens.';
  } else if (m.keyDropped) {
    entry = 'A brass glint by the post. Above, the lamp is dry and its glass is salt-blind.';
  } else {
    entry = 'Gull’s eye goes to bright things. The bucket’s catch shines silver when the moon is up. My lucky button rides in the bench drawer. Salt fog scatters light. Oil loosens it; cloth alone only smears. Matches sleep where charts sleep.';
  }
  const noriLine = m.litLamp
    ? 'The beam sweeps the water. Somewhere out there, a bell answers.'
    : m.cleanedLens
      ? 'Clear glass. Somewhere in this tower, matches are tucked away.'
      : m.filledLamp
        ? 'The lamp is ready for oil’s last companion: a careful hand and the rag.'
        : m.unlocked
          ? 'The open door lets the salt air in. That lens has lost its shine.'
          : m.keyDropped
            ? 'A glint near the post, and the dark lamp above. I can see the shape of the work.'
            : 'Bright things… silver, brass. The gull trades in shine. Bram writes sideways, but he writes true.';
  const lines = [['Logbook', entry], ['Nori', noriLine]];
  // The plotted course stays in the book: the danger was deduced, not guessed.
  if (m.plottedCourse) lines.push(['Logbook', 'Nori plotted the ship past the rocks before dawn; the beam must be lit in time.']);
  return lines;
}

// endingRecap builds the final dialogue from every remembered deed — three button
// variants: traded to the gull, kept for luck, or never found.
export function endingRecap(m) {
  const lines = [['Nori', 'The lamp caught. The beam turned, slow and sure, across the black water.']];
  if (m.buttonTraded) {
    lines.push(['Bram', 'You traded my button to the thief instead of chasing him. That is why he gave the key back.']);
    lines.push(['Bram', 'He wears my luck now — fair trade, the light is lit.']);
  } else if (m.fedGull) {
    lines.push(['Bram', 'You fed the thief instead of chasing him. That is why he gave the key back.']);
  }
  if (m.sawShip) lines.push(['Bram', 'You spotted her through the telescope before I even heard her bell.']);
  if (m.plottedCourse) lines.push(['Bram', 'You plotted her course before dawn — she cleared the rocks by a whisker.']);
  if (m.cleanedLens) lines.push(['Bram', 'And you polished that lens till it shone like the day it was cast.']);
  if (!m.buttonTraded && m.tookButton) {
    lines.push(['Bram', 'You carried my lucky button up those stairs, and it brought luck with it. Keep it, Nori.']);
  } else if (!m.buttonTraded) {
    lines.push(['Bram', 'No lucky button tonight — just a cat, a rag, and a stubborn light. Luck enough.']);
  }
  if (!m.keepsakeTaken) lines.push(['Nori', 'Wait — something bright glints on the dock by the gull’s post.']);
  lines.push(['Bram', 'The ship is past the rocks, safe. Forty years, and tonight the cat kept the light.']);
  lines.push(['Nori', 'Somebody had to. Now — about that fish you promised.']);
  return lines;
}
