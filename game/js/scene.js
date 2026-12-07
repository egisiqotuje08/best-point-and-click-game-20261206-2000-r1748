// scene.js — the scene coordinator: picks the painter for the active scene, nothing more.
// One job: drawScene dispatch (harbor / lamp room / ending).
import { paintHarborScene } from './scene-harbor.js';
import { paintLampRoomScene } from './scene-lamp.js';
import { paintEndingScene } from './scene-end.js';

// drawScene routes to the active scene painter; each painter owns exactly one scene.
export function drawScene(ctx, s, t) {
  const painter = s.scene === 'lamp'
    ? paintLampRoomScene
    : s.scene === 'end'
      ? paintEndingScene
      : paintHarborScene;
  painter(ctx, s, t);
}
