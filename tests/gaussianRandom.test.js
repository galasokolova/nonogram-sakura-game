import test from 'node:test';
import assert from 'node:assert/strict';

import { generateGaussianPair } from '../src/nature/sakura/blossom/gaussianRandom.js';
import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';

test('Gaussian generation produces finite coordinates', () => {
  const random = createSeededRandom(2410);

  for (let i = 0; i < 1000; i++) {
    const pair = generateGaussianPair(random);

    assert.ok(Number.isFinite(pair.x));
    assert.ok(Number.isFinite(pair.y));
  }
});

test('Gaussian generation safely handles zero input', () => {
  const pair = generateGaussianPair(() => 0);

  assert.ok(Number.isFinite(pair.x));
  assert.ok(Number.isFinite(pair.y));
});

test('Gaussian generation is deterministic', () => {
  const first = createSeededRandom(2410);
  const second = createSeededRandom(2410);

  for (let i = 0; i < 100; i++) {
    assert.deepEqual(
      generateGaussianPair(first),
      generateGaussianPair(second)
    );
  }
});

test('Gaussian distribution has approximately zero mean', () => {
  const random = createSeededRandom(2410);
  const count = 10000;

  let sumX = 0;
  let sumY = 0;

  for (let i = 0; i < count; i++) {
    const pair = generateGaussianPair(random);

    sumX += pair.x;
    sumY += pair.y;
  }

  assert.ok(Math.abs(sumX / count) < 0.05);
  assert.ok(Math.abs(sumY / count) < 0.05);
});

test('Gaussian distribution has approximately unit variance', () => {
  const random = createSeededRandom(2410);
  const count = 10000;

  let sum = 0;
  let sumSquared = 0;

  for (let i = 0; i < count; i++) {
    const { x, y } = generateGaussianPair(random);

    sum += x + y;
    sumSquared += x ** 2 + y ** 2;
  }

  const mean = sum / (count * 2);
  const variance = sumSquared / (count * 2) - mean ** 2;

  assert.ok(Math.abs(variance - 1) < 0.05);
});
