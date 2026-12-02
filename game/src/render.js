// WORD WEAVE — DOM rendering: grid, HUD, feedback, screens.
import { CONFIG } from './config.js';

const $ = id => document.getElementById(id);

function showScreen(name) {
  for (const id of ['screen-start', 'screen-play', 'screen-round', 'screen-end']) {
    $(id).classList.toggle('hidden', id !== 'screen-' + name);
  }
}

function renderGrid(state) {
  const gridEl = $('grid');
  gridEl.innerHTML = '';
  for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
    for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.textContent = state.grid[r][c];
      cell.dataset.r = r;
      cell.dataset.c = c;
      if (r === state.golden.r && c === state.golden.c) cell.classList.add('golden');
      if (state.grid[r][c] === state.keyLetter) cell.classList.add('key');
      if (state.path.some(p => p.r === r && p.c === c)) cell.classList.add('selected');
      gridEl.appendChild(cell);
    }
  }
}

export function render(state) {
  showScreen(state.screen);

  if (state.screen === 'play') {
    $('hud-round').textContent = state.round + ' / ' + CONFIG.ROUNDS;
    $('hud-time').textContent = state.timeLeft;
    $('hud-score').textContent = state.score;
    $('hud-combo').textContent = 'x' + state.combo;
    $('key-letter').textContent = state.keyLetter;
    $('current-word').textContent = state.currentWord || '\u00a0';
    $('found-words').textContent = state.foundThisRound.length
      ? state.foundThisRound.join('  ')
      : '—';
    const fb = $('feedback');
    fb.textContent = state.feedback || '\u00a0';
    fb.className = 'feedback' + (state.feedbackKind ? ' ' + state.feedbackKind : '');
    renderGrid(state);
  }

  if (state.screen === 'round') {
    $('round-num').textContent = state.round;
    $('round-score').textContent = state.roundScore;
    $('round-words').textContent = state.foundThisRound.length
      ? state.foundThisRound.join(', ')
      : 'none';
    $('round-best').textContent = state.bestWord
      ? state.bestWord + ' (+' + state.bestWordScore + ')'
      : '—';
    $('btn-next-round').textContent = state.round >= CONFIG.ROUNDS ? 'See final score' : 'Next round';
  }

  if (state.screen === 'end') {
    $('final-score').textContent = state.score;
    $('final-best').textContent = state.bestWord
      ? state.bestWord + ' (+' + state.bestWordScore + ')'
      : '—';
    $('final-count').textContent = state.allWords.length;
    $('final-words').textContent = state.allWords.length
      ? state.allWords.join('  ')
      : '—';
  }
}
