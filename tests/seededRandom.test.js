import test from 'node:test';
import assert from 'node:assert/strict';

import { createSeededRandom } from '../src/nature/sakura/seededRandom.js';

test('Random values remain within the valid range', () => {
  const random = createSeededRandom(2407);

  for (let i = 0; i < 1000; i++) {
    const value = random();

    assert.ok(value >= 0);
    assert.ok(value < 1);
  }
});

test('Identical seeds produce identical sequences', () => {
  const random1 = createSeededRandom(2407);
  const random2 = createSeededRandom(2407);

  for (let i = 0; i < 100; i++) {
    assert.equal(random1(), random2());
  }
});

test('Different seeds produce different sequences', () => {
  const random1 = createSeededRandom(2407);
  const random2 = createSeededRandom(1234);

  const sequence1 = Array.from({ length: 10 }, () => random1());

  const sequence2 = Array.from({ length: 10 }, () => random2());

  assert.notDeepEqual(sequence1, sequence2);
});

test('Generator state changes after each call', () => {
  const random = createSeededRandom(2407);

  assert.notEqual(random(), random());
});

test('Generator instances maintain independent states', () => {
  const random1 = createSeededRandom(2407);
  const random2 = createSeededRandom(2407);

  random1();
  random1();

  const reference = createSeededRandom(2407);

  assert.equal(random2(), reference());
});
