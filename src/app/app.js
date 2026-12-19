import { renderMainMenu } from '../screens/mainMenu.js';
import {
  renderSizeSelection,
  renderLevelSelection,
} from '../screens/levelSelection.js';
import { renderGameScreen } from '../screens/gameScreen.js';

import { importLevel } from '../main/utils/levelLoader.js';
import { initGame, destroyGame } from '../controller/gameController.js';

/**
 * Initialize the application.
 */
export function initApp() {
  const container = document.getElementById('app');

  if (!container) {
    throw new Error('Application container not found.');
  }

  function showMainMenu() {
    renderMainMenu(container, showSizeSelection);
  }

  function showSizeSelection(category) {
    renderSizeSelection(
      container,
      category,
      (size) => showLevelSelection(category, size),
      showMainMenu
    );
  }

  function showLevelSelection(category, size) {
    renderLevelSelection(
      container,
      category,
      size,
      (levelId) => showGame(category, size, levelId),
      () => showSizeSelection(category)
    );
  }

  async function showGame(category, size, levelId) {
    container.innerHTML = `
      <section class="screen">
        <p>Loading puzzle...</p>
      </section>
    `;

    try {
      const level = await importLevel(levelId);

      renderGameScreen(container, levelId, () => {
        destroyGame();
        showLevelSelection(category, size);
      });

      initGame(level);
    } catch (error) {
      console.error('Failed to initialize game:', error);

      destroyGame();

      alert('Failed to load the puzzle.');

      showLevelSelection(category, size);
    }
  }

  showMainMenu();
}
