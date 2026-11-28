// The end screens: caught, and escaped. Both show the run's numbers, the best score,
// and how to play again. The caught screen is a roast joke the farmer would tell;
// the escaped screen is the pardon itself.

import { FIELD, PALETTE, FONT, RUN_LENGTH_M } from './config.js';
import { drawTurkey, drawFarmer } from './turkey-art.js';
import { readBest } from './title-screen.js';

function statsRows(world) {
  return [
    ['Score', String(Math.floor(world.score))],
    ['Distance', `${Math.floor(world.distance)} m of ${RUN_LENGTH_M} m`],
    ['Corn eaten', `${world.stats.corn}  ·  golden ${world.stats.goldCorn}`],
    ['Near misses', String(world.stats.nearMiss)],
    ['Times hidden', String(world.stats.hides)],
    ['Stumbles', String(world.stats.stumbles)],
    ['Time', `${world.time.toFixed(1)} s`],
  ];
}

function drawStats(ctx, world, y0) {
  const rows = statsRows(world);
  ctx.font = '18px ' + FONT;
  rows.forEach(([name, value], i) => {
    const y = y0 + i * 28;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(name, FIELD.width / 2 - 12, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(value, FIELD.width / 2 + 12, y);
  });
  return y0 + rows.length * 28;
}

function drawRestart(ctx, y) {
  const pulse = 0.65 + Math.sin(performance.now() / 250) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', FIELD.width / 2, y);
  ctx.globalAlpha = 1;
}

/** The caught screen: the farmer finally got his dinner — or did he? */
export function drawCaught(ctx, world) {
  const cx = FIELD.width / 2;
  ctx.fillStyle = 'rgba(60,20,16,0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // The pair stand at the sides, clear of the centred text and stats.
  const demoTurkey = { ...world.turkey, x: cx + 300, y: FIELD.groundY - 44, runPhase: 0, onGround: true, hidden: false, invulnT: 0, dashT: 0 };
  const demoFarmer = { ...world.farmer, x: cx - 360 };
  drawFarmer(ctx, demoFarmer, world.time, 'chase');
  drawTurkey(ctx, demoTurkey, world.time);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a7a';
  ctx.font = 'bold 72px ' + FONT;
  ctx.fillText('CAUGHT!', cx, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px ' + FONT;
  ctx.fillText('The farmer got his Thanksgiving dinner after all.', cx, 192);
  ctx.fillText('Tom was this close to the forest gate.', cx, 222);

  const endY = drawStats(ctx, world, 300);
  const best = Math.max(readBest(), Math.floor(world.score));
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '18px ' + FONT;
  ctx.fillText(`Best score: ${best}`, cx, endY + 34);
  drawRestart(ctx, endY + 84);
}

/** The escaped screen: Tom reached the forest gate and got his pardon. */
export function drawEscaped(ctx, world) {
  const cx = FIELD.width / 2;
  ctx.fillStyle = 'rgba(20,50,28,0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const demoTurkey = { ...world.turkey, x: cx + 300, y: FIELD.groundY - 44, runPhase: world.time * 6, onGround: true, hidden: false, invulnT: 0, dashT: 0 };
  drawTurkey(ctx, demoTurkey, world.time);
  const demoFarmer = { ...world.farmer, x: cx - 360 };
  drawFarmer(ctx, demoFarmer, world.time, 'search');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 72px ' + FONT;
  ctx.fillText('PARDONED!', cx, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px ' + FONT;
  ctx.fillText('Tom made it through the forest gate. No dinner tonight, farmer!', cx, 192);
  ctx.fillText('The whole farm is cheering — even the corn.', cx, 222);

  const endY = drawStats(ctx, world, 300);
  const best = Math.max(readBest(), Math.floor(world.score));
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px ' + FONT;
  ctx.fillText(`Best score: ${best}`, cx, endY + 34);
  drawRestart(ctx, endY + 84);
}
