// The pause menu: a small card over the frozen scene with the controls on it, so a
// player who pauses mid-chase can remember how to hide.

import { FIELD, PALETTE, FONT } from './config.js';

export function drawPause(ctx) {
  const cx = FIELD.width / 2;
  ctx.fillStyle = 'rgba(38,34,28,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const cardW = 480;
  const cardH = 240;
  const cardX = cx - cardW / 2;
  const cardY = FIELD.height / 2 - cardH / 2;
  ctx.fillStyle = 'rgba(38,34,28,0.92)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 40px ' + FONT;
  ctx.fillText('PAUSED', cx, cardY + 58);

  ctx.font = '18px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('The farmer waits. He is patient. He is hungry.', cx, cardY + 92);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 17px ' + FONT;
  const rows = [
    ['← →  /  A D', 'run'],
    ['SPACE  /  W  /  ↑', 'jump (twice)'],
    ['↓  /  S  near cover', 'hide'],
    ['SHIFT', 'dash'],
  ];
  rows.forEach(([keys, what], i) => {
    const y = cardY + 132 + i * 24;
    ctx.fillText(keys, cardX + 40, y);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(what, cardX + 240, y);
    ctx.fillStyle = '#ffd166';
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px ' + FONT;
  ctx.fillText('Press P or click to keep running', cx, cardY + cardH - 16);
}
