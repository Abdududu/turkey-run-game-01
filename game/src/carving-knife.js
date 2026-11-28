// Carving knives: the farmer's weapon. Two kinds live in the world:
//  - a knife dropped from the sky, spinning as it falls (kitchen stage and late barn);
//  - a knife the farmer throws at the turkey, flying straight with a slight drop.
// Both are dodged the same way: move, jump, or hide. A thrown knife keeps flying
// until it leaves the screen; a falling one sticks in the ground and fades.

import { HAZARD } from './config.js';

export function createFallingKnife(x, y) {
  return {
    kind: 'knife',
    x,
    y,
    width: HAZARD.knifeWidth,
    height: HAZARD.knifeHeight,
    vy: HAZARD.knifeFallSpeed,
    vx: 0,
    spin: 0,
    stuck: false,
    fadeT: 0,
    active: true,
  };
}

export function createThrownKnife(x, y, targetY) {
  // Aim at where the turkey is, with a slight downward arc.
  const vx = -HAZARD.thrownKnifeSpeed;
  const vy = (targetY - y) / 0.6;
  return {
    kind: 'thrownKnife',
    x,
    y,
    width: HAZARD.knifeWidth,
    height: HAZARD.knifeHeight,
    vx,
    vy,
    spin: 0,
    active: true,
  };
}

/** One fixed step of a knife's flight. */
export function stepKnife(knife, dt) {
  if (!knife.active) return;
  knife.spin += dt * 11;
  if (knife.kind === 'knife') {
    if (!knife.stuck) {
      knife.y += knife.vy * dt;
      knife.x += Math.sin(knife.spin * 0.4) * 12 * dt;
    } else {
      knife.fadeT += dt;
      if (knife.fadeT > 1.2) knife.active = false;
    }
  } else {
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.vy += 420 * dt;
    if (knife.x < -60 || knife.y > 760) knife.active = false;
  }
}

/** A falling knife that reached the ground sticks there. */
export function stickKnife(knife, groundY) {
  if (knife.kind !== 'knife' || knife.stuck) return;
  knife.y = groundY - knife.height;
  knife.stuck = true;
  knife.spin = 0;
  knife.vy = 0;
}

/** The knife's hitbox, a little narrower than its drawing. */
export function knifeHitbox(knife) {
  return {
    x: knife.x + 3,
    y: knife.y + 4,
    width: knife.width - 6,
    height: knife.height - 8,
  };
}
