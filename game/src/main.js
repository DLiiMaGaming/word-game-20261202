// Boot and the one render loop: the game re-renders after every input, and
// nowhere else, so a still screen costs nothing.
//
// ?shot=howto|play|swap|end stages that scene instead of running the game,
// paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createGame } from './state.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { playSound } from './sound.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const app = document.getElementById('app');
const game = createGame();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

const renderer = createRenderer(app);
game.best = readBest();

function draw() {
  renderer.draw(game);
  if (game.phase === 'over' && game.score > game.best) {
    game.best = game.score;
    saveBest(game.best);
  }
}

if (shot) {
  stageShot(shot, game);
  let painted = 0;
  const paint = () => {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  createInput(app, game, draw, playSound);
  draw();
}
