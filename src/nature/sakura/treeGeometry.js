import { Branch } from './Branch.js';
import { sakuraConfig } from './sakuraConfig.js';

import {
  createContinuation,
  createSideBranches,
  createSideBranch,
} from './branchGenerator.js';

import { createSeededRandom } from './seededRandom.js';

/**
 * Determine whether a branch can generate children.
 */
function canBranch(branch, depth) {
  const config = sakuraConfig.branching;

  const length = Math.hypot(
    branch.end.x - branch.start.x,
    branch.end.y - branch.start.y
  );

  return (
    depth < config.maxDepth &&
    branch.endWidth >= config.minBranchWidth &&
    length >= config.minBranchLength
  );
}

/**
 * Recursively generate a branch and its descendants.
 */
function growBranch(branch, depth, random, branches) {
  branches.push(branch);

  if (!canBranch(branch, depth)) {
    return;
  }

  const continuation = createContinuation(branch, random, depth);

  const sideBranches = createSideBranches(branch, random);

  growBranch(continuation, depth + 1, random, branches);

  for (const child of sideBranches) {
    growBranch(child, depth + 1, random, branches);
  }
}

/**
 * Generate additional fine branches without
 * modifying the original tree geometry.
 */
function generateFineBranches(branches) {
  const config = sakuraConfig.fineBranches;

  if (!config.enabled) {
    return [];
  }

  const random = createSeededRandom(config.seed);

  const fineBranches = [];

  for (const branch of branches) {
    const length = Math.hypot(
      branch.end.x - branch.start.x,
      branch.end.y - branch.start.y
    );

    if (
      branch.endWidth < config.minParentWidth ||
      branch.endWidth > config.maxParentWidth ||
      length < config.minParentLength
    ) {
      continue;
    }

    if (random() >= config.probability) {
      continue;
    }

    for (let i = 0; i < config.count; i++) {
      const t =
        config.minPosition +
        random() *
          (config.maxPosition - config.minPosition);

      const twig = createSideBranch(
        branch,
        t,
        `fine-${i}`,
        random
      );

      fineBranches.push(twig);
    }
  }

  return fineBranches;
}

/**
 * Generate deterministic recursive tree geometry.
 *
 * @returns {Branch[]} Collection of tree branches.
 */
export function generateTreeGeometry() {
  const branches = [];

  const random = createSeededRandom(sakuraConfig.seed);

  for (const config of sakuraConfig.mainBranches) {
    const root = new Branch(config);

    growBranch(root, 0, random, branches);
  }

  return [
  ...branches,
  ...generateFineBranches(branches),
  ];
}
