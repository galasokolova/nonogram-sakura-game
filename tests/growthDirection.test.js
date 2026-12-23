import test from 'node:test';
import assert from 'node:assert/strict';

import { getGrowthAngle } from '../src/nature/sakura/growthDirection.js';

import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';

import { sakuraConfig } from '../src/nature/sakura/sakuraConfig.js';

const config = sakuraConfig.branching;

test('Right branch preserves its horizontal direction', () => {
  const angle = getGrowthAngle(0, () => 0.5, config);

  assert.ok(Math.cos(angle) > 0);
});

test('Left branch preserves its horizontal direction', () => {
  const angle = getGrowthAngle(Math.PI, () => 0.5, config);

  assert.ok(Math.cos(angle) < 0);
});

test('Upward growth produces negative vertical direction', () => {
  const angle = getGrowthAngle(0, () => 0.2, config);

  assert.ok(Math.sin(angle) < 0);
});

test('Downward growth produces positive vertical direction', () => {
  const angle = getGrowthAngle(0, () => 0.9, config);

  assert.ok(Math.sin(angle) > 0);
});

test('Left branches can grow upward', () => {
  const angle = getGrowthAngle(Math.PI, () => 0.2, config);

  assert.ok(Math.sin(angle) < 0);
});

test('Left branches can grow downward', () => {
  const angle = getGrowthAngle(Math.PI, () => 0.9, config);

  assert.ok(Math.sin(angle) > 0);
});

test('Upward growth occurs more frequently', () => {
  const random = createSeededRandom(2407);

  let upwardCount = 0;

  for (let i = 0; i < 1000; i++) {
    const angle = getGrowthAngle(0, random, config);

    if (Math.sin(angle) < 0) {
      upwardCount++;
    }
  }

  const ratio = upwardCount / 1000;

  assert.ok(Math.abs(ratio - config.upwardProbability) < 0.05);
});
