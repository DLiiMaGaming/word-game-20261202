// Every tuning number, colour and scoring rule in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** Points for finishing a round, before the move penalty and word bonuses. */
export const ROUND_BASE = 100;
/** Points lost for every move over par (a round never scores below this floor). */
export const OVER_PAR_PENALTY = 5;
export const ROUND_FLOOR = 20;
/** Points for landing on a real word that is neither start nor target. */
export const BONUS_WORD_POINTS = 40;
/** Extra points for finishing a round in exactly par moves. */
export const PAR_PERFECT_BONUS = 50;
/** Hints in one whole game: each one lights up the next swap toward the target. */
export const HINTS_PER_GAME = 3;

/** Stars on the end screen, by total score out of the maximum below. */
export const STAR_CUTS = [0.5, 0.7, 0.75];

export const PALETTE = {
  backdrop: '#14101f',
  panel: '#221b33',
  panelEdge: '#3a2f56',
  tile: '#2e2547',
  tileEdge: '#554a7d',
  tileRight: '#1f7a4d',
  tileRightEdge: '#37c978',
  tileWrong: '#7a2e35',
  text: '#f4efff',
  muted: '#b3a8d4',
  accent: '#ffd166',
  accent2: '#7ef0c1',
  danger: '#ff6b6b',
  good: '#7ef0c1',
  button: '#ffd166',
  buttonText: '#241a00',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'swapladder.best';
