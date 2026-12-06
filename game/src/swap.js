// Pure word mechanics: no DOM, no state. Swap one pair of neighbouring letters,
// count the cheapest way between two words, and tell whether a word is real.
// Everything here is unit-testable from Node, and the screenshot autopilot uses
// the same functions as the live game.

/** The cheapest number of neighbouring swaps that turns `from` into `to`. */
export function minSwaps(from, to) {
  const arr = from.split('');
  const target = to.split('');
  let moves = 0;
  for (let i = 0; i < arr.length; i += 1) {
    if (arr[i] === target[i]) continue;
    let j = i + 1;
    while (arr[j] !== target[i]) j += 1;
    while (j > i) {
      const tmp = arr[j];
      arr[j] = arr[j - 1];
      arr[j - 1] = tmp;
      j -= 1;
      moves += 1;
    }
  }
  return moves;
}

/**
 * One shortest swap path from `from` to `to`: each step names the gap index
 * (0 is the gap between the first two letters) to swap. Bubbling each target
 * letter left into place gives exactly minSwaps(from, to) steps.
 */
export function shortestPath(from, to) {
  const arr = from.split('');
  const target = to.split('');
  const gaps = [];
  for (let i = 0; i < arr.length; i += 1) {
    while (arr[i] !== target[i]) {
      let j = i + 1;
      while (arr[j] !== target[i]) j += 1;
      while (j > i) {
        const tmp = arr[j];
        arr[j] = arr[j - 1];
        arr[j - 1] = tmp;
        gaps.push(j - 1);
        j -= 1;
      }
    }
  }
  return gaps;
}

/**
 * A shortest swap path from `from` to `to` that never steps on `avoid` (the
 * round's target, so a detour cannot end the round by accident). Breadth-first
 * over the word's permutations; at most 720 states for six letters.
 */
export function pathAvoiding(from, to, avoid) {
  if (from === to) return [];
  const prev = new Map([[from, null]]);
  const gapOf = new Map();
  const queue = [from];
  while (queue.length > 0) {
    const word = queue.shift();
    for (let gap = 0; gap < word.length - 1; gap += 1) {
      const next = swapAt(word, gap);
      if (next === avoid || prev.has(next)) continue;
      prev.set(next, word);
      gapOf.set(next, gap);
      if (next === to) {
        const gaps = [];
        let cur = next;
        while (cur !== from) {
          gaps.unshift(gapOf.get(cur));
          cur = prev.get(cur);
        }
        return gaps;
      }
      queue.push(next);
    }
  }
  return null;
}
export function swapAt(word, gap) {
  const arr = word.split('');
  const tmp = arr[gap];
  arr[gap] = arr[gap + 1];
  arr[gap + 1] = tmp;
  return arr.join('');
}

/**
 * The gap whose swap brings `word` closest to `target`, measured by the
 * cheapest swaps still needed after the move; the lowest gap wins a tie.
 * A hint is exactly this gap: one step along a shortest path, never a guess.
 */
export function bestGapToward(word, target) {
  let best = null;
  let bestLeft = Infinity;
  for (let gap = 0; gap < word.length - 1; gap += 1) {
    const left = minSwaps(swapAt(word, gap), target);
    if (left < bestLeft) {
      bestLeft = left;
      best = gap;
    }
  }
  return best;
}

/** Positions where `word` already matches `target` letter for letter. */
export function correctPositions(word, target) {
  const out = [];
  for (let i = 0; i < word.length; i += 1) {
    if (word[i] === target[i]) out.push(i);
  }
  return out;
}

/** True when every letter of `word` sits where the target wants it. */
export function isSolved(word, target) {
  return word === target;
}
