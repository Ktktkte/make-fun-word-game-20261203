// WORD WEAVE — screenshot helper, used ONLY for taking screenshots.
// window.__wordWeaveShot('start' | 'play' | 'end') drives the real game UI
// into a state worth screenshotting: the start screen, a mid-game state
// with a word selected and feedback showing, or the end screen with a
// score earned by really playing words. It never draws anything itself.
import { WORD_SET } from './words.js';
import { wordFitsGrid } from './grid.js';

// Find an adjacent path spelling `word` on the grid (8 directions, each
// cell once). Returns [[r, c], ...] or null.
function findPath(grid, word) {
  const size = grid.length;
  function walk(r, c, idx, used) {
    if (grid[r][c] !== word[idx]) return null;
    if (idx === word.length - 1) return [[r, c]];
    used.add(r + ',' + c);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        if (used.has(nr + ',' + nc)) continue;
        const rest = walk(nr, nc, idx + 1, used);
        if (rest) return [[r, c], ...rest];
      }
    }
    used.delete(r + ',' + c);
    return null;
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const path = walk(r, c, 0, new Set());
      if (path) return path;
    }
  }
  return null;
}

export function setupShots(game) {
  window.__wordWeaveShot = function (which) {
    const state = game.state;
    if (which === 'start') {
      state.screen = 'start';
      game.emit();
      return true;
    }
    if (which === 'play') {
      game.startGame();
      // Find a word that fits this grid AND contains the key letter,
      // then select its letters through the real click handler.
      const candidates = [...WORD_SET].filter(w => w.length >= 4 && w.includes(state.keyLetter));
      let word = null;
      for (let i = 0; i < 40 && !word; i++) {
        const w = candidates[Math.floor(Math.random() * candidates.length)];
        if (wordFitsGrid(state.grid, w)) word = w;
      }
      if (!word) return false;
      const path = findPath(state.grid, word);
      if (!path) return false;
      for (const [r, c] of path) game.selectCell(r, c);
      game.setFeedback('Nice! ' + word + ' is ready — press Submit to bank it.', 'good');
      return true;
    }
    if (which === 'end') {
      game.startGame();
      // Play a few real words through the real UI to build a genuine
      // score, then show the end screen with the real results.
      const candidates = [...WORD_SET].filter(w => w.length >= 4 && w.includes(state.keyLetter));
      for (let round = 0; round < 6; round++) {
        let word = null;
        for (let i = 0; i < 40 && !word; i++) {
          const w = candidates[Math.floor(Math.random() * candidates.length)];
          if (!state.foundThisRound.includes(w) && wordFitsGrid(state.grid, w)) word = w;
        }
        if (!word) break;
        const path = findPath(state.grid, word);
        if (!path) break;
        for (const [r, c] of path) game.selectCell(r, c);
        game.submitWord();
      }
      game.endGame();
      return state.allWords.length > 0;
    }
    return false;
  };
}
