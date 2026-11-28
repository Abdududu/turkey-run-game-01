// Seeded random numbers (mulberry32). The same seed always deals the same run, so a
// screenshot staged from a seed is the same frame every time, and the game stays fair:
// nothing about the run depends on the clock or on Math.random.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max] from the seeded stream. */
export function randomInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Float in [min, max) from the seeded stream. */
export function randomFloat(rng, min, max) {
  return min + rng() * (max - min);
}

/** One element of an array, picked from the seeded stream. */
export function randomPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
