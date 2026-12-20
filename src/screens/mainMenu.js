/**
 * Render the main menu screen.
 */
export function renderMainMenu(container, onSelectCategory) {
  container.innerHTML = `
    <section class="screen" id="main-menu">
      <h1 class="main-title">Sakura</h1>
      <p class="app-subtitle">The Flow of Time</p>

      <div class="menu-buttons">
        <button
          type="button"
          class="main-button"
          data-category="black_white"
        >
          Black-and-White Nonograms
        </button>
      </div>
    </section>
  `;

  const categoryButton = container.querySelector(
    '[data-category="black_white"]'
  );

  categoryButton.addEventListener('click', () => {
    onSelectCategory('black_white');
  });
}
