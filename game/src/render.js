// Renders the game state into the DOM. The renderer never changes the state:
// main.js calls draw(game) after every input, and draw rebuilds the screen from
// the state alone, so the screenshots stage exactly what a player would see.
import { PALETTE } from './config.js';
import { BONUS_WORD_POINTS, STAR_CUTS } from './config.js';
import { PHASE_OVER, PHASE_PLAY, PHASE_ROUND_DONE, PHASE_TITLE, currentRound, maxScore } from './state.js';
import { correctPositions } from './swap.js';
import { ROUNDS } from './words.js';

const FEED_COLOUR = { word: PALETTE.good, nonword: PALETTE.danger, win: PALETTE.accent, none: PALETTE.muted };

function starCount(score) {
  const max = maxScore();
  if (score >= max * STAR_CUTS[2]) return 3;
  if (score >= max * STAR_CUTS[1]) return 2;
  if (score >= max * STAR_CUTS[0]) return 1;
  return 0;
}

function tileHtml(letter, index, right, selected) {
  const cls = ['tile', right ? 'tile-right' : '', selected ? 'tile-selected' : ''].join(' ');
  return `<button class="${cls}" data-tile="${index}" aria-label="letter ${letter}">${letter}</button>`;
}

function gapHtml(gap, selected, hinted) {
  const cls = ['gap', selected ? 'gap-selected' : '', hinted ? 'gap-hint' : ''].join(' ');
  return `<button class="${cls}" data-gap="${gap}" aria-label="swap letters ${gap + 1} and ${gap + 2}">⇄</button>`;
}

function roundDots(game) {
  return ROUNDS.map((round, i) => {
    const cls = game.phase === PHASE_OVER || i < game.roundIndex ? 'dot done' : i === game.roundIndex ? 'dot now' : 'dot';
    return `<span class="${cls}" title="round ${i + 1}: ${round.start} to ${round.target}">${i + 1}</span>`;
  }).join('');
}

function playScreen(game) {
  const round = currentRound(game);
  const right = correctPositions(game.word, round.target);
  const cells = [];
  game.word.split('').forEach((letter, i) => {
    cells.push(tileHtml(letter, i, right.includes(i), i === game.selectedTile));
    if (i < game.word.length - 1) cells.push(gapHtml(i, i === game.cursor, i === game.hintGap));
  });
  const chips = game.bonusWords.length > 0
    ? `<div class="chips"><span class="chips-label">Real words found:</span>${game.bonusWords.map((w) => `<span class="chip">${w}</span>`).join('')}</div>`
    : '<div class="chips"><span class="chips-label">Land on a real word for +40 — it does not have to be the target.</span></div>';
  const doneBanner = game.phase === PHASE_ROUND_DONE
    ? `<div class="banner"><div class="banner-title">Round ${game.roundIndex + 1} done! +${game.lastRoundScore} pts</div>
       <div class="banner-detail">Par ${game.par} · ${game.moves} move${game.moves === 1 ? '' : 's'} · detours: ${game.bonusWords.length > 0 ? `${game.bonusWords.join(', ').toUpperCase()} (+${game.bonusWords.length * BONUS_WORD_POINTS})` : 'none'}</div>
       <button class="big-button" data-action="next">${game.roundIndex + 1 >= ROUNDS.length ? 'See your score' : 'Next round'} ⏎</button></div>`
    : '';
  const toolbar = game.phase === PHASE_PLAY
    ? `<div class="toolbar">
       <button class="tool-button" data-action="hint" ${game.hintsLeft === 0 ? 'disabled' : ''}>HINT · ${game.hintsLeft} left (H)</button>
       <button class="tool-button" data-action="undo" ${game.history.length === 0 ? 'disabled' : ''}>UNDO (U)</button>
     </div>`
    : '';
  return `
    <div class="goal"><span class="goal-label">TURN</span><span class="goal-word">${round.start}</span>
      <span class="goal-arrow">→</span><span class="goal-label">INTO</span><span class="goal-word target">${round.target}</span></div>
    <div class="hint-line">${round.hint}</div>
    <div class="tiles-row">${cells.join('')}</div>
    <div class="feedback" style="color:${FEED_COLOUR[game.feedback.kind]}">${game.feedback.text}</div>
    ${chips}
    <div class="status-line">
      <span>Round <b>${game.roundIndex + 1} / ${ROUNDS.length}</b></span>
      <span>Moves <b>${game.moves}</b> · Par <b>${game.par}</b></span>
      <span>Score <b>${game.score}</b></span>
    </div>
    ${toolbar}
    <div class="controls-hint">Click two neighbour tiles to swap them · ← → move the ⇄ cursor · Space swaps · every green tile already sits in the target</div>
    ${doneBanner}`;
}

function titleScreen(game) {
  return `
    <div class="title">SWAP<span class="title-accent">LADDER</span></div>
    <div class="subtitle">Swap neighbours, hunt real words, climb the ladder.</div>
    <div class="howto">
      <div class="howto-step"><span class="howto-num">1</span><span><b>Swap neighbours.</b> Click two tiles side by side — or move the ⇄ cursor with ← → and press Space — to swap one pair of letters.</span></div>
      <div class="howto-step"><span class="howto-num">2</span><span><b>Turn the start word into the target word.</b> Green tiles already sit where the target wants them.</span></div>
      <div class="howto-step"><span class="howto-num">3</span><span><b>The twist: detour through real words.</b> Every stop that spells a real word pays +40 — a word you did not need, found on the way. Finish in par moves for +50.</span></div>
      <div class="howto-step"><span class="howto-num">4</span><span><b>Stuck? HINT (H) lights up your next swap — 3 per game, free. UNDO (U) takes a swap back.</b> A hint never swaps for you, and undo never pays a word twice.</span></div>
    </div>
    <div class="demo"><span class="demo-word">CARE</span><span class="demo-arrow">→</span><span class="demo-word demo-good">ACRE +40</span><span class="demo-arrow">→</span><span class="demo-word demo-good">RACE</span><span class="demo-note">the detour pays</span></div>
    <button class="big-button" data-action="start">▶ PLAY — 7 rounds, about 4 minutes</button>
    <div class="best-line">${game.best > 0 ? `Best score: ${game.best}` : 'No score yet — be the first to climb the ladder.'}</div>`;
}

function overScreen(game) {
  const stars = starCount(game.score);
  const starRow = [1, 2, 3].map((i) => `<span class="star${i <= stars ? ' lit' : ''}">★</span>`).join('');
  const words = game.allBonusWords.length > 0
    ? game.allBonusWords.map((w) => `<span class="chip">${w}</span>`).join('')
    : '<span class="muted">No detour words this climb.</span>';
  return `
    <div class="title small">LADDER COMPLETE!</div>
    <div class="final-score">${game.score} <span class="final-score-unit">points</span></div>
    <div class="stars">${starRow}</div>
    <div class="final-line">${stars === 3 ? 'A flawless climb — every detour word found on the way up.' : stars === 2 ? 'A strong climb — the ladder remembers your words.' : stars === 1 ? 'You reached the top — now hunt the detour words.' : 'You reached the top. Next climb: chase the +40 detours.'}</div>
    <div class="chips"><span class="chips-label">Real words found on the way:</span>${words}</div>
    <div class="status-line"><span>Best <b>${Math.max(game.best, game.score)}</b></span><span>Max possible <b>${maxScore()}</b></span></div>
    <button class="big-button" data-action="start">↻ PLAY AGAIN (R)</button>`;
}

export function createRenderer(root) {
  function draw(game) {
    const screen = game.phase === PHASE_TITLE
      ? titleScreen(game)
      : game.phase === PHASE_OVER
        ? overScreen(game)
        : playScreen(game);
    root.innerHTML = `
      <header class="topbar">
        <span class="brand">SWAP<span class="title-accent">LADDER</span></span>
        <span class="dots">${game.phase === PHASE_TITLE ? '' : roundDots(game)}</span>
        <span class="top-score">SCORE <b>${game.score}</b></span>
      </header>
      <main class="screen">${screen}</main>`;
  }
  return { draw };
}
