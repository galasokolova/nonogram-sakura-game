/**
 * Format a level identifier as a readable title.
 */
export function formatLevelTitle(levelName) {
  const filename = levelName.split('/').pop();

  return filename
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/(\d+)/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

/**
 * Discover available level modules.
 */
const levelModules = import.meta.glob('../levels/**/*.js');

/**
 * Return metadata for all available puzzle levels.
 */
export function getAvailableLevels() {
  return Object.keys(levelModules)
    .map((path) => {
      const id = path.replace('../levels/', '').replace(/\.js$/, '');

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

/**
 * Dynamically import a puzzle level.
 */
export async function importLevel(levelName) {
  const exportName = levelName.split('/').pop();
  const key = `../levels/${levelName}.js`;

  const loader = levelModules[key];

  if (!loader) {
    throw new Error(`Level file not found: ${levelName}`);
  }

  const module = await loader();
  const level = module[exportName] ?? module.default;

  if (!level) {
    throw new Error(`Export "${exportName}" not found in ${levelName}.js`);
  }

  return level;
}
