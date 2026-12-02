// WORD WEAVE — wiring: event handlers, keyboard, game start.
import { createGame } from './game.js';
import { render } from './render.js';
import { setupShots } from './shots.js';

const game = createGame();
game.state.onChange = () => render(game.state);
render(game.state);

document.getElementById('btn-start').addEventListener('click', () => game.startGame());
document.getElementById('btn-again').addEventListener('click', () => game.startGame());
document.getElementById('btn-next-round').addEventListener('click', () => game.nextRound());
document.getElementById('btn-submit').addEventListener('click', () => game.submitWord());
document.getElementById('btn-clear').addEventListener('click', () => game.clearSelection());

document.getElementById('grid').addEventListener('click', event => {
  const cell = event.target.closest('.cell');
  if (!cell) return;
  game.selectCell(Number(cell.dataset.r), Number(cell.dataset.c));
});

document.addEventListener('keydown', event => {
  const state = game.state;
  if (state.screen !== 'play') {
    if (event.key === 'Enter' && (state.screen === 'start' || state.screen === 'end')) {
      game.startGame();
    }
    return;
  }
  if (event.key === 'Enter') {
    game.submitWord();
  } else if (event.key === 'Escape') {
    game.clearSelection();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    // Typing a letter that is adjacent-and-unused in the grid selects it.
    const letter = event.key.toUpperCase();
    const size = state.grid.length;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (state.grid[r][c] !== letter) continue;
        if (game.isUsed(r, c)) continue;
        const path = state.path;
        const last = path[path.length - 1];
        const adjacent = !last || (Math.abs(last.r - r) <= 1 && Math.abs(last.c - c) <= 1);
        if (adjacent) {
          game.selectCell(r, c);
          return;
        }
      }
    }
  }
});

// Expose the game for the screenshot helper and for debugging.
window.__wordWeave = game;
setupShots(game);
