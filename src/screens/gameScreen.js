import { CELL } from '../config/constants.js';
import { formatLevelTitle } from '../utils/levelLoader.js';
import { createNavigationControls } from '../view/navigationControls.js';

/**
 * Render the game screen.
 */
export function renderGameScreen(container, levelId, onBack, onHome) {
  container.innerHTML = `
    <section class="screen" id="game-screen">

      <h1 class="level-title" id="game-title"></h1>

      <div class="game-layout">

        <canvas id="nonogram"></canvas>

        <div id="toolbar">

          <button
            type="button"
            class="toolbar-button"
            data-tool="${CELL.FILLED}"
            title="Fill"
            aria-label="Fill cell"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="5" y="5" width="14" height="14"
                    fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button"
            data-tool="${CELL.MANUAL_CROSS}"
            title="Cross"
            aria-label="Cross cell"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5L19 19M19 5L5 19"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button"
            data-tool="${CELL.DOT}"
            title="Dot"
            aria-label="Mark cell"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4"
                      fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button"
            data-tool="${CELL.EMPTY}"
            title="Erase"
            aria-label="Erase cell"
          >
            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
              <path d="M3 13L13 3Q14 2 15 3L21 9
                       Q22 10 21 11L11 21H8L3 16
                       Q2 15 3 13Z" />
              <path d="M8 8L16 16M11 21H22" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button"
            data-action="reset"
            title="Reset"
            aria-label="Reset puzzle"
          >
            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
              <path d="M4 10A8 8 0 1 1 6 18" />
              <path d="M4 4V10H10" />
            </svg>
          </button>

        </div>

      </div>

    </section>
  `;

  const title = container.querySelector('#game-title');
  title.textContent = formatLevelTitle(levelId);

  container
    .querySelector('.screen')
    .prepend(createNavigationControls(onBack, onHome));
}
