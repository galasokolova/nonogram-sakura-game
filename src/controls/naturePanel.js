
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

import {
  getAvailableWeather,
  toggleWeather,
  clearWeather,
  syncWeatherWithSeason,
} from '../nature/weather/weatherController.js';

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

const WEATHER_LABELS = {
  rain: {
    name: 'Rain',
    kanji: '雨',
  },

  storm: {
    name: 'Storm',
    kanji: '嵐',
  },

  snow: {
    name: 'Snow',
    kanji: '雪',
  },

  wind: {
    name: 'Wind',
    kanji: '風',
  },

  clear: {
    name: 'Clear',
    kanji: '晴',
  },
};

const CONTROL_MODES = ['manual', 'smart'];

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

      <div class="nature-title-row">
        <div id="season-indicator" aria-live="polite">
          <span id="current-season-kanji" lang="ja"></span>
          <span id="current-season-name"></span>
        </div>
        <button type="button" class="smart-help-button" hidden
          popovertarget="smart-help" aria-label="Smart controls help">?</button>
      </div>

      <div
        class="nature-mode-switch"
        role="group"
        aria-label="Nature control mode"
      >
        <button
          type="button"
          class="nature-mode-button"
          data-mode="manual"
          aria-pressed="false"
        >
          Manual
        </button>

        <button
          type="button"
          class="nature-mode-button"
          data-mode="smart"
          aria-pressed="false"
        >
          Smart
        </button>
      </div>

      <section class="panel-section">

        <h3 class="panel-section-title">Season</h3>

        <div class="season-buttons"></div>

      </section>

      <section class="panel-section time-section">
        <h3 class="panel-section-title">Time of Day</h3>
        <div class="time-buttons" role="group" aria-label="Time of day">
          <button type="button" class="time-button" data-time-of-day="day" aria-pressed="false">
            <span class="time-kanji" lang="ja">昼</span>
            <span class="time-name">Day</span>
          </button>
          <button type="button" class="time-button" data-time-of-day="night" aria-pressed="false">
            <span class="time-kanji" lang="ja">夜</span>
            <span class="time-name">Night</span>
          </button>
        </div>
      </section>

      <section class="panel-section weather-section">

        <h3 class="panel-section-title">Weather</h3>

        <div class="weather-buttons"></div>

      </section>

    </aside>

    <section id="smart-help" popover="auto" aria-labelledby="smart-help-title">
      <header class="smart-help-header">
        <h3 id="smart-help-title">Smart Controls</h3>
        <button type="button" class="smart-help-close"
          popovertarget="smart-help" popovertargetaction="hide"
          aria-label="Close instructions">×</button>
      </header>
      <div class="smart-instruction-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-3-5a1.5 1.5 0 0 1 2.5-1.6L8 16"/>
        </svg>
        Gestures
      </div>
        <p class="gesture-guide">
          Show the back of your hand to the camera.
          Hold each gesture briefly.
        </p>

        <div class="gesture-grid">

          <div class="gesture-card">
            <span class="gesture-icon" aria-hidden="true">✊</span>
            <strong>Night</strong>
            <small>Closed fist</small>
          </div>

          <div class="gesture-card">
            <span class="gesture-icon" aria-hidden="true">☝️</span>
            <strong>Winter</strong>
            <small>Index finger</small>
          </div>

          <div class="gesture-card">
            <span class="gesture-icon" aria-hidden="true">✌️</span>
            <strong>Spring</strong>
            <small>Two fingers</small>
          </div>

          <div class="gesture-card">
            <span class="gesture-icon" aria-hidden="true">3</span>
            <strong>Summer</strong>
            <small>Three fingers</small>
          </div>

          <div class="gesture-card">
            <span class="gesture-icon" aria-hidden="true">4</span>
            <strong>Autumn</strong>
            <small>Four fingers</small>
          </div>

          <div class="gesture-card">
            <span class="gesture-icon" aria-hidden="true">✋</span>
            <strong>Day</strong>
            <small>Open palm</small>
          </div>

        </div>

        <p class="gesture-guide">
          Keep your thumb folded except for Day.
        </p>

      <div class="smart-instruction-title smart-voice-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
          <rect x="9" y="2" width="6" height="13" rx="3"/>
          <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>
        </svg>
        Say:
      </div>
      <div class="smart-gesture">Snow — Winter</div>
      <div class="smart-gesture">Rain — Spring, Summer, Autumn</div>
      <div class="smart-gesture">Storm — Spring, Summer, Autumn</div>
      <div class="smart-gesture">Wind — All seasons</div>
      <div class="smart-gesture">Clear — All seasons</div>

      <p class="smart-help-note">
        Allow camera and microphone access when prompted.
      </p>
    </section>
  `;

  const seasonButtons =
    container.querySelector('.season-buttons');

  const weatherButtons =
    container.querySelector('.weather-buttons');

  const timeButtons =
    container.querySelectorAll('.time-button');

  const seasonKanji =
    container.querySelector('#current-season-kanji');

  const seasonName =
    container.querySelector('#current-season-name');

  const modeButtons =
    container.querySelectorAll('.nature-mode-button');

  const helpButton = container.querySelector('.smart-help-button');
  const helpPopup = container.querySelector('#smart-help');

  const controller = new AbortController();
  const { signal } = controller;

  const buttons = new Map();

  // Position the top-layer popover beside the nature panel.
  function positionHelp() {
    if (!helpPopup.matches(':popover-open')) return;

    const panel = container.querySelector('#nature-panel');
    const rect = panel.getBoundingClientRect();
    const gap = 12;
    const width = helpPopup.offsetWidth;
    const height = helpPopup.offsetHeight;
    const left = rect.right + gap + width <= window.innerWidth - gap
      ? rect.right + gap
      : Math.max(gap, Math.min(rect.left, window.innerWidth - width - gap));
    const top = Math.max(gap, Math.min(rect.top, window.innerHeight - height - gap));

    helpPopup.style.left = `${left}px`;
    helpPopup.style.top = `${top}px`;
  }

  helpPopup.addEventListener('toggle', positionHelp, { signal });
  window.addEventListener('resize', positionHelp, { signal });

  // Register nature control mode events.
  for (const button of modeButtons) {
    button.addEventListener(
      'click',
      () => {
        const mode = button.dataset.mode;

        if (!CONTROL_MODES.includes(mode)) {
          return;
        }

        updateState('input', {
          natureControlMode: mode,
        });

      },
      { signal }
    );
  }

  // Change only the time of day; preserve season and weather.
  for (const button of timeButtons) {
    button.addEventListener(
      'click',
      () => {
        const timeOfDay = button.dataset.timeOfDay;
        if (!['day', 'night'].includes(timeOfDay)) return;
        if (getState().nature.timeOfDay === timeOfDay) return;
        updateState('nature', { timeOfDay });
      },
      { signal }
    );
  }

  // Register weather control events.
  weatherButtons.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest(
        '.weather-button'
      );

      if (!button) {
        return;
      }

      const type = button.dataset.weather;

      if (type === 'clear') {
        clearWeather();
        return;
      }

      toggleWeather(type);
    },
    { signal }
  );

  // Create season selection buttons.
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
   * Render the weather controls available
   * in the current season.
   */
  function renderWeatherControls() {
    const availableWeather = getAvailableWeather();

    const types = [...availableWeather, 'clear'];

    weatherButtons.replaceChildren();

    for (const type of types) {
      const label = WEATHER_LABELS[type];

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'weather-button';
      button.dataset.weather = type;

      button.setAttribute('aria-pressed', 'false');

      button.innerHTML = `
        <span class="weather-kanji" lang="ja">
          ${label.kanji}
        </span>

        <span class="weather-name">
          ${label.name}
        </span>
      `;

      weatherButtons.appendChild(button);
    }

    renderWeatherSelection(getState());
  }

  /**
   * Synchronize weather buttons with application state.
   */
  function renderWeatherSelection(state) {
    const { weather } = state;

    const isClear = !Object.values(weather).some(Boolean);

    const weatherControls =
      weatherButtons.querySelectorAll('.weather-button');

    for (const button of weatherControls) {
      const type = button.dataset.weather;

      const isActive =
        type === 'clear' ? isClear : weather[type];

      button.classList.toggle(
        'active-weather',
        isActive
      );

      button.setAttribute(
        'aria-pressed',
        String(isActive)
      );
    }
  }

  /**
   * Synchronize control mode buttons with application state.
   */
  function renderControlMode(state) {
    const mode = state.input.natureControlMode;

    for (const button of modeButtons) {
      const isActive = button.dataset.mode === mode;

      button.classList.toggle(
        'active-mode',
        isActive
      );

      button.setAttribute(
        'aria-pressed',
        String(isActive)
      );
    }

    helpButton.hidden = mode !== 'smart';

    if (mode !== 'smart' && helpPopup.matches(':popover-open')) {
      helpPopup.hidePopover();
    }
  }

  /**
   * Synchronize season controls and indicator
   * with application state.
   */
  function renderSelection(state) {
    const { currentSeason } =
      getSeasonState(state.nature.time);

    const label = SEASON_LABELS[currentSeason];

    seasonKanji.textContent = label.kanji;
    seasonName.textContent = label.japanese;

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

  function renderTimeOfDay(state) {
    const selected = state.nature.timeOfDay ?? 'day';

    document.documentElement.dataset.timeOfDay = selected;

    for (const button of timeButtons) {
      const active = button.dataset.timeOfDay === selected;
      button.classList.toggle('active-time', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  // Synchronize weather with the initial season.
  syncWeatherWithSeason();

  // Render the initial application state.
  const initialState = getState();

  renderControlMode(initialState);
  renderSelection(initialState);
  renderTimeOfDay(initialState);
  renderWeatherControls();

  let selectedSeason = getSeasonState(
    initialState.nature.time
  ).currentSeason;

  // React to changes in the shared application state.
  const unsubscribe = subscribe((state, group) => {
    if (group === 'nature') {
      renderTimeOfDay(state);
      const nextSeason = getSeasonState(
        state.nature.time
      ).currentSeason;

      // Avoid rebuilding weather buttons on day/night changes.
      if (nextSeason !== selectedSeason) {
        selectedSeason = nextSeason;
        syncWeatherWithSeason();
        renderSelection(state);
        renderWeatherControls();
      }
    }

    if (group === 'weather') {
      renderWeatherSelection(state);
    }

    if (group === 'input') {
      renderControlMode(state);
    }
  });

  cleanup = () => {
    if (helpPopup.matches(':popover-open')) {
      helpPopup.hidePopover();
    }
    controller.abort();
    unsubscribe();
    delete document.documentElement.dataset.timeOfDay;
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
