import { createLevel } from '../../../utils/levelFactory.js';

export const snake = createLevel([
  [1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1],
]);
