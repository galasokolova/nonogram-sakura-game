import { createBackButton } from './backButton.js';
import { createHomeButton } from './homeButton.js';

/**
 * Create reusable screen navigation controls.
 */
export function createNavigationControls(onBack, onHome) {
  const navigation = document.createElement('nav');

  navigation.className = 'navigation-controls';
  navigation.setAttribute('aria-label', 'Screen navigation');

  navigation.append(
    createBackButton(onBack),
    createHomeButton(onHome)
  );

  return navigation;
}
