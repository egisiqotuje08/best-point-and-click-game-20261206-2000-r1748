# BUILD — best-point-and-click-game-20261206-2000

Judge model: z-ai/glm-5.3-flash. Criteria (in order): 1 Complete playable game in screenshots,
2 Fun & depth (story puzzles, NPC memory, re-readable scene), 3 Feel & polish (instant walk/use,
cursor says what answers back, no waiting), 4 Look & originality, 5 Structure (one job per file).

## 8 concepts scored 1-5 per criterion (C1..C5)

| # | Concept | C1 | C2 | C3 | C4 | C5 | Total |
|---|---------|----|----|----|----|----|-------|
| 1 | The Last Lighthouse Cat — cat relights a dead lighthouse before a ship arrives | 5 | 5 | 5 | 5 | 5 | 25 |
| 2 | Clockwork Tea Room — wind-up hostess has lost her memory spring | 5 | 4 | 4 | 4 | 5 | 22 |
| 3 | Underwater Post Office — deliver letters to shy sea creatures | 4 | 4 | 4 | 5 | 5 | 22 |
| 4 | Moon Garden — botanist coaxes night flowers to bloom for a moth | 4 | 3 | 4 | 5 | 5 | 21 |
| 5 | Night Train Ghost — conductor who forgot his last stop | 5 | 4 | 3 | 4 | 5 | 21 |
| 6 | Baker & the Dragon — bake bread hot enough to warm a cold dragon | 4 | 4 | 4 | 4 | 5 | 21 |
| 7 | Observatory Star Thief — catch whoever steals constellations | 4 | 3 | 3 | 5 | 5 | 20 |
| 8 | Paper Boat River — fold boats that carry wishes downstream | 3 | 3 | 4 | 5 | 5 | 20 |

Top 3: #1 Lighthouse Cat (25), #2 Tea Room (22), #3 Post Office (22).
Winner: #1 — strongest silhouette readability (cat + lighthouse beam), a natural 5-step story
puzzle chain (feed gull -> key -> unlock -> oil -> clean lens -> light), an NPC (Keeper Bram)
whose dialogue recalls every kindness, and a first screenshot that shows character, hotspots,
dialogue and inventory at once.

## Puzzle chain (story logic, no combine-everything)
1. Talk to Keeper Bram: lamp is dead, a gull stole the brass key, the lens is fogged.
2. Take a fish from the dock bucket; give it to the gull — it drops the key (Bram remembers).
3. Take the oil can; unlock the lamp-room door with the brass key.
4. Fill the lamp with oil; clean the lens with the rag (lighting a dirty lens fails, in-story).
5. Take matches from the drawer; light the lamp. Ending: the beam sweeps, the ship passes
   safely, Bram recaps everything you did from memory.

## REVISI VISUAL (7 Des 2026)

Duel visual melawan rival terkuat kalah di kepadatan scene dan identitas visual (C4/C1),
sementara mekanik/puzzle menang (C2). Revisi ini murni visual — mekanik, rantai puzzle,
memori NPC, dan struktur file tidak diubah:

- Scene 1 (screenshot pertama): boardwalk berplang penuh dengan tekstur grain + paku + tiang
  ke air, cottage keeper berjendela hangat + asap cerobong, crates/barrels/rope coils/jaring
  ikan berpelampung, dua lantern post berpendar dengan refleksi di air, kapal jauh berigging
  di horizon, awan berlapis + kawanan camar + bulan berkrater, mercusuar bertekstur batu
  dengan jendela hangat dan buih di karang. Bram dan Nori diperbesar ±40% dengan detail
  wajah/pakaian/garis tabby dan bayangan tanah.
- Hotspot: marker emas berdenyut kini selalu disertai pill label verb yang terbaca di
  screenshot diam (Take Fish, Look at Gull, Talk to Bram, Take Oil Can, Open Lamp Room
  Door, Look at Lighthouse) — tiga hotspot + dialog + inventory 2 objek langsung terlihat.
- Scene 2 lamp room: rak jars/buku/lampu cadangan, peta laut terpaku, jam dinding, lukisan
  mercusuar, gorden jendela, karpet berpola, lensa berlapis prisma dengan pantulan cahaya,
  laci ganda dengan mug dan gulungan peta, tangga berpegangan.
- Scene 3 ending: beam volumetrik berlapis dengan ray dan sparkles, kapal berdetail
  (portholes menyala, rigging, bendera, wake buih), bintang jatuh, props dock foreground.
- Verifikasi: rantai puzzle diuji ulang di Node (CHAIN OK, 15 langkah), nol URL eksternal,
  3 screenshot diambil ulang dengan pola ?shot= yang sama dan diperiksa visual satu per satu.

## Files
- game/index.html — page shell
- game/style.css — layout
- game/js/main.js — game loop, walking, cursor, shot modes
- game/js/scene.js — painted scenes, characters, props
- game/js/dialogue.js — dialogue box and typewriter
- game/js/inventory.js — inventory strip and item icons
- game/js/npc-memory.js — NPC memory flags and recall dialogue
- game/js/puzzles.js — hotspots and story puzzle logic
- game/js/audio.js — generated WebAudio sounds

## Submit ke-2 (7 Dec 2026, run 05:48 WIB)

Revision of Submit ke-1 (prejudge 8.90, duel 18W-0L). Model penulis: openai-gpt6-astra.
Changes per REVISI-SPEC: scene.js monolith (700 lines) split into paint-kit / characters /
scene-harbor / scene-lamp / scene-end / scene coordinator (no file >300 lines); named story
puzzles (feedGullForKey, unlockLampRoomDoor, fillLampWithOil, cleanLensWithRag, lightTheLamp);
silver-fish deduction (Look in Bucket -> Take Fish); optional Keeper's Logbook whose final
entry reveals Bram's lucky button (ending changes); bramRemembers(m, deed); walk 560 px/s,
double-click run 900 px/s, typewriter 120 char/s; pill 17px, cursor label 21px, folded
stitched rag icon, lens status chip 16px; 4 screenshots (1-start, 2-gull, 3-play, 4-end).
Verification: Node chain test 26/26 steps pass (test-chain.mjs); dossier deterministic
(sha256 identical across 2 runs); main.ts validation passed (14 source files, 4 screenshots).

## Submit ke-2 r3 (7 Dec 2026, builder revision round 3)

Coordinator gate on r2: duel GLM BT 0.9775 pass; prejudge GPT median 9.1 < 9.9 — C2
(linear chain, optional content was flavor) and C4 (limited visual evidence) named.
Model penulis: openai-gpt6-astra (Multos). r3 closes C2 with consequential choice:

- Two key routes: silver fish (feedGullForKey) OR trade Bram's lucky button
  (tradeButtonForKey — button leaves inventory, gull wears it, ending scene shows it).
  Fish route can still find and keep the button. endingRecap has 3 variants
  (button-traded "He wears my luck now — fair trade" / button-kept "brought luck" /
  button-never-found "No lucky button"); bramGreeting is route-aware.
- Logbook readable from the start on Bram's harbor bench (benchWithLogbook): first
  entry opens both deductions (bucket "Look in Bucket" -> "Take Fish" after logbook
  or Bram; bench drawer -> "Take Lucky Button") and the oil->rag->matches order;
  entries change after each deed, so revisiting the harbor rewards re-reading.
- 6 authored premature-action responses, each hinting the correct step: locked door
  without key, rag on gull, rag before oil (no longer cleans), matches before clean,
  fish on lens, bench drawer before the logbook names it.
- Marker priority: essential hotspots full gold ring + 17px pill; optional
  (logbook, telescope, window, lighthouse, bench drawer) smaller dimmer ring + 14px pill.
- Screenshots restaged: start (logbook hotspot + choice goal), gull (post-trade, key
  glinting, gull wearing button), play (lamp room), end (button-traded variant).
Verification: Node test 89/89 steps pass, 0 failures (both routes to ending, 3 ending
variants, 6 failure flags, logbook deductions); no file >300 lines; zero external URLs
in game/; dossier sha256 identical across 2 runs (49f2be93…); main.ts validation passed.

## Submit ke-2 r4 (7 Dec 2026, builder revision round 4)

Coordinator gate on r3: duel BT 0.9775 pass; prejudge GPT median 9.4 < 9.9 — visual
evidence named (logbook clue in play, click-to-walk moment, failure response, route
consequence beyond dialogue+sprite). Model penulis: openai-gpt6-astra (Multos :18091;
upstream 429 at 07:12 WIB cleared 07:17 WIB, generation 32.8s). Gate cap is 4
screenshots (judge sheet = 1 large + 3 small), so the five requested evidences are
merged: fail staged in the lamp room (lamp + failure in one frame), end staged on the
trade route (gull wearing button + collectible in one frame).

- shot=logbook: real logbook act opens a two-page Keeper's Logbook panel (left page
  "The gull hoards bright things. Silver turns his head…" + button, right page lamp
  order, Nori footer); cat frozen mid-stride toward the bench (walkPhase 1.57, front
  paw lifted — drawCatNori now lifts paws while walking); verb cursor + hover outline
  on the logbook hotspot; "Take Lucky Button" pill already open. Shot staging freezes
  movement so the stride survives to the captured frame.
- shot=fail: real premature act (rag on dry lens) in the lamp room — wipedBeforeOil
  dialogue "The rag only smears dry salt. Oil first, as the logbook says…", rag still
  selected in inventory, "Clean Lens with Rag" cursor, "the lamp is dry" chip.
- Route keepsake: after the lamp is lit the gull leaves a collectible on the dock —
  Silver Scale (trade route) or Bottle Cap (fish route), hotspot "Take Silver Scale"
  / "Take Bottle Cap" -> inventory item + distinct Bram closing line per route
  ("trades fair to the end" vs "hoards bright things still"); endingRecap points at
  the glint; objective chip tracks it. End shot shows the trade-route scale glinting.
- Screenshots: 1-start (cover), 2-logbook, 3-fail, 4-end; r3 gull/play shots retired
  (evidence merged above). Contact-sheet preview checked at judge scale.
Verification: Node test 109/109 steps pass, 0 failures (r4 adds logbook clue text,
fail-act equivalence, both keepsakes taken, Bram lines differ, glint recap); no file
>300 lines (puzzles.js 299); zero external URLs in game/; dossier sha256 identical
across 2 runs (3610cde3…); main.ts validation passed (4 screenshots, all <256 KiB).

## Submit ke-2 r5 (7 Dec 2026, builder revision round 5)

Coordinator gate on r4: duel BT 0.9775 pass; prejudge GPT median 9.5 (v4) / 9.4 (v5)
< 9.9 — C4 silhouettes and visual evidence, C2 logbook too explicit, C3 missing
interaction-completed evidence named. Model penulis: openai-gpt6-astra (Multos
:18091, parts A/B1/B2/C; the oversized part-B call 401'd three times, split into
B1+B2 which succeeded). r5 closes the three gaps in the game itself:

- Suggestive logbook (C2): entries rewritten as oblique keeper's notes ("Gull's
  eye goes to bright things. The bucket's catch shines silver when the moon is
  up… Oil loosens it; cloth alone only smears. Matches sleep where charts
  sleep.") with no imperative instructions. The bucket now requires sawFish
  (seeing the silver glint) AND knowsSilver before offering "Take Fish", so the
  deduction happens in the scene. Bram's first talk only says the gull "loves
  something silver" and points to the logbook. Failure and examine lines quote
  the notes instead of reciting the recipe.
- Bram consequential mid-game (C2): bramPosition(m) moves Bram from his bench to
  the lighthouse steps the moment the key is won — lanternUp after a button
  trade, pointBucket (pointing at the bucket, laughing) after the fish route —
  with route-specific stairs dialogue. After the lens is cleaned, Bram appears
  below the lamp-room window (miniature keeper, lantern raised) and throws spare
  matches up via the window hotspot (bramThrewMatches), a second route to flame
  beside the drawer (matchesFromDrawer).
- Silhouettes and focal contrast (C4): Nori gains a pure-white longer tail tip
  and a bigger glinting bell; Bram a tall red crown hat with brass badge and a
  larger lantern halo; the gull black wingtips and a three-spike crest; all
  three gain dark rim outlines. A moon-halo ring behind the lighthouse lamp
  anchors the focal point. Route payoffs are visually distinct: drawPayoffBurst
  paints a white feather burst for the fish route and a gold starburst for the
  button trade at the gull's post, echoed in the ending (resting feathers vs
  starburst) beside the route keepsakes.
- Interaction-completed evidence (C3): new shot=done stages the lamp room the
  moment after the lens is cleaned — sparkle burst on the glass, "oil in — lens
  clean" chip, Bram at the window, dashed matches arc, matches selected with
  "Light the Lamp" cursor. Screenshots: 1-start, 2-logbook, 3-done, 4-end
  (the r4 fail staging remains in code; its screenshot is retired from the
  sheet). SoundBank gains sparkle() wired to route payoffs and lens cleaning;
  header documents the non-intrusive design (gains <=0.06, <0.6s, no loops,
  player-caused events only), enforced by a source-scanning test.
Integrator fixes over raw builder blocks: bramPosition(s.memory) call sites;
mini-Bram window condition also shows after the throw (done-shot visibility);
pointBucket right arm restored; Bram hotspot box raised to cover the tall hat;
stairs geometry aligned to boot level; logbook first entry shortened so the
two-page panel never overlaps Nori's footer; end-scene pill overlap resolved;
test block rewritten to real hotspot ids with a corrected gain regex.
Verification: Node test 153/153 steps pass, 0 failures (r5 adds suggestive-
logbook text guards, sawFish deduction, Bram stairs poses/dialogue, Route D
window-matches completion, painter/payoff stub runs, SoundBank gain audit,
done-shot equivalence); no file >300 lines (puzzles.js 291); zero external
URLs in game/; dossier sha256 identical across 2 runs (61a746b7…); main.ts
validation passed (4 screenshots, all <256 KiB).

## Submit ke-2 r6 (7 Dec 2026, builder revision round 6)

Coordinator gate on r5: prejudge GPT median 9.4 (samples 9.5/9.4/9.4) < 9.9 —
C4 visual evidence named again (hotspots as objects, walk+cursor cue, route
contrast across the sheet, lamp/ending focal composition). Model penulis:
openai-gpt6-astra (Multos :18091, parts D1/D2; note /tmp script collision with
another lane caused the first D attempts to run a foreign prompt — rerun with a
lane-local script). r6 is an evidence revision; game logic unchanged:

- New shot=key (fish route just won): feather payoff burst at the post, brass
  key glinting on the dock with hover outline, Bram on the lighthouse steps
  pointing at the bucket, Nori frozen mid-stride toward the key, verb cursor
  "Take Brass Key" — walking, selection and cursor together in one frame.
  Sheet is now 1-start / 2-key / 3-done / 4-end, so the fish payoff (feathers
  + pointBucket) and the trade payoff (gold starburst + button worn +
  lanternUp) contrast across the sheet. The logbook staging remains in code
  (shot=logbook) and its two-page panel is described in the packet.
- Cover cursor now hovers the bucket ("Look in Bucket" over the glinting fish
  object) for object-first affordance. Payoff bursts enlarged (feathers and
  starburst read at judge scale). Lamp room gains a warm halo ring around the
  lens; the ending gains beam sparkles along the focal diagonal.
Verification: Node test 162/162 steps pass, 0 failures (r6 adds key-shot state
equivalence, cover bucket affordance, focal painter stub runs); screenshots
re-shot and visually checked; main.ts validation passed.

## Submit ke-2 r7 (7 Dec 2026, builder revision round 7)

Coordinator gate on r6: prejudge GPT median 9.5 (9.5/9.5/9.5) < 9.9 — C4 cured
(9.5–9.6); C5 structure (puzzles.js 291 lines, module boundaries) and C2 route
consequence depth named. Model penulis: openai-gpt6-astra (Multos :18091,
parts E1/E2). r7:

- Structure: puzzles.js split into puzzles.js (71 lines, named story functions
  only) + hotspots.js (230 lines, hotspot tables binding verbs to story
  functions). Boundaries: state/memory in npc-memory.js, story logic in
  puzzles.js, verb tables in hotspots.js, rendering in scene-*/characters/
  paint-kit, input/loop in main.js. Pure refactor verified 162/162 before
  behavior additions.
- Route consequences beyond keepsake/closing lines: on the fish route the fed
  gull follows Nori up the tower and perches on the lamp-room window sill
  (visible in the done screenshot) and taps the glass toward the telescope as
  a memory-driven hint interaction before the ship is seen; on the trade route
  Bram calls a salt-veil hint from below the window. Bram's unlocked greeting
  second line is route-aware (gull at his window frame vs button still worn),
  so NPC memory changes later hints and dialogue, not only the ending.
Integrator fixes: fish window hint gated behind !cleanedLens so the matches
rescue keeps priority; gull sill position moved clear of the curtain; r7 test
block rewritten to real helper signatures/paths with renamed locals.
Verification: Node test 175/175 steps pass, 0 failures (r7 adds window hint
route separation, Bram greeting route difference, sill painter stub run,
module line-count guards, hotspot label spot checks); max file 295 lines
(main.js), puzzles.js 71; zero external URLs; screenshots re-shot and checked
(gull on sill visible in 3-done); main.ts validation passed.

## Submit ke-2 r8 (7 Dec 2026, builder revision round 8)

Coordinator gate on r7: prejudge GPT median 9.3 (9.5/9.3/9.2) < 9.9 — C3 feel
weakest (9.0–9.3): packet describes responsive controls but screenshots must
show an action resolving immediately after arrival; verb pills must not compete
with the focal point. Duel on r7 packet v8: BT 0.9918 (18W-0L). Model penulis:
openai-gpt6-astra (Multos :18091, part F). r8:

- Click ripple: a gold pawprint ring expands from the clicked hotspot for
  0.35s (paint-kit drawClickRipple), so the click answers instantly before
  Nori arrives; the key screenshot stages the ripple at age 0.12 on the brass
  key with Nori mid-stride — click, arrival and act resolving in one frame.
- Optional verb pills de-emphasized (fill alpha 0.68, dimmer text) so
  essential verbs and the lighthouse focal zone dominate; full strength on
  hover. Essential pills unchanged.
Integrator fixes: ripple painter moved to paint-kit.js to keep main.js at the
300-line cap (300 lines exactly); r8 test block rewritten to real helper
signatures with source-text checks labeled as such.
Verification: Node test 182/182 steps pass, 0 failures; max file 300 lines;
zero external URLs; screenshots re-shot and checked (ripple ring visible on
the key in 2-key, quieter optional pills on cover); main.ts validation passed.

## Submit ke-2 r9 (7 Dec 2026, builder revision round 9)

Coordinator gate on r8: prejudge GPT median 9.5 (9.4/9.5/9.5) < 9.9 — C3 cured
(9.4–9.6), C2 weakest (9.2–9.5): core puzzles fairly linear; add another
consequential deduction beyond the gull route; verb labels visibly contextual.
Model penulis: openai-gpt6-astra (Multos :18091, part G). r9:

- "Plot the Ship's Course" deduction chain (independent of the gull route):
  the sea chart's verb is contextual — "Look at Sea Chart" (flavor: the chart
  drawer beneath, tying to "matches sleep where charts sleep") becomes
  "Plot the Ship's Course" only after the telescope sighting, then "Course
  Plotted". plotShipsCourse (puzzles.js) deduces rocks-at-dawn; consequences:
  objective retargets ("plot her course on the chart — then light the lamp"),
  Bram's window urgency exchange when plotted with matches in hand, a plotted
  logbook line, a plotted endingRecap sentence, and the ending ship drawn
  closer past the rocks with a foam near-miss wake.
Integrator fixes: chart geometry on the hotspot object (geom merges pos);
scene-end parameter name s; window urgency gated behind tookMatches so the
Route D matches rescue keeps priority; chart pill moved above the chart so
the cursor label cannot cover it; hotspots.js compacted to 238 lines under
its 240 guard; main.js held at 300 lines.
Verification: Node test 192/192 steps pass, 0 failures (chart label 3 states,
plotting flag, urgency branch on/off, logbook/recap plotted lines, plotted
end painter); max file 300 lines; zero external URLs; screenshots re-shot
and checked (chart pill + plot objective visible in 3-done, near-miss ship
in 4-end); main.ts validation passed.

## Submit ke-2 r10 (7 Dec 2026, builder revision round 10)

Coordinator gate on r9: prejudge GPT median 9.5 (9.5/9.5/9.5) < 9.9 — C2 cured
(9.5–9.7); C4 (9.3–9.4): chart deduction must be visible in screenshots, not
only claimed; C5 sample 9.2: module-connection evidence; add a controls cue.
Model penulis: openai-gpt6-astra (Multos :18091, part H). r10:

- Plotted course drawn on the chart: gold pencil line with tick marks ending
  in a circled X at the rocks when plottedCourse (scene-lamp). The done
  screenshot now stages the plotted state — "Course Plotted" pill, gold
  pencil line visible on the chart, goal "light the lamp".
- Controls cue in the inventory bar when nothing is selected: "Click a verb
  pill — Nori walks there · click an item, then a hotspot to use it ·
  double-click to run" (15px, quiet); selected-item caption unchanged.
Integrator fixes: r10 test block rewritten to real helper signatures/paths.
Verification: Node test 196/196 steps pass, 0 failures; max file 300 lines;
zero external URLs; screenshots re-shot and checked, including a 320px-wide
thumbnail legibility check of the cover (title, goal, dialogue and essential
pills readable; controls cue legible at full size); main.ts validation passed.
