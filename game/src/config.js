// WORD WEAVE — configuration constants.
export const CONFIG = {
  GRID_SIZE: 5,
  ROUNDS: 3,
  ROUND_SECONDS: 90,
  MIN_WORD_LENGTH: 3,
  MAX_WORD_LENGTH: 8,
  // Scoring: each letter is worth 1 point, plus 1 bonus point for every
  // letter beyond the third. Golden letters double their letter points.
  BASE_POINTS_PER_LETTER: 1,
  BONUS_PER_LETTER_BEYOND_3: 1,
  GOLDEN_MULTIPLIER: 2,
  COLORS: {
    paper: '#f7f0dd',
    ink: '#2b2620',
    accent: '#b3402a',
    gold: '#c99612',
    good: '#2e7d32',
    bad: '#b3261e',
    tile: '#fffaf0',
    tileSelected: '#f3d9a4',
  },
};

// Weighted English letter frequencies for filling the grid (percent-ish).
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70,
  J: 2, K: 8, L: 40, M: 24, N: 68, O: 75, P: 19, Q: 1, R: 60,
  S: 63, T: 91, U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};
