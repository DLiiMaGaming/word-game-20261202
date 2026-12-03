// The game's state machine, pure and DOM-free: title -> play -> round done ->
// next round -> over. The renderer only reads this state; input only calls
// startGame, swapGap and nextRound. The same functions drive the live game,
// the Node playtest and the screenshot autopilot.

import {
  BONUS_WORD_POINTS,
  OVER_PAR_PENALTY,
  PAR_PERFECT_BONUS,
  ROUND_BASE,
  ROUND_FLOOR,
} from './config.js';
import { isSolved, minSwaps, swapAt } from './swap.js';
import { ROUNDS, isWord } from './words.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_ROUND_DONE = 'roundDone';
export const PHASE_OVER = 'over';

/** Feedback kinds the renderer colours: a real word, a non-word, a round win. */
export const FEED_WORD = 'word';
export const FEED_NONWORD = 'nonword';
export const FEED_WIN = 'win';
export const FEED_NONE = 'none';

/** A fresh game on the title screen. */
export function createGame() {
  return {
    phase: PHASE_TITLE,
    roundIndex: 0,
    word: '',
    moves: 0,
    par: 0,
    /** Bonus words found this round, in order. */
    bonusWords: [],
    /** Every bonus word found across the whole game, in order. */
    allBonusWords: [],
    score: 0,
    /** Points earned in the round just finished. */
    lastRoundScore: 0,
    /** Gap index the swap cursor sits on (0 is between the first two tiles). */
    cursor: 0,
    feedback: { kind: FEED_NONE, text: '' },
    /** Tile the player tapped first of a pair (display only; input owns it). */
    selectedTile: null,
    /** Best score from a previous visit, filled in by main.js. */
    best: 0,
  };
}

/** The round the game is on now. */
export function currentRound(game) {
  return ROUNDS[game.roundIndex];
}

/** Start (or restart) the current round from its start word. */
export function beginRound(game) {
  const round = currentRound(game);
  game.word = round.start;
  game.moves = 0;
  game.par = minSwaps(round.start, round.target);
  game.bonusWords = [];
  game.cursor = 0;
  game.feedback = { kind: FEED_NONE, text: `Turn ${round.start} into ${round.target}.` };
  game.phase = PHASE_PLAY;
  return game;
}

/** Start a whole new game from round 1. */
export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.allBonusWords = [];
  game.lastRoundScore = 0;
  return beginRound(game);
}

/**
 * Swap the pair at gap `gap` (0 is between the first two tiles). Returns an
 * event object describing what happened, or null when the swap is not allowed
 * (wrong phase, or the gap is outside the word).
 */
export function swapGap(game, gap) {
  if (game.phase !== PHASE_PLAY) return null;
  if (!Number.isInteger(gap) || gap < 0 || gap >= game.word.length - 1) return null;
  const round = currentRound(game);
  const before = game.word;
  const after = swapAt(before, gap);
  game.word = after;
  game.moves += 1;
  game.cursor = gap;

  if (isSolved(after, round.target)) {
    const over = Math.max(0, game.moves - game.par);
    let roundScore = Math.max(ROUND_FLOOR, ROUND_BASE - over * OVER_PAR_PENALTY);
    let perfect = false;
    if (game.moves === game.par) {
      roundScore += PAR_PERFECT_BONUS;
      perfect = true;
    }
    roundScore += game.bonusWords.length * BONUS_WORD_POINTS;
    game.score += roundScore;
    game.lastRoundScore = roundScore;
    game.allBonusWords.push(...game.bonusWords);
    game.feedback = {
      kind: FEED_WIN,
      text: perfect
        ? `${round.target} — PAR PERFECT! +${roundScore}`
        : `${round.target} — round done! +${roundScore}`,
    };
    game.phase = PHASE_ROUND_DONE;
    return { swapped: true, word: after, isWord: true, bonus: false, won: true, roundScore, perfect };
  }

  // A real word that is neither the start nor the target pays the detour bonus.
  if (isWord(after) && after !== round.start && after !== round.target && !game.bonusWords.includes(after)) {
    game.bonusWords.push(after);
    game.feedback = { kind: FEED_WORD, text: `${after} — a real word! +${BONUS_WORD_POINTS}` };
    return { swapped: true, word: after, isWord: true, bonus: true, won: false };
  }
  if (isWord(after)) {
    game.feedback = { kind: FEED_WORD, text: `${after} — a real word, already counted.` };
    return { swapped: true, word: after, isWord: true, bonus: false, won: false };
  }
  game.feedback = { kind: FEED_NONWORD, text: `${after} — not a word yet. Swap on!` };
  return { swapped: true, word: after, isWord: false, bonus: false, won: false };
}

/** Move on from the round-done screen: next round, or the end screen. */
export function nextRound(game) {
  if (game.phase !== PHASE_ROUND_DONE) return game;
  if (game.roundIndex + 1 >= ROUNDS.length) {
    game.phase = PHASE_OVER;
    return game;
  }
  game.roundIndex += 1;
  return beginRound(game);
}

/** The most points a perfect run can earn, for the end screen's star cuts. */
export function maxScore() {
  let total = 0;
  for (const round of ROUNDS) {
    total += ROUND_BASE + PAR_PERFECT_BONUS;
    total += round.bonus.length * BONUS_WORD_POINTS;
  }
  return total;
}
