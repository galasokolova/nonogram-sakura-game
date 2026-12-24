import { blossomConfig } from './blossomConfig.js';

import {
  generateBranchClusters as generateClustersForBranch,
  generateTreeClusters as generateClustersForTree,
} from '../clusterDistribution.js';

/**
 * Generate blossom clusters along a branch.
 */
export function generateBranchClusters(branch, random) {
  return generateClustersForBranch(
    branch,
    random,
    blossomConfig.distribution
  );
}

/**
 * Generate blossom clusters for the entire tree.
 */
export function generateTreeClusters(branches) {
  return generateClustersForTree(
    branches,
    blossomConfig.distribution,
    blossomConfig.seed
  );
}
