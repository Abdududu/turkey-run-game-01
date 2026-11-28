// The world: everything that happens in a run. One fixed step moves the scroll, spawns
// the next hazard or pickup, steps the turkey and the farmer, resolves collisions, and
// keeps score. The world is deterministic: the same seed and the same inputs give the
// same run, so a staged screenshot is the same frame every time.

import { FIELD, PX_PER_M, RUN_LENGTH_M, TURKEY, FARMER, LIVES, SCORE, HAZARD, PICKUP } from './config.js';
import { createRandom, randomInt, randomFloat, randomPick } from './random.js';
import { createTurkey, stepTurkey, turkeyHitbox, stumbleTurkey, hitTurkey, turkeySpeed } from './turkey-player.js';
import { createFarmer, stepFarmer, farmerGains, farmerPushedBack } from './farmer-chase.js';
import { createOven, stepOven, ovenFlaming, ovenFlameRect } from './oven-hazard.js';
import { createFallingKnife, createThrownKnife, stepKnife, stickKnife, knifeHitbox } from './carving-knife.js';
import { createCorn, createGoldCorn, createChili, createFeather, stepPickup, applyPickup } from './corn-pickup.js';
import { stageFor, stageIndexFor, crossedStage } from './farmyard-stages.js';

const BASE_SPEED = 280;
const HAZARD_KINDS = new Set(['fence', 'bale', 'oven', 'knife', 'thrownKnife', 'pumpkin', 'puddle']);

export function createWorld(seed) {
  return {
    seed,
    rng: createRandom(seed),
    time: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    best: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    items: [],
    chiliT: 0,
    stageIndex: 0,
    nextSpawnAt: 55,
    over: false,
    escaped: false,
    overReason: null,
    /** Event names this step: jump, dash, corn, goldCorn, chili, feather, stumble, hit,
     *  caught, burstFree, thrownKnife, spotted, lostTrail, stage, burst, escaped, over. */
    events: [],
    stats: { corn: 0, goldCorn: 0, chili: 0, feathers: 0, nearMiss: 0, stumbles: 0, hits: 0, hides: 0, stageClears: 0 },
    message: null,
    messageT: 0,
    spawnCount: 0,
  };
}

function showMessage(world, text, seconds) {
  world.message = text;
  world.messageT = seconds || 1.6;
}

/** The ground speed right now, in px/s, before dash/stumble are applied. */
export function baseSpeed(world) {
  const stage = stageFor(world.distance);
  let speed = BASE_SPEED * stage.speedMul;
  if (world.chiliT > 0) speed *= PICKUP.chiliMultiplier;
  return speed;
}

function isCover(item) {
  return item.kind === 'cover';
}

function nearCover(world) {
  const turkey = world.turkey;
  return world.items.some(
    (item) => isCover(item) && item.active && Math.abs(item.x + item.width / 2 - (turkey.x + TURKEY.width / 2)) < 90,
  );
}

function addHit(world) {
  const turkey = world.turkey;
  if (turkey.invulnT > 0 || world.over) return;
  world.lives -= 1;
  world.stats.hits += 1;
  hitTurkey(turkey);
  farmerGains(world.farmer, FARMER.hitGainM);
  world.events.push('hit');
  showMessage(world, world.lives > 0 ? 'OUCH! -1 LIFE' : 'CAUGHT!', 1.4);
  if (world.lives <= 0) endRun(world, 'caught');
}

function addStumble(world) {
  const turkey = world.turkey;
  if (turkey.stumbleT > 0 || turkey.invulnT > 0 || world.over) return;
  stumbleTurkey(turkey);
  world.stats.stumbles += 1;
  farmerGains(world.farmer, FARMER.stumbleGainM);
  world.events.push('stumble');
}

function endRun(world, reason) {
  world.over = true;
  world.overReason = reason;
  world.escaped = reason === 'escaped';
  world.events.push('over');
  if (reason === 'escaped') {
    world.score += SCORE.escapeBonus;
    world.events.push('escaped');
  }
}

function spawnPattern(world) {
  const rng = world.rng;
  const stage = stageFor(world.distance);
  const x0 = FIELD.width + 60 + randomFloat(rng, 0, 120);
  const groundY = FIELD.groundY;
  const roll = rng();

  if (world.stageIndex >= 2 && roll < 0.2) {
    // The kitchen's signature: a hot oven.
    world.items.push(createOven(x0, groundY));
  } else if (world.stageIndex >= 1 && roll < 0.34) {
    // A rolling pumpkin, faster than the scroll.
    world.items.push({
      kind: 'pumpkin',
      x: x0,
      y: groundY - HAZARD.pumpkinRadius * 2,
      width: HAZARD.pumpkinRadius * 2,
      height: HAZARD.pumpkinRadius * 2,
      vx: HAZARD.pumpkinSpeed,
      spin: 0,
      active: true,
    });
  } else if (roll < 0.48) {
    world.items.push({
      kind: 'fence',
      x: x0,
      y: groundY - HAZARD.fenceHeight,
      width: HAZARD.fenceWidth,
      height: HAZARD.fenceHeight,
      active: true,
    });
  } else if (roll < 0.6) {
    world.items.push({
      kind: 'bale',
      x: x0,
      y: groundY - HAZARD.baleHeight,
      width: HAZARD.baleWidth,
      height: HAZARD.baleHeight,
      active: true,
    });
  } else if (roll < 0.68) {
    // A place to hide: haystack, crate, or bush, depending on the stage.
    const style = world.stageIndex === 2 ? 'crate' : world.stageIndex === 3 ? 'bush' : 'hay';
    world.items.push({
      kind: 'cover',
      x: x0,
      y: groundY - HAZARD.coverHeight,
      width: HAZARD.coverWidth,
      height: HAZARD.coverHeight,
      style,
      active: true,
    });
  } else if (roll < 0.76) {
    world.items.push({
      kind: 'puddle',
      x: x0,
      y: groundY - HAZARD.puddleHeight,
      width: HAZARD.puddleWidth,
      height: HAZARD.puddleHeight,
      active: true,
    });
  } else if (world.stageIndex >= 1 && roll < 0.84) {
    // A knife drops out of the sky.
    world.items.push(createFallingKnife(x0, -60));
  } else {
    // A line of corn — sometimes golden, sometimes with a chili at the end.
    // Ground corn sits low enough to eat while running; arced corn needs a jump.
    const count = randomInt(rng, 3, 5);
    const golden = rng() < 0.16;
    const arc = rng() < 0.4;
    for (let i = 0; i < count; i += 1) {
      const y = arc ? groundY - 90 - Math.sin((i / (count - 1)) * Math.PI) * 90 : groundY - 52;
      const pick = golden ? createGoldCorn(x0 + i * 46, y) : createCorn(x0 + i * 46, y);
      world.items.push(pick);
    }
    if (rng() < 0.22) {
      world.items.push(createChili(x0 + count * 46 + 30, groundY - 60));
    }
    if (rng() < 0.08) {
      world.items.push(createFeather(x0 + count * 46 + 90, groundY - 130));
    }
  }

  world.spawnCount += 1;
  const gap = randomFloat(rng, stage.spawnGap[0], stage.spawnGap[1]);
  world.nextSpawnAt = world.distance + gap;
}

function collide(world, item) {
  const turkey = world.turkey;
  const box = turkeyHitbox(turkey);

  if (item.kind === 'corn' || item.kind === 'goldCorn' || item.kind === 'chili' || item.kind === 'feather') {
    if (overlaps(box, item)) {
      const sound = applyPickup(world, item);
      if (sound) world.events.push(sound);
      if (sound === 'chili') showMessage(world, 'SPICY! SPEED BOOST!', 1.2);
      if (sound === 'feather') showMessage(world, '+1 LIFE!', 1.2);
    }
    return;
  }

  if (item.kind === 'oven') {
    if (ovenFlaming(item) && overlaps(box, ovenFlameRect(item))) {
      addHit(world);
      return;
    }
    if (overlaps(box, item) && turkey.onGround) addStumble(world);
    return;
  }

  if (item.kind === 'knife' || item.kind === 'thrownKnife') {
    if (overlaps(box, knifeHitbox(item))) {
      addHit(world);
      item.active = false;
    }
    return;
  }

  if (item.kind === 'puddle') {
    // A puddle only trips the turkey when he runs through it on the ground.
    if (turkey.onGround && overlaps(box, item)) addStumble(world);
    return;
  }

  // Fence, bale, pumpkin, cover: solid on the ground. Jump them, or hide in cover.
  if (item.kind === 'cover') {
    if (turkey.hidden) return;
    if (turkey.onGround && overlaps(box, item)) addStumble(world);
    return;
  }
  if (turkey.onGround && overlaps(box, item)) addStumble(world);
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * One fixed step of the run. `input` is { dir, jump, dash, hiding } where jump and dash
 * are edge-triggered for this step. Returns the events of this step.
 */
export function stepWorld(world, dt, input) {
  world.events = [];
  if (world.over) return world.events;
  world.time += dt;

  const stageBefore = world.stageIndex;
  const distanceBefore = world.distance;

  // The run stops while the turkey hides in cover — that is the price of hiding.
  const hiding = input.hiding && world.turkey.onGround && nearCover(world);
  const speed = hiding ? 0 : turkeySpeed(world.turkey, baseSpeed(world));
  world.distance += (speed * dt) / PX_PER_M;
  world.score += (speed * dt) / PX_PER_M * SCORE.perMetre;

  if (world.chiliT > 0) world.chiliT -= dt;
  if (world.messageT > 0) world.messageT -= dt;

  // Stage crossing: a bonus and a shout.
  world.stageIndex = stageIndexFor(world.distance);
  if (crossedStage(distanceBefore, world.distance)) {
    world.score += SCORE.stageBonus;
    world.stats.stageClears += 1;
    world.events.push('stage');
    showMessage(world, `${stageFor(world.distance).name}! +${SCORE.stageBonus}`, 1.8);
  }

  // Spawning keeps the road ahead full.
  if (world.distance >= world.nextSpawnAt) spawnPattern(world);

  // The world scrolls left; pumpkins roll faster than the scroll.
  for (const item of world.items) {
    item.x -= speed * dt;
    if (item.kind === 'pumpkin') {
      item.x -= item.vx * dt;
      item.spin += dt * 6;
    }
    if (item.kind === 'knife' || item.kind === 'thrownKnife') {
      stepKnife(item, dt);
      if (item.kind === 'knife' && !item.stuck && item.y >= FIELD.groundY - item.height) stickKnife(item, FIELD.groundY);
    }
    if (item.kind === 'oven') {
      const burst = stepOven(item, dt);
      if (burst) world.events.push('burst');
    }
    if (item.kind === 'corn' || item.kind === 'goldCorn' || item.kind === 'chili' || item.kind === 'feather') {
      stepPickup(item, dt);
    }
  }

  // The turkey moves, jumps, dashes and hides.
  const turkeyEvents = stepTurkey(world.turkey, { ...input, hiding, nearCover: nearCover(world) }, dt, speed);
  if (turkeyEvents.jumped) world.events.push('jump');
  if (turkeyEvents.dashed) {
    world.events.push('dash');
    // A dash puts real distance between the turkey and the farmer.
    world.farmer.gapM = Math.min(FARMER.maxGapM, world.farmer.gapM + 5);
  }
  if (world.turkey.hidden && !world.turkey.hiddenBefore) world.stats.hides += 1;
  world.turkey.hiddenBefore = world.turkey.hidden;

  // The farmer chases, searches and throws.
  const farmerEvents = stepFarmer(world.farmer, world.turkey, dt, true);
  if (farmerEvents.threwKnife) {
    world.events.push('thrownKnife');
    const farmer = world.farmer;
    world.items.push(
      createThrownKnife(farmer.x + 40, FIELD.groundY - 70, world.turkey.y + TURKEY.height / 2),
    );
  }
  if (farmerEvents.spotted) {
    world.events.push('spotted');
    showMessage(world, 'HE SAW YOU!', 1.2);
  }
  if (farmerEvents.lostTrail) {
    world.events.push('lostTrail');
    world.score += SCORE.lostFarmerBonus;
    showMessage(world, `LOST THE FARMER! +${SCORE.lostFarmerBonus}`, 1.4);
  }
  if (farmerEvents.caught) {
    world.lives -= 1;
    world.stats.hits += 1;
    if (world.lives > 0) {
      farmerPushedBack(world.farmer);
      hitTurkey(world.turkey);
      world.events.push('caught');
      showMessage(world, 'CAUGHT! YOU BURST FREE!', 1.6);
    } else {
      world.events.push('caught');
      endRun(world, 'caught');
    }
  }

  // Collisions with everything on the road.
  for (const item of world.items) {
    if (item.active) collide(world, item);
  }

  // Near misses: a hazard that slipped past without touching the turkey.
  for (const item of world.items) {
    if (!item.active || item.passed || !HAZARD_KINDS.has(item.kind)) continue;
    if (item.x + item.width < world.turkey.x) {
      item.passed = true;
      if (!world.turkey.onGround || world.turkey.hidden) {
        world.score += SCORE.nearMiss;
        world.stats.nearMiss += 1;
      }
    }
  }

  // The finish line: 1000 m, the forest gate.
  if (world.distance >= RUN_LENGTH_M && !world.over) {
    endRun(world, 'escaped');
    showMessage(world, 'ESCAPED! PARDONED!', 2);
  }

  // Sweep away what is gone.
  world.items = world.items.filter((item) => item.active && item.x > -240);
  return world.events;
}

/**
 * A simple autopilot: runs, jumps over the next ground hazard, hides only when the
 * farmer is really close and cover is near, dashes to open the gap, and waits out a
 * flaming oven instead of jumping into the fire. Used for the title-screen demo and
 * for staged screenshots, so the game can be shown playing itself.
 */
export function autopilotInput(world) {
  const turkey = world.turkey;
  const input = { dir: 0, jump: false, dash: false, hiding: false };

  // Dash whenever the farmer is close and the dash is ready.
  if (world.farmer.gapM < 10 && turkey.dashCd <= 0) input.dash = true;

  const ahead = world.items
    .filter((item) => item.active && item.x + item.width > turkey.x && item.x - turkey.x < 340)
    .sort((a, b) => a.x - b.x)[0];
  if (!ahead) return input;

  const distanceTo = ahead.x - turkey.x;

  // Hide only in real danger, and only when cover is right there.
  if (ahead.kind === 'cover' && world.farmer.gapM < 7) {
    input.hiding = true;
    return input;
  }

  if (ahead.kind === 'oven') {
    // Never jump into a flame: wait it out by drifting left, then jump the cold oven.
    if (ovenFlaming(ahead) || (ahead.phase === 'safe' && ahead.t > 0.8)) {
      input.dir = -1;
      return input;
    }
    if (distanceTo < 160) input.jump = turkey.onGround || turkey.jumps < 2;
    return input;
  }

  if (ahead.kind === 'pumpkin') {
    // Pumpkins roll toward the turkey, so jump earlier than for a fence.
    if (distanceTo < 230) input.jump = turkey.onGround || turkey.jumps < 2;
    return input;
  }

  if (ahead.kind === 'fence' || ahead.kind === 'bale' || ahead.kind === 'puddle') {
    if (distanceTo < 190) input.jump = turkey.onGround || turkey.jumps < 2;
    return input;
  }

  if (ahead.kind === 'knife' && !ahead.stuck && ahead.y < FIELD.groundY - 200 && distanceTo < 140) {
    // A knife is falling toward the turkey's spot: step left out of its way.
    input.dir = -1;
    return input;
  }

  if (ahead.kind === 'thrownKnife' && distanceTo < 130) {
    input.jump = turkey.onGround;
    return input;
  }

  // Corn hanging in the air is worth a jump.
  if ((ahead.kind === 'corn' || ahead.kind === 'goldCorn' || ahead.kind === 'feather') && ahead.y < FIELD.groundY - 80) {
    if (distanceTo < 130) input.jump = turkey.onGround;
  }

  return input;
}

/** Reset the world to a fresh run with the same seed. */
export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.best = world.best;
  return fresh;
}
