// The oven: the kitchen stage's signature danger. It sits on the ground and breathes
// fire on a fixed cycle — a safe window, then a burst of flame straight up. Touching
// the flame costs a life; touching the cold oven only trips the turkey.

import { HAZARD } from './config.js';

export function createOven(x, groundY) {
  return {
    kind: 'oven',
    x,
    y: groundY - HAZARD.ovenHeight,
    width: HAZARD.ovenWidth,
    height: HAZARD.ovenHeight,
    phase: 'safe',
    t: 0,
    active: true,
  };
}

/**
 * One fixed step of the oven's cycle. Returns 'burst' on the exact step the flame
 * starts, so the world can play the sound; otherwise null.
 */
export function stepOven(oven, dt) {
  oven.t += dt;
  if (oven.phase === 'safe' && oven.t >= HAZARD.ovenCycle - HAZARD.ovenFlameTime) {
    oven.phase = 'flame';
    oven.t = 0;
    return 'burst';
  }
  if (oven.phase === 'flame' && oven.t >= HAZARD.ovenFlameTime) {
    oven.phase = 'safe';
    oven.t = 0;
  }
  return null;
}

/** True while the flame is up. */
export function ovenFlaming(oven) {
  return oven.phase === 'flame';
}

/** The flame's rectangle, for collision: a column above the oven's mouth. */
export function ovenFlameRect(oven) {
  return {
    x: oven.x + 14,
    y: oven.y - HAZARD.ovenFlameHeight,
    width: oven.width - 28,
    height: HAZARD.ovenFlameHeight,
  };
}
