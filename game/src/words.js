// The word list and the rounds. The list is deliberately small and exact: it
// holds every real word whose letters are one round's letters, and nothing
// else — a swap can only rearrange the round's letters, so no other word can
// ever appear. Each round names the bonus words a player can reach on a
// sensible detour (within par + 2 swaps); landing on any listed word pays +40.

/** Every real word the game can ever spell, lower case. */
const WORD_LIST = [
  // Round 1: diary / dairy.
  'diary', 'dairy',
  // Round 2: veil / vile.
  'veil', 'vile', 'evil', 'live',
  // Round 3: care / race.
  'care', 'race', 'acre',
  // Round 4: earth / heart.
  'earth', 'heart',
  // Round 5: stop / post.
  'stop', 'post', 'spot', 'pots', 'tops', 'opts',
  // Round 6: listen / silent.
  'listen', 'silent', 'inlets', 'tinsel', 'enlist',
  // Round 7: leap / pale.
  'leap', 'pale', 'peal', 'plea',
];

const WORDS = new Set(WORD_LIST);

/** True when `word` (lower case) is a real word the game knows. */
export function isWord(word) {
  return WORDS.has(word);
}

/**
 * The seven rounds, easiest first. `start` and `target` share their letters;
 * `hint` is the clue shown under the goal; `bonus` lists the real words a
 * detour can pay for on this round.
 */
export const ROUNDS = [
  {
    start: 'diary',
    target: 'dairy',
    hint: 'A farm book becomes farm food. One swap — learn the ropes.',
    bonus: [],
  },
  {
    start: 'veil',
    target: 'vile',
    hint: 'A cover becomes wicked. Detour through EVIL on the way.',
    bonus: ['evil'],
  },
  {
    start: 'care',
    target: 'race',
    hint: 'Worry becomes a contest. Detour through ACRE on the way.',
    bonus: ['acre'],
  },
  {
    start: 'earth',
    target: 'heart',
    hint: 'The ground becomes what beats in your chest.',
    bonus: [],
  },
  {
    start: 'stop',
    target: 'post',
    hint: 'Halt becomes mail. Four words hide in these letters — find them.',
    bonus: ['spot', 'pots', 'opts', 'tops'],
  },
  {
    start: 'listen',
    target: 'silent',
    hint: 'Hear quietly becomes wordless. Find INLETS on the way.',
    bonus: ['inlets'],
  },
  {
    start: 'leap',
    target: 'pale',
    hint: 'A jump becomes pale. The last rung — PEAL and PLEA hide here.',
    bonus: ['peal', 'plea'],
  },
];
