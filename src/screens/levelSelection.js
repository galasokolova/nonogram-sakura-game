import { getAvailableLevels } from '../utils/levelLoader.js';
import { createNavigationControls } from '../view/navigationControls.js';

/**
 * Create a reusable menu button.
 */
function createMenuButton(label, onClick) {
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'main-button';
  button.textContent = label;

  button.addEventListener('click', onClick);

  return button;
}

/**
 * Render the puzzle size selection screen.
 */
export function renderSizeSelection(
    container,
    category,
    onSelectSize,
    onBack,
    onHome
  ) {
  const levels = getAvailableLevels().filter(
    (level) => level.category === category
  );

  const sizes = [...new Set(levels.map((level) => level.size))];

  container.innerHTML = `
    <section class="screen" id="size-selection">
      <h1 class="level-title">Select Puzzle Size</h1>
      <div class="menu-buttons"></div>
    </section>
  `;

  const menu = container.querySelector('.menu-buttons');

  for (const size of sizes) {
    const label = size.replace('_', ' × ');

    const button = createMenuButton(label, () => {
      onSelectSize(size);
    });

    menu.appendChild(button);
  }

  container
    .querySelector('.screen')
    .prepend(createNavigationControls(onBack, onHome));
}

/**
 * Render the puzzle level selection screen.
 */
export function renderLevelSelection(
  container,
  category,
  size,
  onSelectLevel,
  onBack,
  onHome
) {
  const levels = getAvailableLevels().filter(
    (level) => level.category === category && level.size === size
  );

  container.innerHTML = `
    <section class="screen" id="level-selection">
      <h1 class="level-title"></h1>
      <div class="menu-buttons"></div>
    </section>
  `;

  const title = container.querySelector('.level-title');
  title.textContent = size.replace('_', ' × ');

  const menu = container.querySelector('.menu-buttons');

  for (const level of levels) {
    const button = createMenuButton(level.title, () => {
      onSelectLevel(level.id);
    });

    menu.appendChild(button);
  }

  container
    .querySelector('.screen')
    .prepend(createNavigationControls(onBack, onHome));
}
