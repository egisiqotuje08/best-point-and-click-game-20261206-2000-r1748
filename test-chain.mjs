// test-chain.mjs — Node test: both key routes (fish / button trade), 3 ending variants,
// logbook clue deductions, and >=5 in-story failure responses. Target >=32 steps.
// Run: node test-chain.mjs   (exits non-zero on any failed step)
import { hotspotsFor } from './game/js/hotspots.js';
import { createMemory, bramRemembers, logbookEntry, bramPosition, endingRecap } from './game/js/npc-memory.js';
import { drawCatNori, drawKeeperBram, drawGull, drawPayoffBurst } from './game/js/characters.js';
import { paintHarborScene } from './game/js/scene-harbor.js';
import { paintLampRoomScene } from './game/js/scene-lamp.js';
import { paintEndingScene } from './game/js/scene-end.js';
import { SoundBank } from './game/js/audio.js';
import fs from 'node:fs';
import { Inventory, ITEMS, SHORT_NAMES } from './game/js/inventory.js';
import { progressSteps } from './game/js/keeper-notes.js';

let step = 0, fails = 0;
function check(name, cond) {
  step++;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${String(step).padStart(2, '0')} ${name}`);
  if (!cond) fails++;
}

function makeApi(state) {
  const said = [];
  return {
    inv: state.invRef,
    sound: { click() {}, pickup() {}, unlock() {}, gull() {}, ignite() {}, purr() {}, sparkle() {} },
    say: lines => { said.push(lines.map(l => l[1]).join(' ')); return lines; },
    goScene: (scene) => { state.scene = scene; },
    said,
  };
}
function act(state, api, scene, id, item = null) {
  const h = hotspotsFor(scene).find(h => h.id === id);
  if (!h) throw new Error(`hotspot ${id} missing in ${scene}`);
  if (h.visible && !h.visible(state)) throw new Error(`hotspot ${id} not visible`);
  return h.act(state, item, api);
}
function label(state, scene, id, item = null) {
  return hotspotsFor(scene).find(h => h.id === id).label(state, item);
}
function hintHas(api, text) {
  return String(api.said.at(-1) ?? '').toLowerCase().includes(text.toLowerCase());
}
function visible(state, scene, id) {
  const h = hotspotsFor(scene).find(hotspot => hotspot.id === id);
  return !!h && (!h.visible || h.visible(state));
}
function newState(scene = 'harbor') {
  const state = { scene, memory: createMemory(), invRef: new Inventory() };
  return { state, api: makeApi(state) };
}

// --- Memory setup and initial inventory ---
const { state: initial } = newState();
check('start inventory has lantern+rag (2 objects)', initial.invRef.items.join() === 'lantern,rag');
check('createMemory includes all revised progression flags', [
  'knowsSilver', 'knowsButton', 'keyDropped', 'buttonTraded',
  'triedLockedDoor', 'wipedBeforeOil', 'litBeforeClean',
  'ragToGull', 'fishToLens', 'drawerEarly',
].every(key => Object.hasOwn(initial.memory, key)));

// --- Failure responses: each premature action answers in-story and hints the right step ---
const { state: doorFail, api: doorFailApi } = newState();
act(doorFail, doorFailApi, 'harbor', 'door');
check('locked door without key sets triedLockedDoor', doorFail.memory.triedLockedDoor);
check('locked-door hint points at the gull and bright things', hintHas(doorFailApi, 'gull') && hintHas(doorFailApi, 'bright things'));

const { state: gullFail, api: gullFailApi } = newState();
act(gullFail, gullFailApi, 'harbor', 'gull', 'rag');
check('rag on gull sets ragToGull', gullFail.memory.ragToGull);
check('rag-on-gull hint says the rag is not the shine he wants', hintHas(gullFailApi, 'shine'));

const { state: oilFail, api: oilFailApi } = newState('lamp');
act(oilFail, oilFailApi, 'lamp', 'lamp', 'rag');
check('rag before oil sets wipedBeforeOil', oilFail.memory.wipedBeforeOil);
check('rag before oil does not clean the lens', !oilFail.memory.cleanedLens);
check('premature-wiping hint quotes the logbook smear line', hintHas(oilFailApi, 'cloth alone only smears'));

const { state: lightFail, api: lightFailApi } = newState('lamp');
lightFail.memory.filledLamp = true;
lightFail.invRef.add('matches');
act(lightFail, lightFailApi, 'lamp', 'lamp', 'matches');
check('matches before cleaning sets litBeforeClean', lightFail.memory.litBeforeClean);
check('matches before cleaning do not light the lamp', !lightFail.memory.litLamp);
check('premature-lighting hint names the salt veil', hintHas(lightFailApi, 'salt veil'));

const { state: fishFail, api: fishFailApi } = newState('lamp');
fishFail.invRef.add('fish');
act(fishFail, fishFailApi, 'lamp', 'lamp', 'fish');
check('fish on lamp sets fishToLens', fishFail.memory.fishToLens);
check('fish-on-lamp hint says the lens stays clouded', hintHas(fishFailApi, 'lens stays clouded'));

const { state: earlyDrawer, api: earlyDrawerApi } = newState();
act(earlyDrawer, earlyDrawerApi, 'harbor', 'benchDrawer');
check('early bench drawer attempt sets drawerEarly', earlyDrawer.memory.drawerEarly);
check('early bench drawer attempt gives no button', !earlyDrawer.invRef.has('button') && !earlyDrawer.memory.tookButton);
check('early-drawer hint points to the logbook', hintHas(earlyDrawerApi, 'logbook'));

// --- Route A: fish route, button kept for luck, through the ending ---
const { state: routeA, api: apiA } = newState();
check('bucket initially says Look in Bucket', label(routeA, 'harbor', 'bucket') === 'Look in Bucket');
act(routeA, apiA, 'harbor', 'bucket');
check('looking before the silver deduction sets sawFish', routeA.memory.sawFish);
check('first bucket look does not give fish', !routeA.invRef.has('fish'));
check('first bucket hint points to the logbook', hintHas(apiA, 'logbook'));

act(routeA, apiA, 'harbor', 'bram');
check('Bram first talk sets knowsSilver', routeA.memory.knowsSilver);
check('bucket changes to Take Fish after the deduction', label(routeA, 'harbor', 'bucket') === 'Take Fish');
act(routeA, apiA, 'harbor', 'bucket');
check('bucket gives fish after the deduction', routeA.invRef.has('fish'));

act(routeA, apiA, 'harbor', 'logbook');
check('logbook teaches the lucky-button deduction', routeA.memory.knowsButton);
check('logbook entry mentions the bench drawer', hintHas(apiA, 'bench drawer'));
check('logbook entry says oil loosens the salt fog', hintHas(apiA, 'Oil loosens it'));
check('bench drawer offers Take Lucky Button', label(routeA, 'harbor', 'benchDrawer') === 'Take Lucky Button');
act(routeA, apiA, 'harbor', 'benchDrawer');
check('Route A takes the button at the harbor bench', routeA.memory.tookButton && routeA.invRef.has('button'));
act(routeA, apiA, 'harbor', 'bram');
check('Bram greeting reacts to the button in Nori\'s paws', hintHas(apiA, 'lucky button'));

act(routeA, apiA, 'harbor', 'gull', 'fish');
check('fish route feeds the gull and drops the key', routeA.memory.fedGull && routeA.memory.keyDropped);
check('fish is consumed and the key becomes visible', !routeA.invRef.has('fish') && visible(routeA, 'harbor', 'key'));
check('kept button remains in inventory after feeding the gull', routeA.invRef.has('button'));
act(routeA, apiA, 'harbor', 'bram');
check('Bram at the stairs remembers the bucket fed the gull', apiA.said.at(-1).includes('instead of chasing him'));

act(routeA, apiA, 'harbor', 'key');
check('Route A takes the brass key', routeA.memory.gotKey && routeA.invRef.has('key'));
act(routeA, apiA, 'harbor', 'oil');
check('Route A takes the oil', routeA.memory.tookOil && routeA.invRef.has('oil'));
act(routeA, apiA, 'harbor', 'door', 'key');
check('Route A unlocks the lamp-room door', routeA.memory.unlocked);
act(routeA, apiA, 'harbor', 'door');
check('Route A climbs into the lamp room', routeA.scene === 'lamp');
act(routeA, apiA, 'lamp', 'telescope');
check('telescope sets sawShip', routeA.memory.sawShip);
act(routeA, apiA, 'lamp', 'lamp', 'oil');
check('Route A fills the lamp and consumes the oil', routeA.memory.filledLamp && !routeA.invRef.has('oil'));
act(routeA, apiA, 'lamp', 'lamp', 'rag');
check('Route A cleans the lens', routeA.memory.cleanedLens);
act(routeA, apiA, 'lamp', 'drawer');
check('lamp drawer gives matches only', routeA.memory.tookMatches && routeA.invRef.has('matches'));
check('lamp drawer never offers Take Lucky Button', label(routeA, 'lamp', 'drawer') !== 'Take Lucky Button');
act(routeA, apiA, 'lamp', 'lamp', 'matches');
check('Route A lights the lamp and reaches the ending', routeA.memory.litLamp && routeA.scene === 'end');
check('Route A ending says past the rocks, safe', apiA.said.at(-1).includes('past the rocks, safe'));
check('kept-button ending recap mentions brought luck', apiA.said.at(-1).includes('brought luck'));
check('Route A keeps the button through the ending', routeA.invRef.has('button'));
check('Bram remembers Route A fed the gull and lit the lamp',
  bramRemembers(routeA.memory, 'fedGull') && bramRemembers(routeA.memory, 'litLamp'));

// --- Route B: logbook first, trade button for key, then complete the lamp chain ---
const { state: routeB, api: apiB } = newState();
act(routeB, apiB, 'harbor', 'logbook');
const firstLogbookEntry = apiB.said.at(-1);
check('Route B reads the logbook as its first action', routeB.memory.knowsSilver && routeB.memory.knowsButton);
check('logbook alone does not reveal the fish: bucket still says Look in Bucket',
  !routeB.memory.metBram && label(routeB, 'harbor', 'bucket') === 'Look in Bucket');
check('Route B logbook entry mentions the bench drawer and oil loosening salt',
  firstLogbookEntry.includes('bench drawer') && firstLogbookEntry.includes('Oil loosens it'));
act(routeB, apiB, 'harbor', 'bucket');
check('seeing the glint after the logbook makes the bucket offer Take Fish',
  routeB.memory.sawFish && label(routeB, 'harbor', 'bucket') === 'Take Fish');

check('Route B bench drawer offers Take Lucky Button', label(routeB, 'harbor', 'benchDrawer') === 'Take Lucky Button');
act(routeB, apiB, 'harbor', 'benchDrawer');
check('Route B takes the lucky button', routeB.memory.tookButton && routeB.invRef.has('button'));
check('gull offers Trade Lucky Button', label(routeB, 'harbor', 'gull', 'button') === 'Trade Lucky Button');
act(routeB, apiB, 'harbor', 'gull', 'button');
check('button trade sets buttonTraded and keyDropped', routeB.memory.buttonTraded && routeB.memory.keyDropped);
check('trade consumes button and makes the key visible',
  !routeB.invRef.has('button') && visible(routeB, 'harbor', 'key'));
check('fish route untouched on trade route', !routeB.memory.fedGull);
act(routeB, apiB, 'harbor', 'logbook');
const postKeyLogbookEntry = apiB.said.at(-1);
check('logbook entry changes after keyDropped (revisiting rewards re-reading)', firstLogbookEntry !== postKeyLogbookEntry);

act(routeB, apiB, 'harbor', 'bram');
check('Bram greeting after trade mentions his luck and the key when key is untaken',
  !routeB.memory.gotKey &&
  apiB.said.at(-1).toLowerCase().includes('luck') &&
  apiB.said.at(-1).toLowerCase().includes('key'));

act(routeB, apiB, 'harbor', 'key');
check('Route B takes the traded-for key', routeB.memory.gotKey && routeB.invRef.has('key'));
act(routeB, apiB, 'harbor', 'oil');
check('Route B takes the oil', routeB.memory.tookOil && routeB.invRef.has('oil'));
act(routeB, apiB, 'harbor', 'door', 'key');
check('Route B unlocks the lamp-room door', routeB.memory.unlocked);
act(routeB, apiB, 'harbor', 'door');
check('Route B climbs into the lamp room', routeB.scene === 'lamp');
act(routeB, apiB, 'lamp', 'telescope');
check('Route B sees the ship through the telescope', routeB.memory.sawShip);
act(routeB, apiB, 'lamp', 'lamp', 'oil');
check('Route B fills the lamp', routeB.memory.filledLamp && !routeB.invRef.has('oil'));
act(routeB, apiB, 'lamp', 'lamp', 'rag');
check('Route B cleans the lens before lighting', routeB.memory.cleanedLens);
act(routeB, apiB, 'lamp', 'drawer');
check('Route B gets matches from the lamp drawer', routeB.memory.tookMatches && routeB.invRef.has('matches'));
check('Route B lamp drawer does not offer the lucky button', label(routeB, 'lamp', 'drawer') !== 'Take Lucky Button');
act(routeB, apiB, 'lamp', 'lamp', 'matches');
check('Route B lights the lamp and reaches the ending', routeB.memory.litLamp && routeB.scene === 'end');
check('traded-button ending says past the rocks, safe', apiB.said.at(-1).includes('past the rocks, safe'));
check('traded-button ending recap mentions He wears my luck now', apiB.said.at(-1).includes('He wears my luck now'));
check('traded-button ending recap calls it a fair trade', apiB.said.at(-1).includes('fair trade'));
check('Bram remembers the button trade', bramRemembers(routeB.memory, 'buttonTraded'));

// --- Route C: fish route, never find the lucky button, complete the ending ---
const { state: routeC, api: apiC } = newState();
act(routeC, apiC, 'harbor', 'bucket');
check('Route C finds the bucket clue before talking to Bram', routeC.memory.sawFish && !routeC.invRef.has('fish'));
act(routeC, apiC, 'harbor', 'bram');
check('Route C learns about silver from Bram', routeC.memory.knowsSilver);
act(routeC, apiC, 'harbor', 'bucket');
check('Route C takes the fish', routeC.invRef.has('fish'));
act(routeC, apiC, 'harbor', 'gull', 'fish');
check('Route C feeds the gull and gets the key route', routeC.memory.fedGull && routeC.memory.keyDropped);
act(routeC, apiC, 'harbor', 'key');
check('Route C takes the key', routeC.memory.gotKey && routeC.invRef.has('key'));
act(routeC, apiC, 'harbor', 'oil');
check('Route C takes the oil', routeC.memory.tookOil && routeC.invRef.has('oil'));
act(routeC, apiC, 'harbor', 'door', 'key');
check('Route C unlocks the lamp-room door', routeC.memory.unlocked);
act(routeC, apiC, 'harbor', 'door');
check('Route C climbs into the lamp room', routeC.scene === 'lamp');
act(routeC, apiC, 'lamp', 'telescope');
check('Route C sees the ship', routeC.memory.sawShip);
act(routeC, apiC, 'lamp', 'lamp', 'oil');
check('Route C fills the lamp', routeC.memory.filledLamp && !routeC.invRef.has('oil'));
act(routeC, apiC, 'lamp', 'lamp', 'rag');
check('Route C cleans the lens', routeC.memory.cleanedLens);
act(routeC, apiC, 'lamp', 'drawer');
check('Route C takes matches', routeC.memory.tookMatches && routeC.invRef.has('matches'));
act(routeC, apiC, 'lamp', 'lamp', 'matches');
check('Route C lights the lamp and reaches the ending', routeC.memory.litLamp && routeC.scene === 'end');
check('never-found ending says past the rocks, safe', apiC.said.at(-1).includes('past the rocks, safe'));
check('never-found ending recap says No lucky button', apiC.said.at(-1).includes('No lucky button'));
check('Route C never took or traded the button', !routeC.memory.tookButton && !routeC.memory.buttonTraded);

// --- r4: logbook clue text, staged-failure equivalence, route keepsakes ---
const firstEntryText = logbookEntry(createMemory())[0][1];
check('first logbook entry says the gull eye goes to bright things', firstEntryText.includes('eye goes to bright things'));
check('first logbook entry says the bucket catch shines silver', firstEntryText.includes('shines silver when the moon is up'));
check('first logbook entry names the bench drawer button', firstEntryText.includes('bench drawer'));
check('keepsake items exist with readable names',
  ITEMS.scale.name === 'Silver Scale' && ITEMS.cap.name === 'Bottle Cap');
check('keepsake verbs name the collectibles',
  ITEMS.scale.verb === 'Look at Silver Scale' && ITEMS.cap.verb === 'Look at Bottle Cap');

const { state: failShot, api: failShotApi } = newState('lamp');
Object.assign(failShot.memory, { unlocked: true, gotKey: true, tookOil: true });
failShot.invRef.add('key'); failShot.invRef.add('oil'); failShot.invRef.selected = 'rag';
act(failShot, failShotApi, 'lamp', 'lamp', 'rag');
check('fail staging action sets wipedBeforeOil from the real act', failShot.memory.wipedBeforeOil);
check('fail dialogue quotes cloth alone only smears', hintHas(failShotApi, 'cloth alone only smears'));
check('fail action leaves the lens uncleaned and lamp dry', !failShot.memory.cleanedLens && !failShot.memory.filledLamp);

check('ending recap points at the unclaimed dock glint', apiB.said.some(s => s.includes('glints on the dock')));
check('trade-route keepsake is visible in the ending', visible(routeB, 'end', 'keepsake'));
check('trade-route keepsake label is Take Silver Scale', label(routeB, 'end', 'keepsake') === 'Take Silver Scale');
act(routeB, apiB, 'end', 'keepsake');
check('trade route takes the Silver Scale into inventory', routeB.memory.keepsakeTaken && routeB.invRef.has('scale'));
check('trade keepsake Bram line: trades fair to the end', hintHas(apiB, 'trades fair to the end'));
const tradeBramLine = apiB.said.at(-1);
check('keepsake hotspot hides after taking the scale', !visible(routeB, 'end', 'keepsake'));
check('Bram remembers the keepsake was taken', bramRemembers(routeB.memory, 'keepsakeTaken'));

check('fish-route keepsake label is Take Bottle Cap', label(routeA, 'end', 'keepsake') === 'Take Bottle Cap');
act(routeA, apiA, 'end', 'keepsake');
check('fish route takes the Bottle Cap into inventory', routeA.memory.keepsakeTaken && routeA.invRef.has('cap'));
check('fish keepsake Bram line: hoards bright things still', hintHas(apiA, 'hoards bright things still'));
check('Bram closing lines differ per route', tradeBramLine !== apiA.said.at(-1));
check('fish route never gains the scale, trade route never gains the cap',
  !routeA.invRef.has('scale') && !routeB.invRef.has('cap'));

// --- r5: suggestive logbook, Bram's stairs move, window matches route, payoffs ---
const r5Log = JSON.stringify(logbookEntry(createMemory()));
check('r5 logbook names the gull bright-things eye', r5Log.includes('eye goes to bright things'));
check('r5 logbook says oil loosens it', r5Log.includes('Oil loosens it'));
check('r5 logbook places matches with the charts', r5Log.includes('Matches sleep where charts sleep'));
check('r5 logbook avoids the old oil-first instruction', !/oil first/i.test(r5Log));
check('r5 logbook avoids telling Nori to strike a match', !/Strike a match/i.test(r5Log));

const { state: bucketState, api: bucketApi } = newState();
act(bucketState, bucketApi, 'harbor', 'logbook');
check('r5 logbook can be read before searching the bucket', bucketState.memory.readLogbook);
check('r5 bucket still offers a look after the logbook', label(bucketState, 'harbor', 'bucket') === 'Look in Bucket');
act(bucketState, bucketApi, 'harbor', 'bucket');
check('r5 first bucket search spots the fish', bucketState.memory.sawFish);
check('r5 first bucket search leaves the fish untaken', !bucketState.invRef.has('fish'));
check('r5 bucket then offers the fish', label(bucketState, 'harbor', 'bucket') === 'Take Fish');
act(bucketState, bucketApi, 'harbor', 'bucket');
check('r5 second bucket action takes the fish', bucketState.invRef.has('fish'));

const { state: fishPose } = newState();
check('r5 Bram starts at his bench post', !bramPosition(fishPose.memory).atStairs && bramPosition(fishPose.memory).x === 618); // r13: bench post shifted left so the logbook pill clears his face
fishPose.memory.fedGull = true; fishPose.memory.keyDropped = true;
const fishBram = bramPosition(fishPose.memory);
check('r5 winning the key moves Bram to the stairs', fishBram.atStairs && fishBram.x === 968);
check('r5 fish route has Bram point toward the bucket', fishBram.pose === 'pointBucket');
const { state: tradePose } = newState();
tradePose.memory.tookButton = true; tradePose.memory.buttonTraded = true; tradePose.memory.keyDropped = true;
check('r5 button trade gives Bram the lantern-up pose', bramPosition(tradePose.memory).pose === 'lanternUp');

const fishStairs = newState(), tradeStairs = newState();
fishStairs.state.memory.fedGull = true; fishStairs.state.memory.keyDropped = true;
tradeStairs.state.memory.tookButton = true; tradeStairs.state.memory.buttonTraded = true; tradeStairs.state.memory.keyDropped = true;
act(fishStairs.state, fishStairs.api, 'harbor', 'bram');
act(tradeStairs.state, tradeStairs.api, 'harbor', 'bram');
check('r5 fish-route stairs dialogue remembers the bucket', hintHas(fishStairs.api, 'bucket'));
check('r5 trade-route stairs dialogue mentions lantern or luck',
  hintHas(tradeStairs.api, 'lantern') || hintHas(tradeStairs.api, 'luck'));

// Route D: fish route, then Bram's thrown matches at the window instead of the drawer.
const { state: routeD, api: routeDApi } = newState();
act(routeD, routeDApi, 'harbor', 'logbook');
act(routeD, routeDApi, 'harbor', 'bucket');
act(routeD, routeDApi, 'harbor', 'bucket');
act(routeD, routeDApi, 'harbor', 'gull', 'fish');
act(routeD, routeDApi, 'harbor', 'key');
act(routeD, routeDApi, 'harbor', 'oil');
act(routeD, routeDApi, 'harbor', 'door', 'key');
act(routeD, routeDApi, 'harbor', 'door');
check('r5 Route D reaches the lamp room', routeD.scene === 'lamp');
act(routeD, routeDApi, 'lamp', 'window');
check('r5 window gives no matches before the lens is clean', !routeD.invRef.has('matches') && !routeD.memory.bramThrewMatches);
act(routeD, routeDApi, 'lamp', 'lamp', 'oil');
act(routeD, routeDApi, 'lamp', 'lamp', 'rag');
check('r5 rag cleans the oiled lens on Route D', routeD.memory.cleanedLens);
act(routeD, routeDApi, 'lamp', 'window');
check('r5 clean window yields Bram thrown matches', routeD.invRef.has('matches'));
check('r5 window route records Bram threw the matches', routeD.memory.bramThrewMatches);
check('r5 window route did not use the drawer', !routeD.memory.matchesFromDrawer);
check('r5 Bram remembers throwing the matches', bramRemembers(routeD.memory, 'bramThrewMatches'));
act(routeD, routeDApi, 'lamp', 'lamp', 'matches');
check('r5 Route D lights the lamp and reaches the ending', routeD.memory.litLamp && routeD.scene === 'end');
check('r5 drawer route still records its matches source', routeA.memory.matchesFromDrawer && !routeA.memory.bramThrewMatches);

// Painters run against a forgiving canvas stub so pose and payoff branches stay safe.
function stubCanvas() {
  const gradient = { addColorStop() {} };
  return new Proxy({}, {
    get(target, key) {
      if (key === 'measureText') return () => ({ width: 80 });
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => gradient;
      if (!(key in target)) target[key] = () => {};
      return target[key];
    },
    set(target, key, value) { target[key] = value; return true; },
  });
}
function paintsOk(fn) { try { fn(); return true; } catch { return false; } }
check('r5 cat painter runs against a stub context', paintsOk(() => drawCatNori(stubCanvas(), 0, 0, 1, 1.5, true)));
check('r5 Bram painter runs in his default pose', paintsOk(() => drawKeeperBram(stubCanvas(), 0, 0, 0, null)));
check('r5 Bram painter runs in point-bucket pose', paintsOk(() => drawKeeperBram(stubCanvas(), 0, 0, 0, 'pointBucket')));
check('r5 Bram painter runs in lantern-up pose', paintsOk(() => drawKeeperBram(stubCanvas(), 0, 0, 0, 'lanternUp')));
check('r5 gull painter runs without a button', paintsOk(() => drawGull(stubCanvas(), 0, 0, 0, false, false)));
check('r5 gull painter runs with a button', paintsOk(() => drawGull(stubCanvas(), 0, 0, 0, true, true)));
check('r5 feather payoff burst paints without throwing', paintsOk(() => drawPayoffBurst(stubCanvas(), 20, 30, 1, 'feather')));
check('r5 button payoff burst paints without throwing', paintsOk(() => drawPayoffBurst(stubCanvas(), 20, 30, 1, 'button')));

function payoffState(scene, flags) {
  const { state } = newState(scene);
  Object.assign(state.memory, flags);
  state.catX = 520; state.catDir = 1; state.walkPhase = 1; state.walking = false;
  return state;
}
check('r5 harbor fish-route key payoff paints', paintsOk(() => paintHarborScene(stubCanvas(), payoffState('harbor', { keyDropped: true, gotKey: false, buttonTraded: false }), 1.25)));
check('r5 harbor trade-route key payoff paints', paintsOk(() => paintHarborScene(stubCanvas(), payoffState('harbor', { keyDropped: true, gotKey: false, buttonTraded: true }), 1.25)));
check('r5 lamp cleaned-lens thrown-matches state paints', paintsOk(() => paintLampRoomScene(stubCanvas(), payoffState('lamp', { cleanedLens: true, bramThrewMatches: true }), 1.25)));
check('r5 ending fish-route keepsake paints', paintsOk(() => paintEndingScene(stubCanvas(), payoffState('end', { litLamp: true, buttonTraded: false }), 1.25)));
check('r5 ending trade-route keepsake paints', paintsOk(() => paintEndingScene(stubCanvas(), payoffState('end', { litLamp: true, buttonTraded: true }), 1.25)));

const bank = new SoundBank();
check('r5 SoundBank exposes the sparkle payoff cue', typeof bank.sparkle === 'function');
const audioSource = fs.readFileSync(new URL('./game/js/audio.js', import.meta.url), 'utf8');
const toneCalls = [...audioSource.matchAll(/this\.tone\(([^;\n]*?)\)/g)];
const gainsQuiet = toneCalls.length > 0 && toneCalls.every(match => {
  const gain = Number((match[1].split(',')[3] || '0.06').trim());
  return Number.isFinite(gain) && gain <= 0.06;
});
check('r5 audio tone-call gains stay at or below 0.06', gainsQuiet);

const { state: doneState, api: doneApi } = newState('lamp');
Object.assign(doneState.memory, {
  metBram: true, readLogbook: true, knowsSilver: true, knowsButton: true,
  fedGull: true, keyDropped: true, gotKey: true, unlocked: true,
  tookOil: true, filledLamp: true, cleanedLens: true, bramThrewMatches: true,
  tookMatches: true, sawShip: true, buttonTraded: false,
});
doneState.invRef.items = ['lantern', 'rag', 'key', 'matches'];
doneState.invRef.selected = 'matches';
check('r5 done-shot state labels the matches action Light the Lamp',
  label(doneState, 'lamp', 'lamp', 'matches') === 'Light the Lamp');
act(doneState, doneApi, 'lamp', 'lamp', 'matches');
check('r5 done-shot matches action reaches the ending scene', doneState.scene === 'end');

// --- r6: key-shot milestone, cover bucket affordance, focal painters ---
const { state: keyShot, api: keyShotApi } = newState();
Object.assign(keyShot.memory, { metBram: true, readLogbook: true, knowsSilver: true, knowsButton: true, sawFish: true, tookButton: true, fedGull: true, keyDropped: true });
check('r6 key-shot state shows the key hotspot', visible(keyShot, 'harbor', 'key'));
check('r6 key-shot names the brass key', label(keyShot, 'harbor', 'key') === 'Take Brass Key');
const keyPose = bramPosition(keyShot.memory);
check('r6 key-shot puts Bram at the stairs pointing at the bucket', keyPose.atStairs && keyPose.pose === 'pointBucket' && keyPose.x === 968);
act(keyShot, keyShotApi, 'harbor', 'key');
check('r6 taking the key records the win', keyShot.memory.gotKey && keyShot.invRef.has('key'));
check('r6 key hotspot hides after taking', !visible(keyShot, 'harbor', 'key'));

const { state: startShot } = newState();
Object.assign(startShot.memory, { metBram: true, readLogbook: true, knowsSilver: true, knowsButton: true });
check('r6 start-shot bucket still invites a look before the glint is seen', label(startShot, 'harbor', 'bucket') === 'Look in Bucket');
check('r6 start-shot Bram still at his bench post', !bramPosition(startShot.memory).atStairs);

check('r6 lamp painter with lens halo runs on a stub canvas',
  paintsOk(() => paintLampRoomScene(stubCanvas(), payoffState('lamp', { cleanedLens: true, bramThrewMatches: true }), 1.2)));
check('r6 ending painter with beam sparkles runs on a stub canvas',
  paintsOk(() => paintEndingScene(stubCanvas(), payoffState('end', { litLamp: true, buttonTraded: true }), 1.2)));

// --- r7: route memories change later hints, greetings and the lamp-room scene ---
const { state: fishWindow, api: fishWindowApi } = newState('lamp');
Object.assign(fishWindow.memory, { fedGull: true, keyDropped: true, gotKey: true, unlocked: true });
act(fishWindow, fishWindowApi, 'lamp', 'window');
check('r7 fish-route window hint mentions the telescope', hintHas(fishWindowApi, 'telescope'));
check('r7 fish-route window hint does not reveal the ship', !fishWindow.memory.sawShip);
check('r7 fish-route window hint omits the trade-route salt-veil clue', !hintHas(fishWindowApi, 'salt veil'));

const { state: tradeWindow, api: tradeWindowApi } = newState('lamp');
Object.assign(tradeWindow.memory, { buttonTraded: true, keyDropped: true, gotKey: true, unlocked: true });
act(tradeWindow, tradeWindowApi, 'lamp', 'window');
check('r7 trade-route window hint mentions the salt veil', hintHas(tradeWindowApi, 'salt veil'));
check('r7 trade-route window hint omits the fish-route telescope clue', !hintHas(tradeWindowApi, 'telescope'));

const { state: fishBramR7, api: fishBramR7Api } = newState();
Object.assign(fishBramR7.memory, { metBram: true, unlocked: true, gotKey: true, keyDropped: true, fedGull: true });
act(fishBramR7, fishBramR7Api, 'harbor', 'bram');
check('r7 unlocked Bram remembers the fed gull at his window frame', hintHas(fishBramR7Api, 'window frame'));

const { state: tradeBramR7, api: tradeBramR7Api } = newState();
Object.assign(tradeBramR7.memory, { metBram: true, unlocked: true, gotKey: true, keyDropped: true, buttonTraded: true });
act(tradeBramR7, tradeBramR7Api, 'harbor', 'bram');
check('r7 unlocked Bram remembers his traded button', hintHas(tradeBramR7Api, 'my button'));
check('r7 Bram unlocked lines differ per route', fishBramR7Api.said.at(-1) !== tradeBramR7Api.said.at(-1));

check('r7 lamp painter with the fed gull on the sill runs on a stub canvas',
  paintsOk(() => paintLampRoomScene(stubCanvas(), payoffState('lamp', { fedGull: true, cleanedLens: true, bramThrewMatches: true }), 1.2)));
check('r7 puzzles.js stays under 130 lines',
  fs.readFileSync(new URL('./game/js/puzzles.js', import.meta.url), 'utf8').split('\n').length < 130);
check('r7 hotspots.js stays under 240 lines',
  fs.readFileSync(new URL('./game/js/hotspots.js', import.meta.url), 'utf8').split('\n').length < 240);
check('r7 harbor bucket label remains correct', label(newState().state, 'harbor', 'bucket') === 'Look in Bucket');
check('r7 lamp lamp label remains correct', label(newState('lamp').state, 'lamp', 'lamp') === 'Examine Lamp');

// --- r8: click ripple arrival cue, quieter optional pills (source-text checks) ---
const mainSource = fs.readFileSync(new URL('./game/js/main.js', import.meta.url), 'utf8');
check('r8 [source-text] ripple state is initialized', mainSource.includes('clickRipple: null'));
check('r8 [source-text] ripple ages and clears after 0.35s',
  mainSource.includes('state.clickRipple.age += dt') && mainSource.includes('state.clickRipple = null'));
const paintKitSource = fs.readFileSync(new URL('./game/js/paint-kit.js', import.meta.url), 'utf8');
check('r8 [source-text] ripple painter is defined in paint-kit and called in frame',
  paintKitSource.includes('export function drawClickRipple(ctx, ripple)') && mainSource.includes('drawClickRipple(ctx, state.clickRipple);'));
check('r8 [source-text] optional pills use the quieter 0.68 fill', mainSource.includes('rgba(8,18,34,0.68)'));
check('r8 [source-text] key shot stages the ripple at the key',
  mainSource.includes('state.clickRipple = { x: 514, y: 493, age: 0.12 }'));
const { state: keyShot8 } = newState();
Object.assign(keyShot8.memory, { fedGull: true, keyDropped: true, sawFish: true });
check('r8 key-shot state still offers Take Brass Key', label(keyShot8, 'harbor', 'key') === 'Take Brass Key');
check('r8 harbor painter still runs after ripple changes',
  paintsOk(() => paintHarborScene(stubCanvas(), payoffState('harbor', { keyDropped: true }), 1.2)));

// --- r9: Plot the Ship's Course deduction chain ---
const chartH = hotspotsFor('lamp').find(h => h.id === 'chart');
check('r9 chart hotspot exists', !!chartH);
const { state: chartS, api: chartApi } = newState();
check('r9 chart label before sighting', chartH.label(chartS, null) === 'Look at Sea Chart');
chartS.memory.sawShip = true;
check('r9 chart label after sighting', chartH.label(chartS, null) === "Plot the Ship's Course");
chartH.act(chartS, null, chartApi);
check('r9 plotting sets plottedCourse', chartS.memory.plottedCourse === true);
check('r9 chart label after plotting', chartH.label(chartS, null) === 'Course Plotted');
const { state: urgS, api: urgApi } = newState();
Object.assign(urgS.memory, { cleanedLens: true, tookMatches: true, plottedCourse: true, sawShip: true });
const urgLines = act(urgS, urgApi, 'lamp', 'window');
check('r9 window urgency after plotted+matches', urgLines.some(l => l[1].includes('rocks before dawn')));
const { state: noUrgS, api: noUrgApi } = newState();
Object.assign(noUrgS.memory, { cleanedLens: true, tookMatches: true, plottedCourse: false });
const noUrgLines = act(noUrgS, noUrgApi, 'lamp', 'window');
check('r9 no urgency without plotting', !noUrgLines.some(l => l[1].includes('rocks before dawn')));
check('r9 logbook plotted line only when plotted',
  logbookEntry({ ...createMemory(), plottedCourse: true }).some(l => l[1].includes('plotted the ship')) &&
  !logbookEntry(createMemory()).some(l => l[1].includes('plotted the ship')));
check('r9 ending recap plotted sentence',
  endingRecap({ ...createMemory(), plottedCourse: true, litLamp: true }).some(l => l[1].includes('plotted her course')));
check('r9 end painter runs with plottedCourse',
  paintsOk(() => paintEndingScene(stubCanvas(), payoffState('end', { plottedCourse: true, litLamp: true }), 1.2)));

// --- r10: plotted pencil course, controls cue ---
check('r10 lamp painter runs with plottedCourse',
  paintsOk(() => paintLampRoomScene(stubCanvas(), payoffState('lamp', { plottedCourse: true, sawShip: true }), 1.2)));
const lampSource10 = fs.readFileSync(new URL('./game/js/scene-lamp.js', import.meta.url), 'utf8');
check('r10 [source-text] pencil course guarded on plottedCourse', lampSource10.includes('s.memory.plottedCourse'));
const invSource10 = fs.readFileSync(new URL('./game/js/inventory.js', import.meta.url), 'utf8');
check('r10 [source-text] controls cue present', invSource10.includes('Click a verb pill — Nori walks there'));
const { state: doneS10 } = newState();
Object.assign(doneS10.memory, { sawShip: true, plottedCourse: true, cleanedLens: true, tookMatches: true });
check('r10 done-shot chart label is Course Plotted',
  hotspotsFor('lamp').find(h => h.id === 'chart').label(doneS10, null) === 'Course Plotted');

// --- r11: one label per verb (hovered pill yields to cursor chip), pillDx anti-overlap, moonlit ship rim ---
const mainSource11 = fs.readFileSync(new URL('./game/js/main.js', import.meta.url), 'utf8');
check('r11 [source-text] hovered pill yields to cursor chip', mainSource11.includes('hover !== h'));
check('r11 [source-text] pillDx offset supported', mainSource11.includes('g.pillDx'));
const harborHs11 = hotspotsFor('harbor');
check('r11 logbook pill nudged left, oil pill nudged right',
  harborHs11.find(h => h.id === 'logbook').pillDx < 0 && harborHs11.find(h => h.id === 'oil').pillDx > 0);
check('r11 end painter runs with plottedCourse (ship rim)', paintsOk(() => paintEndingScene(stubCanvas(), payoffState('end', { plottedCourse: true, litLamp: true }), 2.5)));

// --- r12: objective states the goal without leaking the solution; chart scaled for small frames ---
const mainSource12 = fs.readFileSync(new URL('./game/js/main.js', import.meta.url), 'utf8');
check('r12 [source-text] opening goal leaks no solution', !mainSource12.includes('trades for shine') && mainSource12.includes('get the brass key back from the gull'));
const lampSource12 = fs.readFileSync(new URL('./game/js/scene-lamp.js', import.meta.url), 'utf8');
check('r12 [source-text] chart scaled up for sheet legibility', lampSource12.includes('ctx.scale(1.3, 1.26)'));
check('r12 lamp painter runs with plottedCourse (scaled chart)', paintsOk(() => paintLampRoomScene(stubCanvas(), payoffState('lamp', { plottedCourse: true, sawShip: true }), 2.5)));

// --- r13: keeper's checklist chain, labeled inventory, speaker badge, cover memory line ---
const stepsStart = progressSteps(createMemory());
check('r13 checklist starts with all three steps open', stepsStart.length === 3 && stepsStart.every(s => !s.done));
const stepsFed = progressSteps({ ...createMemory(), fedGull: true, keyDropped: true });
check('r13 checklist ticks the key step on the fish route', stepsFed[0].done === true && stepsFed[1].done === false);
check('r13 checklist names the fish route', stepsFed[0].note.includes('fish fed'));
const stepsTrade = progressSteps({ ...createMemory(), buttonTraded: true, keyDropped: true, unlocked: true, sawShip: true });
check('r13 checklist names the trade route and ticks the door step', stepsTrade[0].note.includes('button traded') && stepsTrade[1].done === true);
check('r13 checklist lamp step notes the sighted ship', stepsTrade[2].note.includes('plot her course'));
const stepsLit = progressSteps({ ...createMemory(), keyDropped: true, unlocked: true, litLamp: true });
check('r13 checklist fully ticked at the ending', stepsLit.every(s => s.done));
check('r13 every item has a strip label', Object.keys(ITEMS).every(id => typeof SHORT_NAMES[id] === 'string' && SHORT_NAMES[id].length > 0));
const invSource13 = fs.readFileSync(new URL('./game/js/inventory.js', import.meta.url), 'utf8');
check('r13 [source-text] strip prints short names under icons', invSource13.includes('SHORT_NAMES[id]'));
const dlgSource13 = fs.readFileSync(new URL('./game/js/dialogue.js', import.meta.url), 'utf8');
check('r13 [source-text] speaker badge draws the initial', dlgSource13.includes('who.charAt(0)'));
const mainSource13 = fs.readFileSync(new URL('./game/js/main.js', import.meta.url), 'utf8');
check('r13 [source-text] checklist panel replaces the bare goal chip', mainSource13.includes('drawKeeperNotes(ctx, state.memory, objective())'));
check('r13 [source-text] state-dimmed optional pills supported', mainSource13.includes("typeof g.optional === 'function'"));
check('r13 [source-text] cover dialogue proves route memory', mainSource13.includes('instead of chasing him, Nori'));
check('r13 [source-text] end shot stages the real ending recap', mainSource13.includes('api.say(endingRecap(state.memory))'));
const bucketH13 = hotspotsFor('harbor').find(h => h.id === 'bucket');
check('r13 bucket pill recedes after the key drops', bucketH13.optional({ memory: { keyDropped: true } }) === true && bucketH13.optional({ memory: { keyDropped: false } }) === false);
check('r13 Bram pill nudged off the tower at the stairs', bramPosition({ ...createMemory(), keyDropped: true }).pillDx < 0);
check('r13 harbor painter runs with checklist-era state', paintsOk(() => paintHarborScene(stubCanvas(), payoffState('harbor', { keyDropped: true, fedGull: true }), 2.5)));
check('r13 hotspots.js still under 240 lines', fs.readFileSync(new URL('./game/js/hotspots.js', import.meta.url), 'utf8').split('\n').length < 240);

// --- r13c: cover strip holds the two starting objects; receded pills reveal by proximity ---
const stepsFedKept = progressSteps({ ...createMemory(), fedGull: true, keyDropped: true, tookButton: true });
check('r13c checklist notes the kept button only when taken', stepsFedKept[0].note.includes('button kept') && stepsFed[0].note === 'fish fed to gull');
const mainSource13c = fs.readFileSync(new URL('./game/js/main.js', import.meta.url), 'utf8');
check('r13c [source-text] receded pills reveal by cursor proximity', mainSource13c.includes('nearCursor') && mainSource13c.includes('!optional || nearCursor'));
check('r13c [source-text] cover strip stages the two starting objects', mainSource13c.includes("inv.items = ['lantern', 'rag']; inv.selected = null; // cover strip"));

// --- r14: judge-size legibility floor, drawn route icons, paw-trail feel evidence ---
const stepsRouteFish = progressSteps({ ...createMemory(), fedGull: true, keyDropped: true });
const stepsRouteBtn = progressSteps({ ...createMemory(), buttonTraded: true, keyDropped: true });
check('r14 checklist carries a drawn route icon per route', stepsRouteFish[0].route === 'fish' && stepsRouteBtn[0].route === 'button' && stepsStart[0].route === null);
const knSource14 = fs.readFileSync(new URL('./game/js/keeper-notes.js', import.meta.url), 'utf8');
check('r14 [source-text] route icon painter present', knSource14.includes('drawRouteIcon'));
check('r14 [source-text] keeper notes set at 20px rows', knSource14.includes("'20px system-ui"));
const mainSource14 = fs.readFileSync(new URL('./game/js/main.js', import.meta.url), 'utf8');
check('r14 [source-text] no 12px pill remains', !mainSource14.includes('12px'));
check('r14 [source-text] every pill uses the 20px floor', mainSource14.includes("ctx.font = 'bold 20px system-ui, sans-serif'"));
check('r14 [source-text] cursor chip enlarged to 27px', mainSource14.includes("bold 27px system-ui"));
check('r14 [source-text] paw trail paints walk evidence', mainSource14.includes('drawPawTrail') && mainSource14.includes('state.trail'));
const invSource14 = fs.readFileSync(new URL('./game/js/inventory.js', import.meta.url), 'utf8');
check('r14 [source-text] inventory labels at 19px bold', invSource14.includes("bold 19px system-ui, sans-serif'; ctx.textAlign = 'center'"));
check('r14 [source-text] no microtext OIL remains in inventory', !invSource14.includes("'OIL'"));
const harborSource14 = fs.readFileSync(new URL('./game/js/scene-harbor.js', import.meta.url), 'utf8');
check('r14 [source-text] memory tag at 19px bold', harborSource14.includes("bold 19px system-ui, sans-serif'") && harborSource14.includes('Bram remembers'));
const charSource14 = fs.readFileSync(new URL('./game/js/characters.js', import.meta.url), 'utf8');
check('r14 [source-text] gull shows the fish route in its beak', charSource14.includes('silver fish hangs from the beak'));
check('r14 [source-text] traded button enlarged on the gull', charSource14.includes('arc(bx, by, 11, 0, 7)'));
check('r14 harbor painter runs with fish-route trail state', paintsOk(() => paintHarborScene(stubCanvas(), payoffState('harbor', { keyDropped: true, fedGull: true }), 2.5)));
check('r14 end painter runs with button-route state', paintsOk(() => paintEndingScene(stubCanvas(), payoffState('end', { buttonTraded: true, litLamp: true }), 2.5)));
check('r14c [source-text] dotted action path joins walk to queued target', mainSource14.includes('setLineDash([2, 9])') && mainSource14.includes('state.targetX'));
check('r14c [source-text] optional pills reveal only within 105px of cursor', mainSource14.includes('< 105'));
const endSource14c = fs.readFileSync(new URL('./game/js/scene-end.js', import.meta.url), 'utf8');
check('r14c [source-text] ending carries the Bram memory receipt', endSource14c.includes('Bram remembers: traded the button'));
const paintSource14d = fs.readFileSync(new URL('./game/js/paint-kit.js', import.meta.url), 'utf8');
check('r14d [source-text] cat constellation signature in the sky', paintSource14d.includes('drawCatConstellation'));

console.log(`\n${step} steps, ${fails} failures`);
process.exit(fails ? 1 : 0);
