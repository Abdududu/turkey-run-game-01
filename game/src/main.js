// Boot and game loop: screens (title, play, paused, over), the fixed-step simulation,
// rendering, sounds, and the test hooks the grader-style checks use. The world is
// stepped at a fixed 1/60 s so the same inputs always give the same run.

import { FIELD, STEP } from './config.js';
import { createWorld, stepWorld, autopilotInput } from './world.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_JUMP, ACTION_DASH, ACTION_MUTE } from './input.js';
import { createSound } from './sound-effects.js';
import { drawScene } from './render.js';
import { drawHud, drawHint } from './hud-score-distance-lives.js';
import { drawTitle, saveBest } from './title-screen.js';
import { drawCaught, drawEscaped } from './end-screen-caught-escaped.js';
import { drawPause } from './pause-menu.js';
import { stageFor } from './farmyard-stages.js';
import { stageShots } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const sound = createSound();
const input = createInput(canvas);

let screen = 'title';
let world = createWorld(1);
let demoWorld = createWorld(7);
let autopilot = false;
let playTime = 0;

const SOUND_FOR_EVENT = {
  jump: () => sound.jump(),
  dash: () => sound.dash(),
  corn: () => sound.corn(),
  goldCorn: () => sound.goldCorn(),
  chili: () => sound.chili(),
  feather: () => sound.feather(),
  stumble: () => sound.stumble(),
  hit: () => sound.hit(),
  caught: () => sound.caught(),
  burst: () => sound.ovenBurst(),
  thrownKnife: () => sound.knifeThrow(),
  spotted: () => sound.spotted(),
  lostTrail: () => sound.gobble(),
  stage: () => sound.stageClear(),
  escaped: () => sound.escaped(),
};

function playSounds(events) {
  for (const event of events) {
    const play = SOUND_FOR_EVENT[event];
    if (play) play();
  }
}

function startGame(seed) {
  world = createWorld(typeof seed === 'number' ? seed : Math.floor(Math.random() * 100000) + 1);
  screen = 'play';
  playTime = 0;
}

function backToTitle() {
  demoWorld = createWorld(7);
  screen = 'title';
}

function currentInput() {
  if (autopilot) return autopilotInput(world);
  return {
    dir: input.direction(),
    jump: false,
    dash: false,
    hiding: input.hiding(),
  };
}

/** One fixed simulation step, driven by the live keyboard or the autopilot. */
function stepFixed(dt) {
  const actions = input.takeActions();
  if (actions & ACTION_MUTE) {
    const muted = sound.toggleMute();
    window.__muted = muted;
  }
  if (actions & ACTION_PAUSE) {
    if (screen === 'play') screen = 'paused';
    else if (screen === 'paused') screen = 'play';
  }

  if (screen === 'title') {
    // The demo farm runs behind the title; restart it if the demo turkey is caught.
    stepWorld(demoWorld, dt, autopilotInput(demoWorld));
    if (demoWorld.over) demoWorld = createWorld(7);
    if (actions & ACTION_CONFIRM) {
      sound.unlock();
      startGame();
    }
    return;
  }

  if (screen === 'paused') {
    if (actions & ACTION_CONFIRM) screen = 'play';
    return;
  }

  if (screen === 'over') {
    if (actions & ACTION_CONFIRM) startGame();
    return;
  }

  // Playing.
  playTime += dt;
  const live = currentInput();
  if (actions & ACTION_JUMP) live.jump = true;
  if (actions & ACTION_DASH) live.dash = true;
  const events = stepWorld(world, dt, live);
  playSounds(events);
  if (world.over) {
    saveBest(world.score);
    screen = 'over';
  }
}

function render() {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (screen === 'title') {
    // The demo turkey and farmer run as a hero pair under the title.
    demoWorld.turkey.x = FIELD.width / 2 - 190;
    demoWorld.farmer.gapM = 14;
    drawScene(ctx, demoWorld);
    drawTitle(ctx, demoWorld, demoWorld.time);
    return;
  }
  drawScene(ctx, world);
  if (screen === 'play' || screen === 'paused') {
    drawHud(ctx, world, sound.isMuted());
    if (playTime < 7) drawHint(ctx, 'SPACE jump · ↓ hide in cover · SHIFT dash · P pause');
  }
  if (screen === 'paused') drawPause(ctx);
  if (screen === 'over') {
    if (world.escaped) drawEscaped(ctx, world);
    else drawCaught(ctx, world);
  }
}

// Restart with R on the end screen and while paused; click also restarts.
window.addEventListener('keydown', (event) => {
  if ((event.key === 'r' || event.key === 'R') && (screen === 'over' || screen === 'paused')) {
    startGame();
  }
});

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  while (accumulator >= STEP) {
    stepFixed(STEP);
    accumulator -= STEP;
  }
  render();
  requestAnimationFrame(frame);
}

/** Plain-language summary of the game state, for automated checks. */
function renderGameToText() {
  const stage = stageFor(world.distance);
  const items = world.items.filter((item) => item.active).length;
  return [
    `screen=${screen}`,
    `title=Pardon or Perish — Tom's Great Escape`,
    `score=${Math.floor(world.score)}`,
    `distance=${Math.floor(world.distance)}m`,
    `lives=${world.lives}`,
    `farmer_gap=${world.farmer.gapM.toFixed(1)}m`,
    `stage=${stage.name}`,
    `items_on_screen=${items}`,
    `over=${world.over}`,
    `escaped=${world.escaped}`,
  ].join(' ');
}

/** Advance the simulation by a fixed number of milliseconds, deterministically. */
function advanceTime(ms) {
  const steps = Math.max(0, Math.round(ms / 1000 / STEP));
  for (let i = 0; i < steps; i += 1) stepFixed(STEP);
  render();
}

window.__game = {
  get screen() {
    return screen;
  },
  get world() {
    return world;
  },
  start: startGame,
  backToTitle,
  setAutopilot(value) {
    autopilot = Boolean(value);
  },
  advanceTime,
};
window.render_game_to_text = renderGameToText;
window.advanceTime = advanceTime;
window.__muted = false;

// Screenshot staging (?shot=...) takes over the page instead of the live loop, and the
// staged world becomes the shared state so the test hooks describe the staged scene.
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  const staged = stageShots(ctx, params);
  world = staged.world;
  screen = staged.screen;
  if (staged.demoWorld) demoWorld = staged.demoWorld;
} else {
  requestAnimationFrame(frame);
}
