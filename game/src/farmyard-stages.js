// The stages of the escape: farmyard, barn, kitchen, forest gate. Each stage covers
// 250 m of the 1000 m run, runs faster than the last, spawns its dangers closer
// together, and paints the background in its own colours. The kitchen is where the
// ovens and the falling knives live; the forest gate is the sprint home.

import { RUN_LENGTH_M } from './config.js';

export const STAGES = [
  {
    name: 'FARMYARD',
    tagline: 'The farm yard — run, Tom, run!',
    from: 0,
    to: 250,
    speedMul: 1.0,
    spawnGap: [40, 70],
    skyTop: '#f7b267',
    skyMid: '#f4845f',
    hillFar: '#c98f4e',
    hillNear: '#a4713a',
    ground: '#7a5230',
  },
  {
    name: 'BARN',
    tagline: 'Through the barn — mind the bales!',
    from: 250,
    to: 500,
    speedMul: 1.12,
    spawnGap: [36, 62],
    skyTop: '#e8965a',
    skyMid: '#d96a4f',
    hillFar: '#b57a3e',
    hillNear: '#8f5c2e',
    ground: '#6b4526',
  },
  {
    name: 'KITCHEN',
    tagline: 'The kitchen — ovens and knives!',
    from: 500,
    to: 750,
    speedMul: 1.25,
    spawnGap: [32, 56],
    skyTop: '#d97b4f',
    skyMid: '#b84a3a',
    hillFar: '#9c6b3a',
    hillNear: '#7d5230',
    ground: '#5d3d24',
  },
  {
    name: 'FOREST GATE',
    tagline: 'The forest gate — freedom is close!',
    from: 750,
    to: RUN_LENGTH_M,
    speedMul: 1.4,
    spawnGap: [28, 50],
    skyTop: '#e8a35c',
    skyMid: '#7a9e5f',
    hillFar: '#3e7a4a',
    hillNear: '#2f5d3a',
    ground: '#4a5d2e',
  },
];

/** The stage for a distance, in metres. */
export function stageFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}

/** The stage index for a distance, in metres. */
export function stageIndexFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

/** True when the distance has just crossed into a later stage. */
export function crossedStage(fromDistance, toDistance) {
  return stageIndexFor(toDistance) > stageIndexFor(fromDistance);
}

/** Metres left in the run, for the HUD. */
export function metresLeft(distance) {
  return Math.max(0, RUN_LENGTH_M - distance);
}
