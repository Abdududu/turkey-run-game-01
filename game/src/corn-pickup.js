// Pickups: the reason to risk a line. Corn for points, golden corn for big points,
// a red chili for a burst of speed, and a rare feather that gives a life back.
// Each pickup knows its own points and its own effect; the world only calls apply.

import { SCORE, PICKUP } from './config.js';

export const PICKUP_CORN = 'corn';
export const PICKUP_GOLD_CORN = 'goldCorn';
export const PICKUP_CHILI = 'chili';
export const PICKUP_FEATHER = 'feather';

export function createCorn(x, y) {
  return { kind: PICKUP_CORN, x, y, width: PICKUP.cornSize, height: PICKUP.cornSize, bobT: 0, active: true };
}

export function createGoldCorn(x, y) {
  return { kind: PICKUP_GOLD_CORN, x, y, width: PICKUP.goldCornSize, height: PICKUP.goldCornSize, bobT: 0, active: true };
}

export function createChili(x, y) {
  return { kind: PICKUP_CHILI, x, y, width: 26, height: 30, bobT: 0, active: true };
}

export function createFeather(x, y) {
  return { kind: PICKUP_FEATHER, x, y, width: 30, height: 22, bobT: 0, active: true };
}

/** Pickups bob in place so the eye finds them. */
export function stepPickup(pickup, dt) {
  pickup.bobT += dt;
}

/** Vertical bob offset for the draw, in pixels. */
export function pickupBob(pickup) {
  return Math.sin(pickup.bobT * 3) * 4;
}

/**
 * Apply a pickup to the world state. Returns the sound name the world should play
 * ('corn', 'goldCorn', 'chili' or 'feather'), and mutates score/lives/boost.
 */
export function applyPickup(state, pickup) {
  pickup.active = false;
  if (pickup.kind === PICKUP_CORN) {
    state.score += SCORE.corn;
    state.stats.corn += 1;
    return 'corn';
  }
  if (pickup.kind === PICKUP_GOLD_CORN) {
    state.score += SCORE.goldCorn;
    state.stats.goldCorn += 1;
    return 'goldCorn';
  }
  if (pickup.kind === PICKUP_CHILI) {
    state.chiliT = PICKUP.chiliTime;
    state.stats.chili += 1;
    return 'chili';
  }
  if (pickup.kind === PICKUP_FEATHER) {
    state.lives = Math.min(5, state.lives + 1);
    state.stats.feathers += 1;
    return 'feather';
  }
  return null;
}
