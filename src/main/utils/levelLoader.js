export function getLevelParam(search = window.location.search) {
  const params = new URLSearchParams(search);
  return params.get('level');
}

export function formatLevelTitle(levelName) {
  const filename = levelName.split('/').pop();
  return filename
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/(\d+)/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

export function setTitleFromLevel(levelName, selector = '#game-title') {
  const el = document.querySelector(selector);
  if (!el || !levelName) return;
  el.textContent = formatLevelTitle(levelName);
}

/** imports level modules with Vite import.meta.glob */
const levelModules = import.meta.glob('../../levels/**/*.js');

/**
 * Return metadata for all available puzzle levels.
 */
export function getAvailableLevels() {
  return Object.keys(levelModules)
    .map((path) => {
      const id = path.replace('../../levels/', '').replace(/\.js$/, '');

      const [category, size, name] = id.split('/');
      const [rows, cols] = size.split('_').map(Number);

      return {
        id,
        category,
        size,
        name,
        title: formatLevelTitle(name),
        rows,
        cols,
      };
    })
    .sort((a, b) => {
      return (
        a.category.localeCompare(b.category) ||
        a.rows - b.rows ||
        a.cols - b.cols ||
        a.title.localeCompare(b.title)
      );
    });
}

export async function importLevel(levelName) {
  const exportName = levelName.split('/').pop();
  const key1 = `../../levels/${levelName}.js`;
  const key2 = `/src/levels/${levelName}.js`;

  const loader = levelModules[key1] || levelModules[key2];
  if (!loader) {
    throw new Error(
      `Level file not found: ${levelName}.js\n` +
        `Tried keys:\n - ${key1}\n - ${key2}\n` +
        `Available keys:\n${Object.keys(levelModules).join('\n')}`
    );
  }

  const mod = await loader();
  const level = mod[exportName] ?? mod.default;
  if (!level) {
    throw new Error(
      `Export "${exportName}" not found in ${levelName}.js. ` +
        `Either export "export const ${exportName} = {...}" or provide default export.`
    );
  }
  return level;
}

export async function loadLevelOrFail(levelName, onLoaded) {
  if (!levelName) throw new Error('Level not specified in URL');
  const level = await importLevel(levelName);
  await onLoaded(level);
  return level;
}
