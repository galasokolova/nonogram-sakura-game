import { Branch } from './Branch.js';
import { sakuraConfig } from './sakuraConfig.js';

/**
 * Generate the main branch geometry.
 *
 * @returns {Branch[]} Collection of main branches.
 */
export function generateTreeGeometry() {
  return sakuraConfig.mainBranches.map((config) => new Branch(config));
}
