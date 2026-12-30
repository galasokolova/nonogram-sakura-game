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

          <button
            type="button"
            class="toolbar-button"
            data-action="undo"
            title="Undo"
            aria-label="Undo last action"
            disabled
          >
            <svg viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
              <path d="M9 5L4 10L9 15" />
              <path d="M4 10H15A5 5 0 0 1 15 20H12" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button"
            data-action="redo"
            title="Redo"
            aria-label="Redo last action"
            disabled
          >
            <svg viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
              <path d="M15 5L20 10L15 15" />
              <path d="M20 10H9A5 5 0 0 0 9 20H12" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button"
            data-action="reveal"
            title="Reveal Picture"
            aria-label="Reveal correct picture"
          >
            <svg viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
              <path d="M2 12S5.5 5 12 5S22 12 22 12
                      S18.5 19 12 19S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>

          <button
            type="button"
            class="toolbar-button hint-button"
            data-action="hint"
            title="Hint (10 remaining)"
            aria-label="Use hint. 10 hints remaining."
          >
            <svg viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
              <path d="M9 18H15" />
              <path d="M10 22H14" />
              <path d="M9 15C9 13 6 12 6 8
                      A6 6 0 0 1 18 8
                      C18 12 15 13 15 15Z" />
            </svg>

            <span class="hint-counter">10</span>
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
