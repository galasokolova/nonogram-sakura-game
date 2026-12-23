import test from 'node:test';
import assert from 'node:assert/strict';

import { Branch } from '../src/nature/sakura/Branch.js';
import { sakuraConfig } from '../src/nature/sakura/sakuraConfig.js';
import { createContinuation } from '../src/nature/sakura/branchGenerator.js';
import { generateTreeGeometry } from '../src/nature/sakura/treeGeometry.js';

import { createSideBranches } from '../src/nature/sakura/branchGenerator.js';

import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';

function createParent() {
  return new Branch(sakuraConfig.mainBranches[0]);
}

function generateTreeWithFineBranches(enabled) {
  const previousValue = sakuraConfig.fineBranches.enabled;

  try {
    sakuraConfig.fineBranches.enabled = enabled;

    return generateTreeGeometry();
  } finally {
    sakuraConfig.fineBranches.enabled = previousValue;
  }
}

test('Continuation starts at the parent endpoint', () => {
  const parent = createParent();
  const child = createContinuation(parent);

  assert.deepEqual(child.start, parent.end);
});

test('Continuation is thinner than its parent', () => {
  const parent = createParent();
  const child = createContinuation(parent);

  assert.ok(child.startWidth < parent.endWidth);
  assert.ok(child.endWidth < child.startWidth);
  assert.ok(child.endWidth > 0);
});

test('Continuation has a unique identifier', () => {
  const parent = createParent();
  const child = createContinuation(parent);

  assert.equal(child.id, `${parent.id}-continuation`);
});

test('Continuation generation preserves parent geometry', () => {
  const parent = createParent();
  const original = JSON.stringify(parent);

  createContinuation(parent);

  assert.equal(JSON.stringify(parent), original);
});

test('Recursive tree contains multiple generations', () => {
  const branches = generateTreeGeometry();

  const rootCount = sakuraConfig.mainBranches.length;

  const sideCount = sakuraConfig.branching.sideBranchCount;

  const firstGenerationCount = rootCount * (2 + sideCount);

  assert.ok(branches.length > firstGenerationCount);
});

test('Generated branches have unique identifiers', () => {
  const branches = generateTreeGeometry();
  const ids = branches.map((branch) => branch.id);

  assert.equal(new Set(ids).size, branches.length);
});

test('Tree geometry generation is deterministic', () => {
  assert.deepEqual(generateTreeGeometry(), generateTreeGeometry());
});

test('Side branch count matches configuration', () => {
  const parent = createParent();
  const random = createSeededRandom(2407);

  const branches = createSideBranches(parent, random);

  assert.equal(branches.length, sakuraConfig.branching.sideBranchCount);
});

test('Side branches are thinner than their parent', () => {
  const parent = createParent();
  const random = createSeededRandom(2407);

  const branches = createSideBranches(parent, random);

  for (const branch of branches) {
    assert.ok(branch.startWidth < parent.endWidth);
    assert.ok(branch.endWidth < branch.startWidth);
    assert.ok(branch.endWidth > 0);
  }
});

test('Side branch generation is deterministic', () => {
  const parent = createParent();

  assert.deepEqual(
    createSideBranches(parent, createSeededRandom(2407)),
    createSideBranches(parent, createSeededRandom(2407))
  );
});

test('Side branch generation preserves parent geometry', () => {
  const parent = createParent();
  const original = JSON.stringify(parent);

  createSideBranches(parent, createSeededRandom(2407));

  assert.equal(JSON.stringify(parent), original);
});

test('Recursive tree respects the maximum branch count', () => {
  const config = sakuraConfig.branching;

  const childrenPerBranch = 1 + config.sideBranchCount;

  let maximumCount = 0;

  for (let depth = 0; depth <= config.maxDepth; depth++) {
    maximumCount += childrenPerBranch ** depth;
  }

  maximumCount *= sakuraConfig.mainBranches.length;

  const branches = generateTreeWithFineBranches(false);

  assert.ok(branches.length <= maximumCount);
});

test('Recursive branches have valid widths', () => {
  const branches = generateTreeGeometry();

  for (const branch of branches) {
    assert.ok(branch.startWidth > 0);
    assert.ok(branch.endWidth > 0);
    assert.ok(branch.endWidth <= branch.startWidth);
  }
});

test('Recursive branches contain finite coordinates', () => {
  const branches = generateTreeGeometry();

  for (const branch of branches) {
    const points = [branch.start, branch.control1, branch.control2, branch.end];

    for (const point of points) {
      assert.ok(Number.isFinite(point.x));
      assert.ok(Number.isFinite(point.y));
    }
  }
});

test('Recursive tree contains thin branches', () => {
  const branches = generateTreeGeometry();

  assert.ok(branches.some((branch) => branch.startWidth < 0.002));
});

test('Fine branch generation increases the branch count', () => {
  const original = generateTreeWithFineBranches(false);
  const expanded = generateTreeWithFineBranches(true);

  assert.ok(expanded.length > original.length);
});

test('Fine branches preserve the original tree geometry', () => {
  const original = generateTreeWithFineBranches(false);
  const expanded = generateTreeWithFineBranches(true);

  assert.deepEqual(
    expanded.slice(0, original.length),
    original
  );
});

test('Fine branch count respects the configured limit', () => {
  const original = generateTreeWithFineBranches(false);
  const expanded = generateTreeWithFineBranches(true);

  const additionalCount = expanded.length - original.length;

  const maximumAdditionalCount =
    original.length * sakuraConfig.fineBranches.count;

  assert.ok(additionalCount <= maximumAdditionalCount);
});

test('Fine branches have unique identifiers', () => {
  const branches = generateTreeWithFineBranches(true);
  const ids = branches.map((branch) => branch.id);

  assert.equal(new Set(ids).size, branches.length);
});

test('Fine branch generation is deterministic', () => {
  assert.deepEqual(
    generateTreeWithFineBranches(true),
    generateTreeWithFineBranches(true)
  );
});

test('Disabling fine branches restores the original tree', () => {
  const original = generateTreeWithFineBranches(false);

  generateTreeWithFineBranches(true);

  const restored = generateTreeWithFineBranches(false);

  assert.deepEqual(restored, original);
});

test('Fine branches are thinner than their parent branches', () => {
  const original = generateTreeWithFineBranches(false);
  const expanded = generateTreeWithFineBranches(true);

  const parents = new Map(
    original.map((branch) => [branch.id, branch])
  );

  const fineBranches = expanded.slice(original.length);

  assert.ok(fineBranches.length > 0);

  for (const branch of fineBranches) {
    const parentId = branch.id.replace(/-side-fine-\d+$/, '');
    const parent = parents.get(parentId);

    assert.ok(parent);
    assert.ok(branch.startWidth < parent.startWidth);
    assert.ok(branch.endWidth < branch.startWidth);
    assert.ok(branch.endWidth > 0);
  }
});