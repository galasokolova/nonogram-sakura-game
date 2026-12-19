import { initGame } from '../controller/gameController.js';
import {
  getLevelParam,
  loadLevelOrFail,
  setTitleFromLevel,
} from './utils/levelLoader.js';

(async function main() {
  try {
    const levelName = getLevelParam();

    setTitleFromLevel(levelName);

    await loadLevelOrFail(levelName, async (level) => {
      initGame(level);
    });
  } catch (err) {
    console.error(err);
    alert(err.message || 'Failed to load the specified level.');
  }
})();
