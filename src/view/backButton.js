/**
 * Create a reusable back navigation button.
 */
export function createBackButton(onBack) {
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'back-button';
  button.title = 'Back';
  button.setAttribute('aria-label', 'Go back');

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
      <path d="M20 12H4 M12 4L4 12L12 20" />
    </svg>
  `;

  button.addEventListener('click', onBack);

  return button;
}
