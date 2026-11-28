// Keyboard and mouse input. Keys are read as a held set plus edge-triggered actions, so
// the game loop sees "jump pressed this frame" exactly once per press, and a held key
// never auto-repeats a jump. Clicking or tapping the canvas counts as confirm.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;
export const ACTION_HIDE = 8;
export const ACTION_DASH = 16;
export const ACTION_MUTE = 32;

/** Keys that move the turkey left and right. */
const LEFT_KEYS = new Set(['ArrowLeft', 'a', 'A']);
const RIGHT_KEYS = new Set(['ArrowRight', 'd', 'D']);
const JUMP_KEYS = new Set([' ', 'ArrowUp', 'w', 'W']);
const HIDE_KEYS = new Set(['ArrowDown', 's', 'S']);
const DASH_KEYS = new Set(['Shift', 'ShiftLeft', 'ShiftRight']);
const PAUSE_KEYS = new Set(['p', 'P', 'Escape']);
const CONFIRM_KEYS = new Set([' ', 'Enter', 'ArrowUp', 'w', 'W']);
const MUTE_KEYS = new Set(['m', 'M']);

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let lastPointer = null;

  function onKeyDown(event) {
    const key = event.key;
    if (
      LEFT_KEYS.has(key) ||
      RIGHT_KEYS.has(key) ||
      JUMP_KEYS.has(key) ||
      HIDE_KEYS.has(key) ||
      DASH_KEYS.has(key) ||
      PAUSE_KEYS.has(key) ||
      CONFIRM_KEYS.has(key) ||
      MUTE_KEYS.has(key)
    ) {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(key);
    if (JUMP_KEYS.has(key)) actions |= ACTION_JUMP;
    if (DASH_KEYS.has(key)) actions |= ACTION_DASH;
    if (PAUSE_KEYS.has(key)) actions |= ACTION_PAUSE;
    if (CONFIRM_KEYS.has(key)) actions |= ACTION_CONFIRM;
    if (MUTE_KEYS.has(key)) actions |= ACTION_MUTE;
  }

  function onKeyUp(event) {
    held.delete(event.key);
  }

  function onPointerDown(event) {
    lastPointer = { x: event.clientX, y: event.clientY };
    actions |= ACTION_CONFIRM;
  }

  function onBlur() {
    held.clear();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** -1 left, +1 right, 0 still. */
    direction() {
      const left = [...held].some((key) => LEFT_KEYS.has(key));
      const right = [...held].some((key) => RIGHT_KEYS.has(key));
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    hiding() {
      return [...held].some((key) => HIDE_KEYS.has(key));
    },
    /** Edge-triggered actions since the last call; clears them. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Last pointer-down position in client pixels, or null. */
    takePointer() {
      const taken = lastPointer;
      lastPointer = null;
      return taken;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
