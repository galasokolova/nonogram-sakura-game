import { renderMainMenu } from '../screens/mainMenu.js';
import {
  renderSizeSelection,
  renderLevelSelection,
} from '../screens/levelSelection.js';
import { renderGameScreen } from '../screens/gameScreen.js';

import { getAvailableLevels, importLevel } from '../utils/levelLoader.js';

import { initGame, destroyGame } from '../controller/gameController.js';

import { initRouter, navigate } from './router.js';

/**
 * Initialize the application.
 */
export function initApp() {
  const container = document.getElementById('app');

  if (!container) {
    throw new Error('Application container not found.');
  }

  let routeVersion = 0;

  /**
   * Render the main menu.
   */
  function showMainMenu() {
    renderMainMenu(container, (category) => {
      navigate(`/sizes/${category}`);
    });
  }

  /**
   * Navigate directly to the main menu.
   */
  function goHome() {
    navigate('/');
  }

  /**
   * Render the size selection screen.
   */
  function showSizeSelection(category) {
    renderSizeSelection(
      container,
      category,
      (size) => navigate(`/levels/${category}/${size}`),
      goHome,
      goHome
    );
  }

  /**
   * Render the level selection screen.
   */
  function showLevelSelection(category, size) {
    renderLevelSelection(
      container,
      category,
      size,
      (levelId) => navigate(`/game/${levelId}`),
      () => navigate(`/sizes/${category}`),
      goHome
    );
  }

  /**
   * Render an unknown route screen.
   */
  function showNotFound() {
    container.innerHTML = `
      <section class="screen">
        <h1 class="level-title">Page Not Found</h1>
        <p>The requested screen does not exist.</p>
        <button type="button" class="main-button" id="home-button">
          Main Menu
        </button>
      </section>
    `;

    container
      .querySelector('#home-button')
      .addEventListener('click', () => navigate('/'));
  }

  /**
   * Load and initialize a puzzle.
   */
  async function showGame(levelId, version) {
    const [category, size] = levelId.split('/');

    container.innerHTML = `
      <section class="screen">
        <p>Loading puzzle...</p>
      </section>
    `;

    try {
      const level = await importLevel(levelId);

      // Ignore outdated asynchronous operations.
      if (version !== routeVersion) {
        return;
      }

      renderGameScreen(
        container,
        levelId,
        () => navigate(`/levels/${category}/${size}`),
        goHome
      );

      initGame(level);
    } catch (error) {
      if (version !== routeVersion) {
        return;
      }

      console.error('Failed to initialize game:', error);

      destroyGame();

      alert('Failed to load the puzzle.');

      navigate(`/levels/${category}/${size}`);
    }
  }

  /**
   * Resolve the current route and render its screen.
   */
  function handleRouteChange(route) {
    routeVersion += 1;

    destroyGame();

    const parts = route.split('/').filter(Boolean);
    const [screen, category, size, name] = parts;

    const levels = getAvailableLevels();

    if (route === '/') {
      showMainMenu();
      return;
    }

    if (
      screen === 'sizes' &&
      parts.length === 2 &&
      levels.some((level) => level.category === category)
    ) {
      showSizeSelection(category);
      return;
    }

    if (
      screen === 'levels' &&
      parts.length === 3 &&
      levels.some((level) => level.category === category && level.size === size)
    ) {
      showLevelSelection(category, size);
      return;
    }

    if (screen === 'game' && parts.length === 4) {
      const levelId = `${category}/${size}/${name}`;

      if (levels.some((level) => level.id === levelId)) {
        showGame(levelId, routeVersion);
        return;
      }
    }

    showNotFound();
  }

  initRouter(handleRouteChange);
}
