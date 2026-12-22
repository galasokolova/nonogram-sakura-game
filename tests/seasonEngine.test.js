import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeTime,
  getSeasonState,
  getSeasonPalette,
} from '../src/nature/seasons/seasonEngine.js';

import {
  SEASONS,
  SEASON_PALETTES,
} from '../src/nature/seasons/seasonConfig.js';

// Time normalization

test('Time within the annual cycle remains unchanged', () => {
  assert.equal(normalizeTime(0.5), 0.5);
});

test('A complete annual cycle returns to zero', () => {
  assert.equal(normalizeTime(1), 0);
});

test('Time greater than one wraps to the next cycle', () => {
  assert.equal(normalizeTime(1.25), 0.25);
});

test('Negative time wraps to the previous cycle', () => {
  assert.equal(normalizeTime(-0.25), 0.75);
});

test('Multiple annual cycles are normalized correctly', () => {
  assert.equal(normalizeTime(3.5), 0.5);
  assert.equal(normalizeTime(-2.5), 0.5);
});

test('Invalid time values are rejected', () => {
  for (const value of [NaN, Infinity, -Infinity, '0.5', null]) {
    assert.throws(() => normalizeTime(value), TypeError);
  }
});

// Seasonal transitions

test('Time zero represents spring', () => {
  assert.deepEqual(getSeasonState(0), {
    time: 0,
    currentSeason: 'spring',
    nextSeason: 'summer',
    blend: 0,
  });
});

test('Time 0.25 represents summer', () => {
  assert.equal(getSeasonState(0.25).currentSeason, 'summer');
});

test('Time 0.5 represents autumn', () => {
  assert.equal(getSeasonState(0.5).currentSeason, 'autumn');
});

test('Time 0.75 represents winter', () => {
  assert.equal(getSeasonState(0.75).currentSeason, 'winter');
});

test('Seasonal midpoint produces a blend of 0.5', () => {
  for (const time of [0.125, 0.375, 0.625, 0.875]) {
    assert.equal(getSeasonState(time).blend, 0.5);
  }
});

test('Winter transitions back to spring', () => {
  const state = getSeasonState(0.875);

  assert.equal(state.currentSeason, 'winter');
  assert.equal(state.nextSeason, 'spring');
  assert.equal(state.blend, 0.5);
});

test('Seasonal cycle repeats continuously', () => {
  assert.deepEqual(getSeasonState(1.25), getSeasonState(0.25));
});

test('Seasonal cycle supports backward movement', () => {
  assert.deepEqual(getSeasonState(-0.25), getSeasonState(0.75));
});

test('Blend remains within the valid range', () => {
  for (let i = -200; i <= 200; i++) {
    const { blend } = getSeasonState(i / 100);

    assert.ok(blend >= 0 && blend < 1);
  }
});

// Seasonal palette interpolation

test('Season boundaries return the original palettes', () => {
  SEASONS.forEach((season, index) => {
    const time = index / SEASONS.length;

    assert.deepEqual(getSeasonPalette(time), SEASON_PALETTES[season]);
  });
});

test('Spring transitions smoothly into summer', () => {
  const palette = getSeasonPalette(0.125);

  assert.deepEqual(palette.sky.topColor, [110, 167, 205]);
  assert.equal(palette.mountain.snow.coverage, 0.2);
});

test('Winter transitions smoothly into spring', () => {
  const palette = getSeasonPalette(0.875);

  assert.deepEqual(palette.sky.topColor, [145, 175, 198]);

  const expectedCoverage =
    (SEASON_PALETTES.winter.mountain.snow.coverage +
     SEASON_PALETTES.spring.mountain.snow.coverage) / 2;

  assert.ok(
      Math.abs(
          palette.mountain.snow.coverage - expectedCoverage
      ) < 1e-10
  );
});

test('A complete annual cycle restores the spring palette', () => {
  assert.deepEqual(getSeasonPalette(1), getSeasonPalette(0));
});

test('Seasonal palettes support backward time movement', () => {
  assert.deepEqual(getSeasonPalette(-0.125), getSeasonPalette(0.875));
});

test('Snow coverage remains within the valid range', () => {
  for (let i = 0; i <= 400; i++) {
    const palette = getSeasonPalette(i / 400);
    const coverage = palette.mountain.snow.coverage;

    assert.ok(coverage >= 0 && coverage <= 1);
  }
});

test('Generated palettes do not modify the configuration', () => {
  const original = structuredClone(SEASON_PALETTES);
  const palette = getSeasonPalette(0);

  palette.sky.topColor[0] = 0;
  palette.mountain.snow.coverage = 1;

  assert.deepEqual(SEASON_PALETTES, original);
});
