/**
 * Create a reusable home navigation button.
 */
export function createHomeButton(onHome) {
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'home-button';
  button.title = 'Home';
  button.setAttribute('aria-label', 'Go to main menu');

  button.innerHTML = `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10L12 3L21 10" />
      <path d="M5 9V21H19V9" />
      <path d="M9 21V14H15V21" />
    </svg>
  `;

  button.addEventListener('click', onHome);

  return button;
}
