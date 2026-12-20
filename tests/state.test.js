import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { getState, updateState, subscribe } from '../src/model/state.js';

const initialState = getState();

beforeEach(() => {
  for (const [group, values] of Object.entries(initialState)) {
    updateState(group, values);
  }
});

test('State contains all required groups', () => {
  const state = getState();

  assert.deepEqual(Object.keys(state).sort(), [
    'audio',
    'input',
    'nature',
    'puzzle',
    'weather',
  ]);
});

test('Initial puzzle progress is zero', () => {
  assert.equal(getState().puzzle.progress, 0);
  assert.equal(getState().puzzle.completed, false);
});

test('State group can be updated', () => {
  updateState('puzzle', { progress: 0.5 });

  assert.equal(getState().puzzle.progress, 0.5);
});

test('Updating a property preserves other properties', () => {
  updateState('weather', { rain: true });
  updateState('weather', { wind: true });

  const weather = getState().weather;

  assert.equal(weather.rain, true);
  assert.equal(weather.wind, true);
  assert.equal(weather.snow, false);
});

test('Updating one group preserves other groups', () => {
  const previous = getState();

  updateState('weather', { rain: true });

  assert.deepEqual(getState().puzzle, previous.puzzle);
  assert.deepEqual(getState().nature, previous.nature);
  assert.deepEqual(getState().audio, previous.audio);
  assert.deepEqual(getState().input, previous.input);
});

test('Returned state is an independent copy', () => {
  const copy = getState();

  copy.puzzle.progress = 1;
  copy.weather.rain = true;

  assert.equal(getState().puzzle.progress, 0);
  assert.equal(getState().weather.rain, false);
});

test('Subscriber receives updated state and group', () => {
  let receivedState = null;
  let receivedGroup = null;

  const unsubscribe = subscribe((state, group) => {
    receivedState = state;
    receivedGroup = group;
  });

  try {
    updateState('puzzle', { progress: 0.75 });

    assert.equal(receivedGroup, 'puzzle');
    assert.equal(receivedState.puzzle.progress, 0.75);
  } finally {
    unsubscribe();
  }
});

test('Multiple subscribers receive notifications', () => {
  let firstCalls = 0;
  let secondCalls = 0;

  const unsubscribeFirst = subscribe(() => {
    firstCalls++;
  });

  const unsubscribeSecond = subscribe(() => {
    secondCalls++;
  });

  try {
    updateState('weather', { rain: true });

    assert.equal(firstCalls, 1);
    assert.equal(secondCalls, 1);
  } finally {
    unsubscribeFirst();
    unsubscribeSecond();
  }
});

test('Unsubscribed listener receives no notifications', () => {
  let calls = 0;

  const unsubscribe = subscribe(() => {
    calls++;
  });

  unsubscribe();

  updateState('puzzle', { progress: 0.5 });

  assert.equal(calls, 0);
});

test('Unknown state group throws an error', () => {
  assert.throws(
    () => updateState('unknown', { value: 10 }),
    /Unknown state group/
  );
});
