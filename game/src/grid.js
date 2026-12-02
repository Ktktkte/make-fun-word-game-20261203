// WORD WEAVE — grid generation.
// Seeds the grid from a few list words (laid on adjacent cells) so valid
// words are always findable, fills the rest with weighted random letters,
// then picks a key letter present in the grid and a random golden cell.
import { CONFIG, LETTER_WEIGHTS } from './config.js';
import { WORDS } from './words.js';

function pickWeightedLetter() {
  const entries = Object.entries(LETTER_WEIGHTS);
  let total = 0;
  for (const [, w] of entries) total += w;
  let roll = Math.random() * total;
  for (const [letter, w] of entries) {
    roll -= w;
    if (roll <= 0) return letter;
  }
  return 'E';
}

function neighbours(r, c) {
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < CONFIG.GRID_SIZE && nc >= 0 && nc < CONFIG.GRID_SIZE) {
        out.push([nr, nc]);
      }
    }
  }
  return out;
}

// Lay one word on a random walk of adjacent cells; returns the cells used.
function layWord(grid, word) {
  const size = CONFIG.GRID_SIZE;
  const taken = new Set();
  let r = Math.floor(Math.random() * size);
  let c = Math.floor(Math.random() * size);
  const cells = [];
  for (let i = 0; i < word.length; i++) {
    const key = r + ',' + c;
    if (taken.has(key) || grid[r][c] !== null) return null;
    taken.add(key);
    cells.push([r, c]);
    if (i === word.length - 1) break;
    const options = neighbours(r, c).filter(([nr, nc]) => {
      const k = nr + ',' + nc;
      return !taken.has(k) && grid[nr][nc] === null;
    });
    if (options.length === 0) return null;
    const next = options[Math.floor(Math.random() * options.length)];
    r = next[0]; c = next[1];
  }
  cells.forEach(([r, c], i) => { grid[r][c] = word[i]; });
  return cells;
}

export function generateGrid() {
  const size = CONFIG.GRID_SIZE;
  const grid = Array.from({ length: size }, () => Array(size).fill(null));

  // Seed 2-3 list words so real words are findable on the board.
  const seeds = WORDS.filter(w => w.length >= 4 && w.length <= 6);
  let placed = 0;
  for (let attempt = 0; attempt < 24 && placed < 3; attempt++) {
    const word = seeds[Math.floor(Math.random() * seeds.length)];
    if (layWord(grid, word)) placed++;
  }

  // Fill the rest with weighted random letters.
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) grid[r][c] = pickWeightedLetter();
    }
  }

  // Key letter: a letter present in the grid that appears in several list words.
  const counts = {};
  for (const row of grid) for (const ch of row) counts[ch] = (counts[ch] || 0) + 1;
  const candidates = Object.keys(counts).filter(ch => {
    const inWords = WORDS.filter(w => w.includes(ch)).length;
    return counts[ch] >= 2 && inWords >= 40;
  });
  const pool = candidates.length ? candidates : Object.keys(counts);
  const keyLetter = pool[Math.floor(Math.random() * pool.length)];

  // Golden cell: one random cell, worth double points.
  const golden = {
    r: Math.floor(Math.random() * size),
    c: Math.floor(Math.random() * size),
  };

  return { grid, keyLetter, golden };
}

// A word is playable on this grid if its letters form an adjacent path
// (8 directions, each cell used once). Used by screenshots/tests.
export function wordFitsGrid(grid, word) {
  const size = CONFIG.GRID_SIZE;
  function walk(r, c, i, used) {
    if (grid[r][c] !== word[i]) return false;
    if (i === word.length - 1) return true;
    used.add(r + ',' + c);
    for (const [nr, nc] of neighbours(r, c)) {
      if (!used.has(nr + ',' + nc) && walk(nr, nc, i + 1, used)) return true;
    }
    used.delete(r + ',' + c);
    return false;
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (walk(r, c, 0, new Set())) return true;
    }
  }
  return false;
}
