// Pardon or Perish — Tom's Great Escape
// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. All art is drawn in code: flat autumn colours, no image files.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Pixels per metre of distance. The escape run is 1000 m long. */
export const PX_PER_M = 32;
export const RUN_LENGTH_M = 1000;

export const TURKEY = {
  width: 56,
  height: 44,
  /** Hitbox is smaller than the drawing, so near misses feel fair. */
  hitWidth: 44,
  hitHeight: 34,
  runX: 300,
  minX: 70,
  maxX: 920,
  moveSpeed: 300,
  jumpSpeed: 760,
  gravity: 2100,
  maxJumps: 2,
  dashSpeed: 620,
  dashTime: 0.35,
  dashCooldown: 1.2,
  invulnerable: 1.5,
};

export const FARMER = {
  startGapM: 30,
  maxGapM: 42,
  /** Gap closes this fast while the farmer rubber-bands in from far behind. */
  closeInRate: 1.2,
  /** Gap opens this fast while the turkey runs clean at full speed. */
  pullAwayRate: 0.25,
  /** Gap opens this fast while the farmer eases off very close in. */
  easeOffRate: 0.3,
  /** Metres the farmer gains on a stumble, and on a hit. */
  stumbleGainM: 12,
  hitGainM: 12,
  /** Metres the farmer is pushed back when the turkey bursts free after a catch. */
  burstBackM: 28,
  /** How close he gets before he starts throwing carving knives. */
  throwRangeM: 20,
  throwCooldown: 2.6,
  searchTime: 2.5,
  spotSprintTime: 1.5,
};

export const LIVES = 3;
export const MAX_LIVES = 5;

export const SCORE = {
  perMetre: 1,
  corn: 10,
  goldCorn: 50,
  nearMiss: 5,
  stageBonus: 250,
  escapeBonus: 1000,
  lostFarmerBonus: 50,
};

export const HAZARD = {
  fenceWidth: 26,
  fenceHeight: 64,
  baleWidth: 74,
  baleHeight: 58,
  coverWidth: 96,
  coverHeight: 72,
  ovenWidth: 92,
  ovenHeight: 112,
  ovenCycle: 2.2,
  ovenFlameTime: 0.8,
  ovenFlameHeight: 78,
  knifeWidth: 14,
  knifeHeight: 48,
  knifeFallSpeed: 420,
  thrownKnifeSpeed: 560,
  pumpkinRadius: 26,
  pumpkinSpeed: 190,
  puddleWidth: 96,
  puddleHeight: 12,
};

export const PICKUP = {
  cornSize: 26,
  goldCornSize: 30,
  chiliTime: 3,
  chiliMultiplier: 1.35,
};

export const PALETTE = {
  skyTop: '#f7b267',
  skyMid: '#f4845f',
  skyLow: '#f7ede2',
  sun: '#ffd166',
  cloud: '#fff3e0',
  hillFar: '#c98f4e',
  hillNear: '#a4713a',
  ground: '#7a5230',
  groundTop: '#9c6b3f',
  grass: '#7fae4c',
  barnRed: '#b3402e',
  barnRoof: '#7c2d1e',
  kitchenWall: '#e8dcc8',
  forestDark: '#2f5d3a',
  forestMid: '#3e7a4a',
  turkeyBody: '#8a5230',
  turkeyWing: '#6e3f22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c9a227'],
  turkeyHead: '#e8e0d0',
  turkeyBeak: '#e8a33c',
  turkeyWattle: '#e5534b',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#33507a',
  farmerHat: '#d9a441',
  farmerSkin: '#e8b98a',
  ovenBody: '#3a3f4a',
  ovenDoor: '#22252c',
  flame: ['#ff9f1c', '#ff6b35', '#ffd166'],
  knifeBlade: '#dfe3e8',
  knifeHandle: '#5a3a22',
  corn: '#f2c94c',
  goldCorn: '#ffd700',
  chili: '#d62828',
  feather: '#f4f1ea',
  panel: '#26221c',
  panelEdge: '#c9a227',
  text: '#fff8ec',
  textDark: '#2b2118',
  muted: '#cbb89a',
  danger: '#e5383b',
  good: '#43aa4b',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'pardon-or-perish.best';
