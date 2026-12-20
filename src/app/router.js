/**
 * Return the current application route.
 */
export function getCurrentRoute() {
  return window.location.hash.slice(1) || '/';
}

/**
 * Navigate to a new application route.
 */
export function navigate(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  window.location.hash = normalizedPath;
}

/**
 * Initialize hash-based routing.
 */
export function initRouter(onRouteChange) {
  const controller = new AbortController();
  const { signal } = controller;

  function handleRouteChange() {
    onRouteChange(getCurrentRoute());
  }

  window.addEventListener('hashchange', handleRouteChange, { signal });

  handleRouteChange();

  return () => controller.abort();
}
