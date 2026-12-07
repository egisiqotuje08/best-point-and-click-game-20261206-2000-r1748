// story puzzle logic; memory flags live in npc-memory.js; hotspot tables live in hotspots.js.
import { endingRecap, logbookEntry } from './npc-memory.js';

// Two routes past the gull: feedGullForKey (silver fish) or tradeButtonForKey (lucky button); then unlock -> oil -> rag -> light.
export function feedGullForKey(s, api) {
  s.memory.fedGull = true; s.memory.keyDropped = true;
  api.inv.remove('fish'); api.sound.gull(); api.sound.sparkle();
  return api.say([
    ['Nori', 'One silver fish. No chasing, no claws. Just supper.'], ['Gull', 'Kree! …Kree.'],
    ['Nori', 'He dropped something brass by the post. A key, traded fair.'],
  ]);
}
export function tradeButtonForKey(s, api) {
  s.memory.buttonTraded = true; s.memory.keyDropped = true;
  api.inv.remove('button'); api.sound.gull(); api.sound.sparkle();
  return api.say([
    ['Nori', 'A shiny button for you, good gull. Brass for brass — a fair trade.'], ['Gull', 'Kree! A fine bright treasure.'],
    ['Nori', 'He drops the key by the post, then struts off wearing Bram’s luck.'],
  ]);
}
export function unlockLampRoomDoor(s, api) {
  s.memory.unlocked = true; api.sound.unlock();
  return api.say([['Nori', 'The key turns like it remembers the lock. Click. The lamp room is open.']]);
}
export function fillLampWithOil(s, api) {
  const m = s.memory;
  if (m.filledLamp) return api.say([['Nori', 'Already full. One more drop and it would spill.']]);
  m.filledLamp = true; api.inv.remove('oil'); api.sound.pickup();
  return api.say([['Nori', 'Oil in, slow and steady. Now the lens — salt fog would scatter the light.']]);
}
export function cleanLensWithRag(s, api) {
  const m = s.memory;
  if (!m.filledLamp) { m.wipedBeforeOil = true;
    return api.say([['Nori', 'The rag skates over dry salt. Bram’s note comes back to me: “cloth alone only smears.”']]); }
  if (m.cleanedLens) return api.say([['Nori', 'It shines already. I can see my own whiskers in it.']]);
  m.cleanedLens = true; api.sound.sparkle();
  return api.say([['Nori', 'Round and round with the rag. The salt fog lifts — the lens is clear as spring water.']]);
}
export function lightTheLamp(s, api) {
  const m = s.memory;
  if (!m.filledLamp) { m.litBeforeClean = true;
    return api.say([['Nori', 'A dry lamp would swallow the flame. The oil can is still waiting below.']]); }
  if (!m.cleanedLens) { m.litBeforeClean = true;
    return api.say([['Nori', 'A flame behind that salt veil would scatter into the dark.']]); }
  m.litLamp = true; api.sound.ignite(); api.goScene('end', 520);
  return api.say(endingRecap(m));
}
// Suggestive clue entries open both routes, then change per deed.
export function readKeepersLogbook(s, api) { return api.say(logbookEntry(s.memory)); }
// The gull's parting gift and Bram's closing line differ per route.
export function takeKeepsake(s, api) {
  s.memory.keepsakeTaken = true; api.sound.pickup();
  if (s.memory.buttonTraded) {
    api.inv.add('scale');
    return api.say([
      ['Nori', 'A silver scale, left on the dock like a receipt.'],
      ['Bram', 'A silver scale for a silver button. He trades fair to the end, that one.'],
      ['Nori', 'The gull hoards bright things — and pays his debts in shine.'],
    ]);
  }
  api.inv.add('cap');
  return api.say([
    ['Nori', 'A bottle cap, polished bright. The gull’s treasure, offered in thanks.'],
    ['Bram', 'A bottle cap? Ha! He hoards bright things still. Keep it, cat — you earned his respect.'],
    ['Nori', 'Supper for a key, and a cap for luck. Fair harbor arithmetic.'],
  ]);
}
export function takeLuckyButton(s, api) {
  s.memory.tookButton = true; api.inv.add('button'); api.sound.pickup();
  return api.say([['Nori', 'Bram’s lucky button. The gull might trade the key for its shine — or I could keep it for luck.']]);
}

// plotShipsCourse — Nori deduces from chart + telescope that the ship strikes
// the rocks before dawn unless the beam is lit; the deduction arms the urgency.
export function plotShipsCourse(s, api) {
  s.memory.plottedCourse = true;
  api.sound.sparkle();
  return api.say([
    ['Nori', 'The chart matches what I saw through the telescope. She is turning toward the rocks.'],
    ['Nori', 'At this speed she strikes before dawn — unless the beam reaches her in time.'],
  ]);
}
