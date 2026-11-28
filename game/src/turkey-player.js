// The turkey himself: Tom. Running, jumping (twice, the second a flap), hiding, dashing,
// stumbling and flashing invulnerable after a hit. Pure movement — the world decides
// what he runs into and the farmer decides how close he is.

import { FIELD, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.runX,
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    jumps: 0,
    onGround: true,
    hidden: false,
    hideT: 0,
    dashT: 0,
    dashCd: 0,
    invulnT: 0,
    stumbleT: 0,
    runPhase: 0,
    facing: 1,
  };
}

/** The turkey's forgiving hitbox, smaller than his drawing. */
export function turkeyHitbox(turkey) {
  const w = TURKEY.hitWidth;
  const h = TURKEY.hitHeight;
  return {
    x: turkey.x + (TURKEY.width - w) / 2,
    y: turkey.y + (TURKEY.height - h) / 2,
    width: w,
    height: h,
  };
}

/**
 * One fixed step of movement. `input` is { dir, jump, dash, hiding, nearCover }.
 * Returns a small event object the world turns into sounds and messages.
 */
export function stepTurkey(turkey, input, dt, scrollSpeed) {
  const events = { jumped: false, dashed: false, landed: false };
  const wasAirborne = !turkey.onGround;

  // Horizontal control: the turkey runs at his place on the screen, the world scrolls.
  turkey.x += input.dir * TURKEY.moveSpeed * dt;
  turkey.x = Math.min(TURKEY.maxX, Math.max(TURKEY.minX, turkey.x));
  if (input.dir !== 0) turkey.facing = input.dir;

  // Dashing: a short burst of speed with a cooldown.
  if (input.dash && turkey.dashCd <= 0 && turkey.dashT <= 0) {
    turkey.dashT = TURKEY.dashTime;
    turkey.dashCd = TURKEY.dashCooldown;
    events.dashed = true;
  }
  if (turkey.dashT > 0) turkey.dashT -= dt;
  if (turkey.dashCd > 0) turkey.dashCd -= dt;

  // Jumping: once from the ground, once more in the air with a flap.
  if (input.jump && turkey.jumps < TURKEY.maxJumps) {
    turkey.vy = -TURKEY.jumpSpeed;
    turkey.jumps += 1;
    turkey.onGround = false;
    events.jumped = true;
  }

  // Gravity and landing.
  turkey.vy += TURKEY.gravity * dt;
  turkey.y += turkey.vy * dt;
  const floor = FIELD.groundY - TURKEY.height;
  if (turkey.y >= floor) {
    turkey.y = floor;
    turkey.vy = 0;
    turkey.jumps = 0;
    turkey.onGround = true;
    if (wasAirborne) events.landed = true;
  }

  // Hiding: only on the ground, only beside cover, and it stops the run.
  if (input.hiding && turkey.onGround && input.nearCover) {
    turkey.hidden = true;
    turkey.hideT += dt;
  } else {
    turkey.hidden = false;
    turkey.hideT = 0;
  }

  if (turkey.invulnT > 0) turkey.invulnT -= dt;
  if (turkey.stumbleT > 0) turkey.stumbleT -= dt;

  // Legs and wings animate with the ground speed.
  turkey.runPhase += dt * (scrollSpeed / 34);

  return events;
}

/** A stumble: the turkey trips, slows down, and the farmer gains on him. */
export function stumbleTurkey(turkey) {
  turkey.stumbleT = 0.55;
}

/** A hit: a life is lost elsewhere; here the turkey flashes invulnerable. */
export function hitTurkey(turkey) {
  turkey.invulnT = TURKEY.invulnerable;
  turkey.vy = -320;
  turkey.onGround = false;
}

/** Current ground speed, including dash and stumble. */
export function turkeySpeed(turkey, baseSpeed) {
  let speed = baseSpeed;
  if (turkey.dashT > 0) speed += TURKEY.dashSpeed;
  if (turkey.stumbleT > 0) speed *= 0.55;
  return speed;
}
