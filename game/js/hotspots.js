// hotspot tables binding verbs to story functions; state lives in npc-memory.js, rendering in scene files.
import { bramGreeting, bramRemembers, bramPosition } from './npc-memory.js';
import { feedGullForKey, tradeButtonForKey, unlockLampRoomDoor, fillLampWithOil, cleanLensWithRag, lightTheLamp, readKeepersLogbook, takeKeepsake, takeLuckyButton, plotShipsCourse } from './puzzles.js';

// Usable hotspots per scene; optional ones get a smaller, dimmer marker.
export function hotspotsFor(scene) {
  return scene === 'lamp' ? lampHotspots : scene === 'end' ? endHotspots : harborHotspots;
}
const harborHotspots = [
  {
    id: 'bram',
    pos: s => { const p = bramPosition(s.memory); return { x: p.hx, y: p.hy, w: p.hw, h: p.hh, walkX: p.walkX }; },
    label: () => 'Talk to Bram',
    act: (s, item, api) => {
      if (item === 'button') return api.say([['Bram', 'That is my lucky button. It does have a fine shine.']]);
      if (item === 'fish') return api.say([['Bram', 'For me? No, Nori. The gull has the sharper eye for that shine.']]);
      if (item) return api.say([['Bram', 'Keep that, cat. You may find a use for it.']]);
      api.sound.purr();
      return api.say(bramGreeting(s.memory));
    },
  },
  {
    id: 'gull', optional: s => s.memory.keyDropped, x: 430, y: 356, w: 96, h: 60, walkX: 430, // treaty done: gull pill recedes behind the key
    label: (s, item) => item === 'button' && !s.memory.keyDropped ? 'Trade Lucky Button'
      : item === 'fish' ? 'Give Fish to Gull' : 'Look at Gull',
    act: (s, item, api) => {
      const m = s.memory;
      if (item === 'button' && !m.keyDropped) return tradeButtonForKey(s, api);
      if (item === 'button') return api.say([['Nori', m.buttonTraded ? 'He already wears the button I traded him. That shine is his now.' : 'He already traded the key for supper. The button stays with me — for luck.']]);
      if (item === 'rag') { m.ragToGull = true;
        return api.say([['Nori', 'He pecks the rag, then turns away. Not the sort of shine that catches his eye.']]); }
      if (item === 'fish') {
        if (m.keyDropped) return api.say([['Nori', 'The treaty is done — the key is already mine. This fish is supper, not diplomacy.']]);
        return feedGullForKey(s, api);
      }
      if (m.buttonTraded) return api.say([['Nori', 'The gull wears Bram’s button like a medal. Our bargain is done.']]);
      if (m.fedGull) return api.say([['Nori', 'He preens like he invented kindness. We are friends now.']]);
      return api.say([['Nori', 'The gull sits on Bram’s key like it is an egg. He is not evil. He is hungry.'], ['Nori', 'He loves something silver. What else here might catch that bright eye?']]);
    },
  },
  {
    id: 'key', x: 492, y: 478, w: 44, h: 30, walkX: 500,
    visible: s => s.memory.keyDropped && !s.memory.gotKey, label: () => 'Take Brass Key',
    act: (s, item, api) => { s.memory.gotKey = true; api.inv.add('key'); api.sound.pickup();
      return api.say([['Nori', 'The brass key, still warm from the gull. The lamp room door will open now.']]); },
  },
  {
    // Deduction: Nori must SEE the glint (sawFish) and know who wants silver first.
    id: 'bucket', optional: s => s.memory.keyDropped, x: 146, y: 444, w: 64, h: 46, walkX: 220, // spent once the treaty is done: pill recedes
    label: s => s.memory.sawFish && s.memory.knowsSilver && !s.memory.keyDropped ? 'Take Fish' : 'Look in Bucket',
    act: (s, item, api) => {
      const m = s.memory;
      if (m.keyDropped) return api.say([['Nori', m.buttonTraded ? 'The treaty is signed in brass; the gull has his button, and this fish can stay.' : 'Empty. One fish was the whole treaty, and it worked.']]);
      if (api.inv.has('fish')) return api.say([['Nori', 'One fish is enough for one gull. Probably.']]);
      if (!m.sawFish) {
        m.sawFish = true;
        return api.say(m.knowsSilver
          ? [['Nori', 'A silver fish glints beneath the bucket’s shadow. That sparkle caught my eye.'],
             ['Nori', 'Silver. “Gull’s eye goes to bright things” — Bram wrote true.']]
          : [['Nori', 'A silver fish glints beneath the bucket’s shadow. That sparkle caught my eye.'],
             ['Nori', 'Who wants something silver? Bram’s logbook may hold the missing thought.']]);
      }
      if (!m.knowsSilver) return api.say([
        ['Nori', 'The fish glints again, silver in the shade. I still wonder who would want it.'],
        ['Nori', 'Bram’s sideways notes might make sense of that shine.'],
      ]);
      api.inv.add('fish'); api.sound.pickup();
      return api.say([['Nori', 'A silver fish, cool from the bucket. Now I know what caught the gull’s eye.']]);
    },
  },
  {
    id: 'oil', optional: s => !s.memory.gotKey, pillDx: 14, x: 886, y: 432, w: 42, h: 50, walkX: 860, // oil matters once the door is next: pill rises then
    visible: s => !s.memory.tookOil, label: () => 'Take Oil Can',
    act: (s, item, api) => { s.memory.tookOil = true; api.inv.add('oil'); api.sound.pickup();
      return api.say([['Nori', 'The oil can. Heavy, sloshing, exactly what a dead lamp wants.']]); },
  },
  {
    id: 'door', pillBelow: true, x: 1012, y: 394, w: 58, h: 80, walkX: 980, // pill under the door: Bram's face on the steps stays clear
    label: (s, item) => item === 'key' ? 'Unlock Lamp Room Door' : s.memory.unlocked ? 'Climb to Lamp Room' : 'Open Lamp Room Door',
    act: (s, item, api) => {
      const m = s.memory;
      if (m.unlocked) {
        api.goScene('lamp', 200);
        return api.say([['Nori', 'Up the winding stairs, past forty years of Bram’s footprints.']]);
      }
      if (item === 'key') return unlockLampRoomDoor(s, api);
      if (api.inv.has('key')) return api.say([['Nori', 'The brass key feels made for this lock.']]);
      m.triedLockedDoor = true;
      return api.say([['Nori', 'Locked fast. The gull guards the key, and his eye keeps finding bright things.']]);
    },
  },
  {
    id: 'lighthouse', optional: true, x: 985, y: 60, w: 100, h: 90, walkX: 900,
    label: () => 'Look at Lighthouse',
    act: (s, item, api) => api.say([['Nori', 'The lamp glass is dark. Somewhere out there a ship is counting on it.'], ['Nori', 'The salt-blind lens catches the last of the dusk.']]),
  },
  {
    id: 'logbook', optional: true, pillDx: -34, x: 742, y: 428, w: 52, h: 40, walkX: 758,
    label: () => 'Read Keeper\'s Logbook', act: (s, item, api) => readKeepersLogbook(s, api),
  },
  {
    id: 'benchDrawer', optional: true, pillBelow: true, x: 780, y: 458, w: 60, h: 38, walkX: 798,
    label: s => s.memory.knowsButton && !s.memory.tookButton && !s.memory.buttonTraded ? 'Take Lucky Button' : 'Open Bench Drawer',
    act: (s, item, api) => {
      const m = s.memory;
      if (!m.knowsButton) { m.drawerEarly = true;
        return api.say([['Nori', 'Cats do not pry in Bram’s drawer without a reason. His logbook on the bench might say what is worth seeking.']]); }
      if (!m.tookButton && !m.buttonTraded) return takeLuckyButton(s, api);
      if (m.buttonTraded) return api.say([['Nori', 'The drawer is empty now. The button rides proudly on a gull.']]);
      return api.say([['Nori', 'Just dust and a curl of old string in the drawer.']]);
    },
  },
];
const lampHotspots = [
  { // Contextual verb: the chart becomes a deduction only after the telescope sighting.
    id: 'chart', x: 800, y: 96, w: 120, h: 96, walkX: 860, optional: true,
    label: s => !s.memory.sawShip ? 'Look at Sea Chart' : s.memory.plottedCourse ? 'Course Plotted' : "Plot the Ship's Course",
    act: (s, item, api) => !s.memory.sawShip ? api.say([['Nori', 'A chart drawer beneath it. Matches sleep where charts sleep.']])
      : s.memory.plottedCourse ? api.say([['Nori', 'Her course is plotted: past the rocks, if the beam reaches her before dawn.']])
      : plotShipsCourse(s, api) },
  {
    id: 'lamp', x: 545, y: 120, w: 230, h: 310, walkX: 520,
    label: (s, item) => item === 'oil' ? 'Fill Lamp with Oil' : item === 'rag' ? 'Clean Lens with Rag' : item === 'matches' ? 'Light the Lamp' : 'Examine Lamp',
    act: (s, item, api) => {
      const m = s.memory;
      if (item === 'oil') return fillLampWithOil(s, api);
      if (item === 'rag') return cleanLensWithRag(s, api);
      if (item === 'matches') return lightTheLamp(s, api);
      if (item === 'fish') { m.fishToLens = true;
        return api.say([['Nori', 'The fish leaves a damp shine on the brass, but the lens stays clouded.']]); }
      if (item === 'button') return api.say([['Nori', 'The button gleams in my paw. This lamp needs something other than luck.']]);
      if (!m.filledLamp) return api.say([['Nori', 'The lamp is dry, and the lens is blurred with salt.']]);
      if (!m.cleanedLens) return api.say([['Nori', 'Oil glimmers in the lamp. The salt haze still softens the glass.']]);
      return api.say([['Nori', 'Oil and clear glass. The dark waits for one small spark.']]);
    },
  },
  {
    id: 'telescope', optional: true, x: 930, y: 240, w: 140, h: 190, walkX: 900,
    label: () => 'Look through Telescope',
    act: (s, item, api) => {
      s.memory.sawShip = true; api.sound.click();
      return api.say([
        ['Nori', 'Through the brass tube: a ship, riding low, turning toward the rocks.'],
        ['Nori', 'Her bell rings twice. She is counting on this light. Hurry, paws.'],
      ]);
    },
  },
  {
    id: 'drawer', x: 1074, y: 374, w: 152, h: 100, walkX: 1030,
    label: s => s.memory.tookMatches ? 'Look in Drawer' : 'Open Drawer',
    act: (s, item, api) => {
      if (!s.memory.tookMatches) {
        s.memory.tookMatches = true; s.memory.matchesFromDrawer = true;
        api.inv.add('matches'); api.sound.pickup();
        return api.say([['Nori', 'Matches, dry and ready. Bram keeps them where the lamp can find them.']]);
      }
      return api.say([['Nori', 'Charts, twine, and spare wicks. No more matches.']]);
    },
  },
  {
    id: 'logbook', optional: true, pillBelow: true, pillDx: 30, x: 418, y: 160, w: 120, h: 64, walkX: 470, // pill under the shelf: clears the checklist panel
    label: () => 'Read Keeper\'s Logbook', act: (s, item, api) => readKeepersLogbook(s, api),
  },
  {
    // Route memories give Nori a personal clue before the dusk view: the fed
    // gull taps toward the telescope; on the trade route Bram calls the veil hint.
    id: 'window', optional: true, x: 86, y: 66, w: 308, h: 228, walkX: 300,
    label: () => 'Look out Window',
    act: (s, item, api) => {
      const m = s.memory;
      if (m.fedGull && !m.sawShip && !m.cleanedLens) return api.say([
        ['Nori', 'Tap-tap. The gull is at the glass, staring past me — at the telescope. Something out there wants looking at.'],
      ]);
      if (m.buttonTraded && !m.cleanedLens) return api.say([
        ['Bram', 'Nori! That glass still wears its salt veil — oil loosens what cloth only smears.'],
        ['Nori', 'Oil, not cloth. I’ll give the lens a proper clean.'],
      ]);
      if (m.cleanedLens && m.tookMatches && m.plottedCourse && !m.litLamp) return api.say([
        ['Bram', 'The chart puts her on the rocks before dawn. Light it now, Nori — she is running out of sea.'], ['Nori', 'I know her course. One spark, before the rocks.']]);
      if (m.cleanedLens && !m.tookMatches) {
        m.tookMatches = true; m.bramThrewMatches = true;
        api.inv.add('matches'); api.sound.pickup();
        return api.say([
          ['Bram', 'Nori! The drawer’s gone stubborn, so I brought a spare.'],
          ['Nori', 'I can hear you below. Toss them up!'],
          ['Bram', 'Catch! Mind the flame, little keeper.'],
          ['Nori', 'Got them. Thank you, Bram.'],
        ]);
      }
      if (m.cleanedLens && m.tookMatches) return api.say([
        ['Bram', 'That lens is shining. You have this, Nori!'],
        ['Nori', 'I can hear you cheering from below.'],
      ]);
      return api.say([
        ['Nori', 'Dusk is draining out of the sky. The sea is turning the colour of slate.'],
        ['Nori', 'Bram’s lantern glows below, a small warm star against the dark.'],
      ]);
    },
  },
  {
    id: 'stairs', x: 26, y: 374, w: 98, h: 100, walkX: 150,
    label: () => 'Go Downstairs',
    act: (s, item, api) => { api.goScene('harbor', 960);
      return api.say([['Nori', 'Down again. The harbor smells of salt and fish and second chances.']]); },
  },
];
const endHotspots = [
  {
    id: 'bram',
    pos: s => { const p = bramPosition(s.memory); return { x: p.hx, y: p.hy, w: p.hw, h: p.hh, walkX: p.walkX }; },
    label: () => 'Talk to Bram',
    act: (s, item, api) => {
      if (s.memory.buttonTraded) return api.say([['Bram', 'He wears my luck now. And wears it proudly, by the look of him.']]);
      return api.say(bramRemembers(s.memory, 'tookButton')
        ? [['Bram', 'That button kept me lucky for forty years. It looks better on you, Nori.']]
        : bramGreeting(s.memory));
    },
  },
  {
    id: 'gull', optional: true, x: 446, y: 356, w: 96, h: 60, walkX: 470, label: () => 'Look at Gull',
    act: (s, item, api) => {
      if (s.memory.buttonTraded) return api.say([['Nori', 'The gull wears the shiny button proudly. A fine medal for a fine friend.']]);
      if (s.memory.fedGull) return api.say([['Nori', 'He preens like he invented kindness. We are friends now.']]);
      return api.say([['Nori', 'The gull watches the bright lamp and the ship beyond. He seems content.']]);
    },
  },
  {
    id: 'ship', x: 240, y: 340, w: 244, h: 122, walkX: 430,
    label: () => 'Watch the Ship',
    act: (s, item, api) => api.say([['Nori', 'She slides past the rocks, bell ringing thanks into the dark. We did that.']]),
  },
  {
    id: 'keepsake', x: 540, y: 466, w: 46, h: 32, walkX: 545,
    visible: s => s.memory.litLamp && !s.memory.keepsakeTaken,
    label: s => s.memory.buttonTraded ? 'Take Silver Scale' : 'Take Bottle Cap',
    act: (s, item, api) => takeKeepsake(s, api),
  },
];
