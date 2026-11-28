// Screenshot staging: ?shot=start|play|kitchen|escape|end&seed=N renders one chosen
// scene deterministically and sets window.__shotReady when the frame is on the canvas.
// The scenes are real frames of the game's own code, played by the autopilot (or, for
// the end shot, by a pilot who never jumps), so the screenshots show the game as it
// really plays. The four shots are the cover and the three supporting frames.

import { FIELD, STEP } from './config.js';
import { createWorld, stepWorld, autopilotInput } from './world.js';
import { drawScene } from './render.js';
import { drawHud } from './hud-score-distance-lives.js';
import { drawTitle, saveBest } from './title-screen.js';
import { drawCaught, drawEscaped } from './end-screen-caught-escaped.js';
import { stageIndexFor } from './farmyard-stages.js';
import { createThrownKnife } from './carving-knife.js';
import { farmerScreenX } from './farmer-chase.js';
import { ovenFlaming } from './oven-hazard.js';

function advance(world, seconds, pilot) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const input = pilot ? autopilotInput(world) : { dir: 0, jump: false, dash: false, hiding: false };
    stepWorld(world, STEP, input);
    if (world.over) return;
  }
}

/** Run until a condition holds (or the run ends), at most `maxSeconds` of sim time. */
function advanceUntil(world, condition, maxSeconds) {
  const steps = Math.round(maxSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepWorld(world, STEP, autopilotInput(world));
    if (world.over || condition(world)) return;
  }
}

function renderFrame(ctx, world, withHud) {
  drawScene(ctx, world);
  if (withHud) drawHud(ctx, world, false);
}

function markReady() {
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

export function stageShots(ctx, params) {
  const shot = params.get('shot') || 'start';
  const seed = Number(params.get('seed') || '1') || 1;
  window.__shotReady = false;

  if (shot === 'start') {
    // Title screen over a demo farm that has been running for a few seconds.
    const demo = createWorld(seed);
    advance(demo, 4, true);
    demo.turkey.x = FIELD.width / 2 - 190;
    demo.farmer.gapM = 14;
    demo.farmer.x = farmerScreenX(demo.turkey.x, 14);
    drawScene(ctx, demo);
    drawTitle(ctx, demo, demo.time);
    markReady();
    return { world: demo, screen: 'title', demoWorld: demo };
  }

  if (shot === 'play') {
    // Mid-run action: catch the turkey mid-jump over a hazard, the farmer close
    // behind, and a carving knife in flight just ahead of the turkey.
    let world = null;
    for (let trySeed = seed; trySeed < seed + 5 && !world; trySeed += 1) {
      const candidate = createWorld(trySeed);
      advanceUntil(
        candidate,
        (w) =>
          !w.turkey.onGround &&
          w.turkey.y < FIELD.groundY - 60 &&
          w.items.some(
            (item) =>
              item.active &&
              ['fence', 'bale', 'pumpkin'].includes(item.kind) &&
              item.x - w.turkey.x > -60 &&
              item.x - w.turkey.x < 320,
          ),
        60,
      );
      if (!candidate.over) world = candidate;
    }
    if (!world) world = createWorld(seed);
    world.farmer.gapM = 12;
    world.farmer.mode = 'chase';
    world.farmer.x = farmerScreenX(world.turkey.x, 12);
    if (!world.items.some((item) => item.kind === 'thrownKnife' && item.active)) {
      world.items.push(createThrownKnife(world.turkey.x - 140, FIELD.groundY - 100, world.turkey.y + 22));
    }
    renderFrame(ctx, world, true);
    markReady();
    return { world, screen: 'play' };
  }

  if (shot === 'kitchen') {
    // The kitchen stage: an oven with its flame up, mid-screen, the farmer closing
    // in, and a carving knife in flight.
    let world = null;
    for (let trySeed = seed; trySeed < seed + 5 && !world; trySeed += 1) {
      const candidate = createWorld(trySeed);
      advanceUntil(
        candidate,
        (w) =>
          stageIndexFor(w.distance) >= 2 &&
          w.items.some((item) => item.kind === 'oven' && item.active && ovenFlaming(item) && item.x > 380 && item.x < 900),
        180,
      );
      if (!candidate.over) world = candidate;
    }
    if (!world) world = createWorld(seed);
    world.farmer.gapM = 16;
    world.farmer.mode = 'chase';
    world.farmer.x = farmerScreenX(world.turkey.x, 16);
    if (!world.items.some((item) => item.kind === 'thrownKnife' && item.active)) {
      world.items.push(createThrownKnife(world.turkey.x - 140, FIELD.groundY - 100, world.turkey.y + 22));
    }
    renderFrame(ctx, world, true);
    markReady();
    return { world, screen: 'play' };
  }

  if (shot === 'escape') {
    // The win: the autopilot runs the whole 1000 m. A few seeds are tried because the
    // pilot is not perfect; the staged world gets five lives so it survives the trip.
    let world = null;
    for (let trySeed = seed; trySeed < seed + 6; trySeed += 1) {
      const candidate = createWorld(trySeed);
      candidate.lives = 5;
      advanceUntil(candidate, (w) => w.escaped, 400);
      if (candidate.escaped) {
        world = candidate;
        break;
      }
    }
    if (!world) {
      world = createWorld(seed);
      advanceUntil(world, (w) => w.over, 400);
    }
    saveBest(world.score);
    drawScene(ctx, world);
    if (world.escaped) drawEscaped(ctx, world);
    else drawCaught(ctx, world);
    markReady();
    return { world, screen: 'over' };
  }

  // 'end': the bad pilot never jumps, so the farmer catches the turkey.
  const world = createWorld(seed);
  advance(world, 400, false);
  drawScene(ctx, world);
  drawCaught(ctx, world);
  markReady();
  return { world, screen: 'over' };
}
