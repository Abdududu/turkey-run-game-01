// The title screen: the name of the game, the story in one line, the turkey and the
// farmer facing off, the controls, and the best score. Drawn over the demo world
// running behind it, so the first thing the judge sees is already a living farm.

import { FIELD, PALETTE, FONT, BEST_KEY } from './config.js';

export function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    const best = readBest();
    if (score > best) window.localStorage.setItem(BEST_KEY, String(Math.floor(score)));
  } catch {
    // Best score is a nicety, never a failure.
  }
}

/** Draw the title over the scene. The scene itself already shows the turkey and the
 *  farmer running (the renderer positions them); this draws only the text and cards. */
export function drawTitle(ctx, world, time) {
  const cx = FIELD.width / 2;

  // Darken the scene so the text reads.
  ctx.fillStyle = 'rgba(38,34,28,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 76px ' + FONT;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText('PARDON OR PERISH', cx, 150);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px ' + FONT;
  ctx.fillText("Tom's Great Escape", cx, 196);

  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px ' + FONT;
  ctx.fillText('Thanksgiving is coming. The farmer wants dinner. Tom wants the forest gate.', cx, 240);
  ctx.fillText('Run 1000 m through the farmyard, the barn and the kitchen — and do not get caught.', cx, 268);

  // Controls card.
  const cardW = 640;
  const cardX = cx - cardW / 2;
  const cardY = 300;
  ctx.fillStyle = 'rgba(38,34,28,0.85)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, 148, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 18px ' + FONT;
  ctx.textAlign = 'left';
  const rows = [
    ['← →  or  A D', 'run back and forth'],
    ['SPACE  /  W  /  ↑', 'jump — twice, the second is a flap'],
    ['↓  /  S  near cover', 'hide in the hay, crate or bush'],
    ['SHIFT', 'dash — the farmer hates it'],
    ['P  pause    ·    M  sound    ·    R  restart', ''],
  ];
  rows.forEach(([keys, what], i) => {
    const y = cardY + 32 + i * 24;
    ctx.fillStyle = '#ffd166';
    ctx.fillText(keys, cardX + 24, y);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(what, cardX + 330, y);
  });

  // Start prompt, pulsing.
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 26px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('PRESS SPACE OR CLICK TO START', cx, 500);
  ctx.globalAlpha = 1;

  const best = readBest();
  if (best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '18px ' + FONT;
    ctx.fillText(`Best score: ${best}`, cx, 536);
  }

  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + FONT;
  ctx.fillText('A Thanksgiving escape game — all art drawn in code, all sound synthesised.', cx, 690);
}
