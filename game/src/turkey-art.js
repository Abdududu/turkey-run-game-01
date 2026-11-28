// All the art, drawn in code — flat autumn colours, no image files. Every drawing
// function takes the canvas context and draws at the given position, so the renderer
// and the title screen share the same turkey, farmer and oven.

import { PALETTE, TURKEY, HAZARD } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leg(ctx, x, y, phase, colour) {
  const swing = Math.sin(phase) * 10;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + swing, y + 14);
  ctx.lineTo(x + swing + 4, y + 20);
  ctx.stroke();
}

/** Tom the turkey, mid-run. `phase` drives the legs and wings; `airborne` flaps. */
export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const hidden = turkey.hidden;
  const phase = turkey.runPhase;
  const airborne = !turkey.onGround;
  const flash = turkey.invulnT > 0 && Math.floor(time * 12) % 2 === 0;
  if (flash) ctx.globalAlpha = 0.35;

  ctx.save();
  ctx.translate(x, y);

  if (hidden) {
    // Crouched low inside the cover: only the tail fan and a beak poke out.
    ctx.scale(1, 0.62);
    ctx.translate(0, 16);
  }

  // Tail fan: five feathers, swaying with the run.
  const tailColours = PALETTE.turkeyTail;
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(phase * 2 + i) * 0.05;
    ctx.save();
    ctx.translate(14, 22);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = tailColours[i % tailColours.length];
    ctx.beginPath();
    ctx.ellipse(0, -16, 7, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4f1ea';
    ctx.beginPath();
    ctx.ellipse(0, -26, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  const legPhase = airborne ? 0.6 : phase;
  leg(ctx, 26, 38, legPhase, '#e8a33c');
  leg(ctx, 36, 38, legPhase + Math.PI, '#e8a33c');

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 30, 24, 22, 17);

  // Wing: flaps hard when airborne or dashing, tucks while running.
  const flap = airborne || turkey.dashT > 0 ? Math.sin(time * 26) * 0.9 : Math.sin(phase) * 0.15;
  ctx.save();
  ctx.translate(28, 20);
  ctx.rotate(-0.5 - flap * 0.4);
  ctx.fillStyle = PALETTE.turkeyWing;
  ellipse(ctx, -6, 0, 13, 8);
  ctx.restore();

  // Neck and head, facing right.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(48, 8, 6, 12, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(52, -2, 9, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(59, -4);
  ctx.lineTo(70, -1);
  ctx.lineTo(59, 2);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(57, 6, 3, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#26221c';
  ctx.beginPath();
  ctx.arc(54, -4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(55, -5, 0.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.globalAlpha = 1;
}

/** The farmer, mid-chase, pitchfork in hand. `mode` adds "?" or "!" above his hat. */
export function drawFarmer(ctx, farmer, time, mode) {
  const x = farmer.x;
  const groundY = 620;
  const phase = time * 9;
  const bob = Math.abs(Math.sin(phase)) * 3;

  ctx.save();
  ctx.translate(x, groundY - 96 + bob);

  // Legs.
  leg(ctx, 20, 66, phase, '#33507a');
  leg(ctx, 34, 66, phase + Math.PI, '#33507a');

  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(10, 30, 34, 38);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(8, 22, 38, 18);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(14, 22, 6, 16);
  ctx.fillRect(34, 22, 6, 16);

  // Head and hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(27, 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.fillRect(14, 2, 26, 5);
  ctx.beginPath();
  ctx.ellipse(27, 2, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(18, -8, 18, 11);
  // Moustache.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(20, 16, 14, 3);
  // Eye, always looking at the turkey.
  ctx.fillStyle = '#26221c';
  ctx.beginPath();
  ctx.arc(31, 10, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Pitchfork, held high while running.
  ctx.save();
  ctx.translate(48, 10);
  ctx.rotate(-0.5 + Math.sin(phase) * 0.06);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 58);
  ctx.stroke();
  ctx.strokeStyle = '#dfe3e8';
  ctx.lineWidth = 3;
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.moveTo(dx, 0);
    ctx.lineTo(dx, -12);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();

  // Thought bubble: searching "?" or spotted "!".
  if (mode === 'search' || mode === 'spot') {
    const mark = mode === 'search' ? '?' : '!';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = mode === 'search' ? '#fff8ec' : '#e5383b';
    ctx.strokeStyle = '#26221c';
    ctx.lineWidth = 5;
    const bx = x + 27;
    const by = groundY - 130;
    ctx.strokeText(mark, bx, by);
    ctx.fillText(mark, bx, by);
  }
}

/** The oven, with a flickering flame while it is hot. */
export function drawOven(ctx, oven, time) {
  const x = oven.x;
  const y = oven.y;
  const flaming = oven.phase === 'flame';

  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(x, y, HAZARD.ovenWidth, HAZARD.ovenHeight);
  ctx.fillStyle = '#4a505e';
  ctx.fillRect(x, y, HAZARD.ovenWidth, 10);
  // Door.
  ctx.fillStyle = PALETTE.ovenDoor;
  ctx.fillRect(x + 12, y + 34, HAZARD.ovenWidth - 24, 56);
  ctx.strokeStyle = '#8a93a5';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 12, y + 34, HAZARD.ovenWidth - 24, 56);
  // Handle and window glow.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 12, y + 24, HAZARD.ovenWidth - 24, 5);
  ctx.fillStyle = flaming ? '#ffb347' : '#3a2e22';
  ctx.fillRect(x + 22, y + 44, HAZARD.ovenWidth - 44, 22);
  // Dials.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#dfe3e8';
    ctx.beginPath();
    ctx.arc(x + 24 + i * 22, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (flaming) {
    // Flame licking out of the top, flickering with time.
    const flick = Math.sin(time * 24) * 4;
    for (let i = 0; i < 3; i += 1) {
      const fx = x + 26 + i * 20 + (i === 1 ? flick : -flick * 0.5);
      const fh = HAZARD.ovenFlameHeight - i * 8 + Math.sin(time * 18 + i * 2) * 6;
      ctx.fillStyle = PALETTE.flame[i % PALETTE.flame.length];
      ctx.beginPath();
      ctx.moveTo(fx - 12, y);
      ctx.quadraticCurveTo(fx - 14, y - fh * 0.6, fx, y - fh);
      ctx.quadraticCurveTo(fx + 14, y - fh * 0.6, fx + 12, y);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // A wisp of smoke while it waits.
    ctx.strokeStyle = 'rgba(244,241,234,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const sx = x + HAZARD.ovenWidth / 2 + Math.sin(time * 2) * 4;
    ctx.moveTo(sx, y - 6);
    ctx.quadraticCurveTo(sx + 8, y - 24, sx - 2, y - 40);
    ctx.stroke();
  }
}

/** A carving knife, spinning around its centre. */
export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x + knife.width / 2, knife.y + knife.height / 2);
  ctx.rotate(knife.spin);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.lineTo(4, -24);
  ctx.lineTo(7, 2);
  ctx.lineTo(-7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, 2);
  ctx.lineTo(0, 12);
  ctx.lineTo(7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-4, 12, 8, 14);
  ctx.restore();
}

export function drawCorn(ctx, x, y, gold, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = gold ? PALETTE.goldCorn : PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,20,0.5)';
  ctx.lineWidth = 1;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5 - 2, -10);
    ctx.lineTo(i * 5 + 2, 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-12, 20);
  ctx.lineTo(-2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawChili(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = PALETTE.chili;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(12, 2, 4, 14);
  ctx.quadraticCurveTo(-8, 12, -6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  ctx.fillRect(-2, -16, 4, 6);
  ctx.restore();
}

export function drawFeather(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.5);
  ctx.fillStyle = PALETTE.feather;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.restore();
}

export function drawFence(ctx, item) {
  // A broken farm fence with a red warning pennant, so it reads as a hazard at a
  // glance instead of blending into the background fence line.
  const orange = '#d96a2e';
  const dark = '#a34d1e';
  ctx.fillStyle = orange;
  ctx.fillRect(item.x, item.y + 8, 6, item.height - 8);
  ctx.fillRect(item.x + item.width - 6, item.y + 8, 6, item.height - 8);
  ctx.fillRect(item.x - 4, item.y + 14, item.width + 8, 7);
  ctx.fillRect(item.x - 4, item.y + 38, item.width + 8, 7);
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(item.x - 4, item.y + 14);
  ctx.lineTo(item.x + item.width / 2, item.y - 4);
  ctx.lineTo(item.x + item.width + 4, item.y + 14);
  ctx.closePath();
  ctx.fill();
  // Red pennant on a stick, waving.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(item.x + item.width / 2, item.y - 4);
  ctx.lineTo(item.x + item.width / 2, item.y - 26);
  ctx.stroke();
  ctx.fillStyle = '#e5383b';
  ctx.beginPath();
  ctx.moveTo(item.x + item.width / 2, item.y - 26);
  ctx.lineTo(item.x + item.width / 2 + 16, item.y - 21);
  ctx.lineTo(item.x + item.width / 2, item.y - 16);
  ctx.closePath();
  ctx.fill();
}

export function drawBale(ctx, item) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a4713a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 - 8 - i * 6, item.height / 2 - 8 - i * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** A hiding place: haystack, kitchen crate, or forest bush. */
export function drawCover(ctx, item) {
  if (item.style === 'crate') {
    ctx.fillStyle = '#a4713a';
    ctx.fillRect(item.x, item.y, item.width, item.height);
    ctx.strokeStyle = '#6e5527';
    ctx.lineWidth = 4;
    ctx.strokeRect(item.x, item.y, item.width, item.height);
    ctx.beginPath();
    ctx.moveTo(item.x, item.y);
    ctx.lineTo(item.x + item.width, item.y + item.height);
    ctx.moveTo(item.x + item.width, item.y);
    ctx.lineTo(item.x, item.y + item.height);
    ctx.stroke();
    return;
  }
  if (item.style === 'bush') {
    ctx.fillStyle = '#3e7a4a';
    for (const [dx, dy, r] of [[24, 44, 26], [48, 30, 30], [72, 44, 26]]) {
      ctx.beginPath();
      ctx.arc(item.x + dx, item.y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2f5d3a';
    ctx.fillRect(item.x, item.y + 56, item.width, 16);
    return;
  }
  // Haystack.
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.moveTo(item.x, item.y + item.height);
  ctx.quadraticCurveTo(item.x + item.width / 2, item.y - 18, item.x + item.width, item.y + item.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a4713a';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(item.x + (item.width * i) / 4, item.y + 18 + i * 6);
    ctx.lineTo(item.x + (item.width * i) / 4, item.y + item.height - 6);
    ctx.stroke();
  }
}

export function drawPumpkin(ctx, item) {
  ctx.save();
  ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
  ctx.rotate(item.spin || 0);
  ctx.fillStyle = '#e8722a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c25a1a';
  ctx.lineWidth = 2;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.ellipse(dx, 0, 6, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7fae4c';
  ctx.fillRect(-3, -26, 6, 8);
  ctx.restore();
}

export function drawPuddle(ctx, item) {
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2 - 14, item.y + item.height / 2 - 2, 18, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}
