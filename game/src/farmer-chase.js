// The farmer: the chase itself. He runs behind the turkey at a gap measured in metres,
// rubber-bands so he stays a threat without ever catching up for free, searches the
// turkey's last hiding spot when he loses sight of him, and sprints when he spots him.
// He throws carving knives when he gets close enough.

import { FARMER, TURKEY } from './config.js';

export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_SPOT = 'spot';

/**
 * Where the farmer is drawn on screen. The gap is in metres, but metres are
 * compressed to pixels so the farmer stays visible: at 30 m he is at the left edge,
 * at 8 m he is right behind the turkey, at 0 m he has caught him.
 */
export function farmerScreenX(turkeyX, gapM) {
  return turkeyX - 46 - gapM * 6.5;
}

export function createFarmer() {
  return {
    gapM: FARMER.startGapM,
    mode: FARMER_CHASE,
    modeT: 0,
    throwCd: 1.5,
    searchX: 0,
    /** Screen x of the farmer, recomputed every step. */
    x: farmerScreenX(TURKEY.runX, FARMER.startGapM),
    yellT: 0,
  };
}

/**
 * One fixed step of the chase. `turkey` is the turkey state; `running` is false while
 * the turkey hides or the game is on a title screen. Returns events for sounds and
 * messages: { caught, threwKnife, spotted, lostTrail }.
 */
export function stepFarmer(farmer, turkey, dt, running) {
  const events = { caught: false, threwKnife: false, spotted: false, lostTrail: false };

  if (farmer.throwCd > 0) farmer.throwCd -= dt;
  if (farmer.yellT > 0) farmer.yellT -= dt;

  if (!running) {
    farmer.x = farmerScreenX(turkey.x, farmer.gapM);
    return events;
  }

  // The turkey vanished into cover: go and search his last spot.
  if (turkey.hidden && farmer.mode === FARMER_CHASE) {
    farmer.mode = FARMER_SEARCH;
    farmer.modeT = FARMER.searchTime;
    farmer.searchX = turkey.x;
  }

  // Caught: the gap is gone. Checked before any drift, so a farmer who has closed
  // in can never be rescued by the rubber band.
  if (farmer.gapM <= 1.0 && farmer.mode !== FARMER_SEARCH) {
    farmer.x = farmerScreenX(turkey.x, farmer.gapM);
    events.caught = true;
    return events;
  }

  if (farmer.mode === FARMER_SEARCH) {
    // Walk toward the hiding spot and look around.
    const targetX = farmer.searchX - 60;
    farmer.x += Math.sign(targetX - farmer.x) * 140 * dt;
    farmer.modeT -= dt;
    // He spots the turkey the moment it steps out of cover nearby.
    if (!turkey.hidden && Math.abs(turkey.x - farmer.x) < 260) {
      farmer.mode = FARMER_SPOT;
      farmer.modeT = FARMER.spotSprintTime;
      farmer.yellT = 1.2;
      events.spotted = true;
    } else if (farmer.modeT <= 0) {
      // Gave up: the trail is cold and the gap opens again.
      farmer.gapM = Math.min(FARMER.maxGapM, farmer.gapM + 8);
      farmer.mode = FARMER_CHASE;
      events.lostTrail = true;
    }
  } else if (farmer.mode === FARMER_SPOT) {
    // He saw the turkey: sprint, gap closing fast.
    farmer.gapM -= 3 * dt;
    farmer.modeT -= dt;
    if (farmer.modeT <= 0) farmer.mode = FARMER_CHASE;
  } else {
    // The ordinary chase: rubber-band so he stays threatening but fair. Very close
    // in he stops easing off — at three metres he is on the turkey's tail.
    if (farmer.gapM > 30) farmer.gapM -= FARMER.closeInRate * dt;
    else if (farmer.gapM >= 3 && farmer.gapM < 8) farmer.gapM += FARMER.easeOffRate * dt;
    else if (farmer.gapM >= 8) farmer.gapM += FARMER.pullAwayRate * dt;
    farmer.gapM = Math.min(FARMER.maxGapM, farmer.gapM);
  }

  // Throwing a carving knife when he is close enough.
  if (farmer.gapM < FARMER.throwRangeM && farmer.throwCd <= 0 && farmer.mode !== FARMER_SEARCH) {
    farmer.throwCd = FARMER.throwCooldown;
    events.threwKnife = true;
  }

  // While searching he walks to the hiding spot himself; otherwise his screen
  // position follows the gap.
  if (farmer.mode !== FARMER_SEARCH) farmer.x = farmerScreenX(turkey.x, farmer.gapM);
  if (farmer.gapM <= 0.5) events.caught = true;
  return events;
}

/** The farmer gains metres on the turkey — a stumble or a hit. */
export function farmerGains(farmer, metres) {
  farmer.gapM = Math.max(0.5, farmer.gapM - metres);
}

/** The turkey burst free after a catch: the farmer is thrown far back. */
export function farmerPushedBack(farmer) {
  farmer.gapM = FARMER.burstBackM;
  farmer.mode = FARMER_CHASE;
  farmer.modeT = 0;
}
