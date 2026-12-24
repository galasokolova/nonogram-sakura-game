import {
  getState,
  updateState,
  subscribe,
} from '../model/state.js';

import {
  SEASONS,
  SEASON_COUNT,
} from '../nature/seasons/seasonConfig.js';

import {
  getSeasonState,
} from '../nature/seasons/seasonEngine.js';

const SEASON_LABELS = {
  spring: {
    name: 'Spring',
    kanji: '春',
    japanese: 'Haru',
  },

  summer: {
    name: 'Summer',
    kanji: '夏',
    japanese: 'Natsu',
  },

  autumn: {
    name: 'Autumn',
    kanji: '秋',
    japanese: 'Aki',
  },

  winter: {
    name: 'Winter',
    kanji: '冬',
    japanese: 'Fuyu',
  },
};

let cleanup = null;

/**
 * Initialize the persistent nature control panel.
 */
export function initNaturePanel() {
  if (cleanup) {
    return;
  }

  const container =
    document.getElementById('global-controls');

  if (!container) {
    throw new Error('Global controls container not found.');
  }

  container.innerHTML = `
    <aside id="nature-panel" aria-label="Nature controls">

      <h2 class="panel-title">Nature</h2>

      <section class="panel-section">

        <h3 class="panel-section-title">Season</h3>

        <div class="season-buttons"></div>

      </section>

    </aside>

            <div
        id="season-indicator"
        aria-live="polite"
        >
        <span
            id="current-season-kanji"
            lang="ja"
        ></span>

        <span
            id="current-season-name"
        ></span>
        </div>
  `;

  const seasonButtons =
    container.querySelector('.season-buttons');

    const seasonKanji =
    container.querySelector('#current-season-kanji');

    const seasonName =
    container.querySelector('#current-season-name');

  const controller = new AbortController();
  const { signal } = controller;

  const buttons = new Map();

  SEASONS.forEach((season, index) => {
    const label = SEASON_LABELS[season];

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'season-button';
    button.dataset.season = season;

    button.setAttribute('aria-pressed', 'false');

    button.innerHTML = `
      <span class="season-kanji" lang="ja">
        ${label.kanji}
      </span>

      <span class="season-name">
        ${label.name}
      </span>
    `;

    button.addEventListener(
      'click',
      () => {
        updateState('nature', {
          time: index / SEASON_COUNT,
        });
      },
      { signal }
    );

    buttons.set(season, button);
    seasonButtons.appendChild(button);
  });

/**
 * Synchronize season controls and indicator
 * with application state.
 */
function renderSelection(state) {
  const { currentSeason } =
    getSeasonState(state.nature.time);

  const label = SEASON_LABELS[currentSeason];

  // Update the season indicator.
  seasonKanji.textContent = label.kanji;
  seasonName.textContent = label.japanese;

  // Update the selected season button.
  for (const [season, button] of buttons) {
    const isActive = season === currentSeason;

    button.classList.toggle(
      'active-season',
      isActive
    );

    button.setAttribute(
      'aria-pressed',
      String(isActive)
    );
  }
}

  renderSelection(getState());

  const unsubscribe = subscribe((state, group) => {
    if (group === 'nature') {
      renderSelection(state);
    }
  });

  cleanup = () => {
    controller.abort();
    unsubscribe();
    container.replaceChildren();
  };
}

/**
 * Destroy the nature control panel.
 */
export function destroyNaturePanel() {
  if (!cleanup) {
    return;
  }

  cleanup();
  cleanup = null;
}
