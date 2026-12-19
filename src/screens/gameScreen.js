import { CELL } from '../config/constants.js';
import { formatLevelTitle } from '../main/utils/levelLoader.js';

/**
 * Render the game screen.
 */
export function renderGameScreen(container, levelId, onBack) {
  container.innerHTML = `
    <section class="screen" id="game-screen">
      <h1 class="level-title" id="game-title"></h1>

      <canvas id="nonogram"></canvas>

      <div id="toolbar">
        <button
          type="button"
          class="toolbar-button"
          data-tool="${CELL.FILLED}"
          title="Fill"
          aria-label="Fill cell"
        >⬛</button>

        <button
          type="button"
          class="toolbar-button"
          data-tool="${CELL.MANUAL_CROSS}"
          title="Cross"
          aria-label="Cross cell"
        >✖️</button>

        <button
          type="button"
          class="toolbar-button"
          data-tool="${CELL.DOT}"
          title="Dot"
          aria-label="Mark cell"
        >⚫</button>

        <button
          type="button"
          class="toolbar-button"
          data-tool="${CELL.EMPTY}"
          title="Erase"
          aria-label="Erase cell"
        >⬜</button>

        <button
          type="button"
          class="toolbar-button"
          data-action="reset"
          title="Reset"
          aria-label="Reset puzzle"
        >↺</button>
      </div>

      <div class="game-navigation">
        <button
          type="button"
          class="main-button"
          id="back-to-levels"
        >
          Back
        </button>
      </div>
    </section>
  `;

  const title = container.querySelector('#game-title');
  title.textContent = formatLevelTitle(levelId);

  const backButton = container.querySelector('#back-to-levels');
  backButton.addEventListener('click', onBack);
}
