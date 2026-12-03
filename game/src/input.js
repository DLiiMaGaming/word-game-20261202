// Keyboard and mouse input. Every control is also on screen as a button, so the
// game plays with keyboard alone, mouse alone, or both.
import { PHASE_OVER, PHASE_PLAY, PHASE_ROUND_DONE, PHASE_TITLE, nextRound, startGame, swapGap } from './state.js';

export function createInput(root, game, onChange, playSound) {

  function actSwap(gap) {
    const event = swapGap(game, gap);
    if (event) {
      if (event.won) playSound('win');
      else if (event.bonus) playSound('word');
      else if (event.isWord) playSound('swap');
      else playSound('swap');
      onChange();
    }
  }

  function handleKey(event) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      game.selectedTile = null;
      if (game.phase === PHASE_TITLE || game.phase === PHASE_OVER) {
        startGame(game);
        playSound('start');
        onChange();
      } else if (game.phase === PHASE_ROUND_DONE) {
        nextRound(game);
        playSound('start');
        onChange();
      } else if (game.phase === PHASE_PLAY) {
        actSwap(game.cursor);
      }
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (game.phase !== PHASE_PLAY) return;
      event.preventDefault();
      const max = game.word.length - 2;
      game.cursor = event.key === 'ArrowLeft'
        ? Math.max(0, game.cursor - 1)
        : Math.min(max, game.cursor + 1);
      playSound('tick');
      onChange();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && game.phase === PHASE_OVER) {
      startGame(game);
      playSound('start');
      onChange();
    }
  }

  function handleClick(event) {
    const action = event.target.closest('[data-action]');
    if (action) {
      game.selectedTile = null;
      if (action.dataset.action === 'start') {
        startGame(game);
        playSound('start');
        onChange();
      } else if (action.dataset.action === 'next') {
        nextRound(game);
        playSound('start');
        onChange();
      }
      return;
    }
    if (game.phase !== PHASE_PLAY) return;
    const gapButton = event.target.closest('[data-gap]');
    if (gapButton) {
      actSwap(Number(gapButton.dataset.gap));
      return;
    }
    const tile = event.target.closest('[data-tile]');
    if (tile) {
      const index = Number(tile.dataset.tile);
      if (game.selectedTile !== null && Math.abs(index - game.selectedTile) === 1) {
        actSwap(Math.min(index, game.selectedTile));
        game.selectedTile = null;
      } else {
        game.selectedTile = index;
        game.cursor = Math.min(index, game.word.length - 2);
        playSound('tick');
        onChange();
      }
    }
  }

  document.addEventListener('keydown', handleKey);
  root.addEventListener('click', handleClick);
}
