// The screenshot scenes behind ?shot=howto|play|swap|end. Each one plays the
// real game forward with the same state functions a player uses, so every
// frame is what a short game really looks like — no staged mock states.
import { beginRound, createGame, nextRound, startGame, swapGap } from './state.js';
import { pathAvoiding, shortestPath, swapAt } from './swap.js';
import { ROUNDS, isWord } from './words.js';

/** Play one round from its start word to its target, detouring through each bonus word. */
function playRound(game) {
  const round = ROUNDS[game.roundIndex];
  let from = round.start;
  for (const bonus of round.bonus) {
    const detour = pathAvoiding(from, bonus, round.target);
    if (detour !== null) {
      for (const gap of detour) swapGap(game, gap);
      from = bonus;
    }
  }
  for (const gap of shortestPath(from, round.target)) swapGap(game, gap);
}

/** Play every round, then sit on the end screen. */
function playAll(game) {
  startGame(game);
  for (let i = 0; i < ROUNDS.length; i += 1) {
    playRound(game);
    nextRound(game);
  }
}

/**
 * Set `game` to the named scene and return nothing; main.js paints it.
 * howto: the title screen with the rules. play: round 3 mid-climb, a bonus
 * word just found. swap: round 2 right after a swap that is not a word yet.
 * end: the finished ladder with its score and stars.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    // Play rounds 1 and 2 for real, then sit mid-climb on round 3 with a
    // bonus word just found: the dots and the score are honest.
    startGame(game);
    playRound(game);
    nextRound(game);
    playRound(game);
    nextRound(game);
    const round = ROUNDS[game.roundIndex];
    const bonus = round.bonus[0];
    if (bonus) {
      for (const gap of shortestPath(round.start, bonus)) swapGap(game, gap);
    }
    return;
  }
  if (name === 'swap') {
    // Play round 1 for real, then make one swap on round 2 that lands on a
    // non-word: the red feedback on screen.
    startGame(game);
    playRound(game);
    nextRound(game);
    const round = ROUNDS[game.roundIndex];
    // The first gap whose swap is not a word yet: the red feedback on screen.
    for (let gap = 0; gap < round.start.length - 1; gap += 1) {
      const after = swapAt(round.start, gap);
      if (!isWord(after) && after !== round.target) {
        swapGap(game, gap);
        return;
      }
    }
    return;
  }
  if (name === 'end') {
    playAll(game);
    return;
  }
  // howto and anything else: the title screen.
  const fresh = createGame();
  Object.assign(game, fresh);
  beginRound(game);
  game.phase = 'title';
}
