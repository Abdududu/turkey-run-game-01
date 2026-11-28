// The HUD: score, distance, lives, the farmer's gap, the stage, and the speed boost.
// Everything the player needs to judge the chase at a glance, in one top bar and a
// thin distance track underneath it.

import { FIELD, PALETTE, FONT, RUN_LENGTH_M, FARMER } from './config.js';
import { stageFor, metresLeft } from './farmyard-stages.js';

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(38,34,28,0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function label(ctx, text, x, y) {
  ctx.font = 'bold 12px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
}

function value(ctx, text, x, y) {
  ctx.font = 'bold 24px ' + FONT;
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
}

function drawFeatherIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.fillStyle = filled ? PALETTE.feather : 'rgba(244,241,234,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = filled ? '#c9a227' : 'rgba(244,241,234,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
}

/** Draw the HUD over the scene. `muted` shows the sound state. */
export function drawHud(ctx, world, muted) {
  const stage = stageFor(world.distance);
  const left = Math.max(0, Math.floor(metresLeft(world.distance)));

  panel(ctx, 16, 12, 1248, 64);

  // Score.
  label(ctx, 'SCORE', 32, 32);
  value(ctx, String(Math.floor(world.score)), 32, 58);

  // Distance with a progress track to the forest gate.
  label(ctx, 'DISTANCE', 190, 32);
  value(ctx, `${Math.floor(world.distance)} m`, 190, 58);
  const trackX = 330;
  const trackY = 46;
  const trackW = 300;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.roundRect(trackX, trackY - 6, trackW, 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.good;
  ctx.beginPath();
  ctx.roundRect(trackX, trackY - 6, Math.max(8, (trackW * world.distance) / RUN_LENGTH_M), 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 12px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText(`${left} m to the gate`, trackX, 30);

  // Lives as feathers.
  label(ctx, 'LIVES', 660, 32);
  for (let i = 0; i < 5; i += 1) {
    drawFeatherIcon(ctx, 676 + i * 22, 50, i < world.lives);
  }

  // The farmer's gap: a bar that drains as he closes in, red when he is close.
  label(ctx, 'FARMER', 800, 32);
  const gap = Math.max(0, world.farmer.gapM);
  const gapW = 150;
  const gapRatio = Math.min(1, gap / FARMER.maxGapM);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.roundRect(800, 40, gapW, 14, 7);
  ctx.fill();
  ctx.fillStyle = gap < 8 ? PALETTE.danger : gap < 18 ? '#ff9f1c' : PALETTE.good;
  ctx.beginPath();
  ctx.roundRect(800, 40, Math.max(6, gapW * gapRatio), 14, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 14px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText(`${gap.toFixed(0)} m behind`, 960, 53);

  // Stage.
  label(ctx, 'STAGE', 1080, 32);
  ctx.font = 'bold 20px ' + FONT;
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.fillText(stage.name, 1080, 56);

  // Sound state.
  ctx.font = 'bold 12px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'MUTED (M)' : 'SOUND ON (M)', 1248, 68);
}

/** The "press to start" hint at the bottom of the screen. */
export function drawHint(ctx, text) {
  ctx.font = 'bold 16px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(38,34,28,0.75)';
  const width = ctx.measureText(text).width + 36;
  ctx.beginPath();
  ctx.roundRect(FIELD.width / 2 - width / 2, FIELD.height - 42, width, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(text, FIELD.width / 2, FIELD.height - 21);
}
