// WORD WEAVE — game state machine: rounds, timer, score, combo,
// word validation, submit/clear.
import { CONFIG } from './config.js';
import { WORD_SET } from './words.js';
import { generateGrid } from './grid.js';

export function createGame() {
  const state = {
    screen: 'start', // start | play | round | end
    round: 1,
    grid: [],
    keyLetter: 'R',
    golden: { r: 0, c: 0 },
    path: [], // [{r, c}] selected cells in order
    currentWord: '',
    score: 0,
    roundScore: 0,
    combo: 1,
    timeLeft: CONFIG.ROUND_SECONDS,
    timerId: null,
    foundThisRound: [],
    allWords: [],
    bestWord: '',
    bestWordScore: 0,
    feedback: '',
    feedbackKind: '', // good | bad
    onChange: null, // render callback
  };

  function emit() {
    if (typeof state.onChange === 'function') state.onChange(state);
  }

  function startRound() {
    const { grid, keyLetter, golden } = generateGrid();
    state.grid = grid;
    state.keyLetter = keyLetter;
    state.golden = golden;
    state.path = [];
    state.currentWord = '';
    state.roundScore = 0;
    state.combo = 1;
    state.timeLeft = CONFIG.ROUND_SECONDS;
    state.foundThisRound = [];
    state.feedback = '';
    state.feedbackKind = '';
    state.screen = 'play';
    stopTimer();
    state.timerId = setInterval(() => {
      state.timeLeft -= 1;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        endRound();
      }
      emit();
    }, 1000);
    emit();
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startGame() {
    state.round = 1;
    state.score = 0;
    state.allWords = [];
    state.bestWord = '';
    state.bestWordScore = 0;
    startRound();
  }

  function endRound() {
    stopTimer();
    state.screen = 'round';
    emit();
  }

  function nextRound() {
    if (state.round >= CONFIG.ROUNDS) {
      state.screen = 'end';
      emit();
      return;
    }
    state.round += 1;
    startRound();
  }

  function endGame() {
    stopTimer();
    state.screen = 'end';
    emit();
  }

  function isAdjacent(r, c) {
    if (state.path.length === 0) return true;
    const last = state.path[state.path.length - 1];
    return Math.abs(last.r - r) <= 1 && Math.abs(last.c - c) <= 1;
  }

  function isUsed(r, c) {
    return state.path.some(p => p.r === r && p.c === c);
  }

  function selectCell(r, c) {
    if (state.screen !== 'play') return;
    if (isUsed(r, c)) {
      // Clicking the last selected cell again undoes it.
      const last = state.path[state.path.length - 1];
      if (last && last.r === r && last.c === c) {
        state.path.pop();
        state.currentWord = state.path.map(p => state.grid[p.r][p.c]).join('');
      }
      emit();
      return;
    }
    if (!isAdjacent(r, c)) {
      state.feedback = 'Pick a letter next to the last one.';
      state.feedbackKind = 'bad';
      emit();
      return;
    }
    state.path.push({ r, c });
    state.currentWord = state.path.map(p => state.grid[p.r][p.c]).join('');
    emit();
  }

  function clearSelection() {
    state.path = [];
    state.currentWord = '';
    emit();
  }

  // Points for one word: 1 per letter + 1 per letter beyond 3, golden
  // letters double their letter points, then the whole word x combo.
  function scoreWord(word) {
    let points = 0;
    for (let i = 0; i < word.length; i++) {
      const cell = state.path[i];
      let letterPoints = CONFIG.BASE_POINTS_PER_LETTER;
      if (cell.r === state.golden.r && cell.c === state.golden.c) {
        letterPoints *= CONFIG.GOLDEN_MULTIPLIER;
      }
      points += letterPoints;
    }
    points += Math.max(0, word.length - 3) * CONFIG.BONUS_PER_LETTER_BEYOND_3;
    return points * state.combo;
  }

  function submitWord() {
    if (state.screen !== 'play') return;
    const word = state.currentWord;
    if (word.length < CONFIG.MIN_WORD_LENGTH) {
      state.feedback = 'Too short — words need at least ' + CONFIG.MIN_WORD_LENGTH + ' letters.';
      state.feedbackKind = 'bad';
      state.combo = 1;
      clearSelection();
      return;
    }
    if (!word.includes(state.keyLetter)) {
      state.feedback = 'Needs the key letter ' + state.keyLetter + '.';
      state.feedbackKind = 'bad';
      state.combo = 1;
      clearSelection();
      return;
    }
    if (!WORD_SET.has(word)) {
      state.feedback = 'Not a word.';
      state.feedbackKind = 'bad';
      state.combo = 1;
      clearSelection();
      return;
    }
    if (state.foundThisRound.includes(word)) {
      state.feedback = 'Already found ' + word + ' this round.';
      state.feedbackKind = 'bad';
      state.combo = 1;
      clearSelection();
      return;
    }
    const points = scoreWord(word);
    state.roundScore += points;
    state.score += points;
    state.foundThisRound.push(word);
    state.allWords.push(word);
    if (points > state.bestWordScore) {
      state.bestWordScore = points;
      state.bestWord = word;
    }
    state.feedback = 'Nice! ' + word + ' +' + points + (state.combo > 1 ? ' (combo x' + state.combo + ')' : '');
    state.feedbackKind = 'good';
    state.combo += 1;
    clearSelection();
  }

  function setFeedback(text, kind) {
    state.feedback = text;
    state.feedbackKind = kind || '';
    emit();
  }

  return {
    state,
    startGame,
    startRound,
    endRound,
    nextRound,
    endGame,
    selectCell,
    clearSelection,
    submitWord,
    setFeedback,
    scoreWord,
    isUsed,
    emit,
  };
}
