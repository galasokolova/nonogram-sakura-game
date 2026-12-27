import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  getState,
  updateState,
} from '../src/model/state.js';

import {
  getAvailableWeather,
  setWeather,
  toggleWeather,
  clearWeather,
  syncWeatherWithSeason,
} from '../src/nature/weather/weatherController.js';

import {
  CLEAR_WEATHER,
} from '../src/nature/weather/weatherConfig.js';

beforeEach(() => {
  updateState('nature', { time: 0 });
  clearWeather();
});

test('Warm seasons allow rain, storm and wind', () => {
  for (const time of [0, 0.25, 0.5]) {
    updateState('nature', { time });

    assert.deepEqual(
      getAvailableWeather(),
      ['rain', 'storm', 'wind']
    );
  }
});

test('Winter allows snow and wind', () => {
  updateState('nature', { time: 0.75 });

  assert.deepEqual(
    getAvailableWeather(),
    ['snow', 'wind']
  );
});

test('Weather incompatible with the season is rejected', () => {
  assert.equal(setWeather('snow'), false);
  assert.equal(getState().weather.snow, false);

  updateState('nature', { time: 0.75 });

  assert.equal(setWeather('rain'), false);
  assert.equal(setWeather('storm'), false);

  assert.deepEqual(
    getState().weather,
    CLEAR_WEATHER
  );
});

test('Precipitation effects are mutually exclusive', () => {
  setWeather('rain');
  setWeather('storm');

  const { weather } = getState();

  assert.equal(weather.rain, false);
  assert.equal(weather.storm, true);
  assert.equal(weather.snow, false);
});

test('Wind remains independent of precipitation', () => {
  setWeather('wind');
  setWeather('rain');
  setWeather('storm');

  const { weather } = getState();

  assert.equal(weather.wind, true);
  assert.equal(weather.storm, true);
  assert.equal(weather.rain, false);
});

test('Season changes remove only incompatible weather', () => {
  setWeather('rain');
  setWeather('wind');

  updateState('nature', { time: 0.75 });
  syncWeatherWithSeason();

  assert.deepEqual(getState().weather, {
    rain: false,
    storm: false,
    snow: false,
    wind: true,
  });

  setWeather('snow');

  updateState('nature', { time: 0 });
  syncWeatherWithSeason();

  assert.deepEqual(getState().weather, {
    rain: false,
    storm: false,
    snow: false,
    wind: true,
  });
});

test('Clear disables all weather effects', () => {
  setWeather('rain');
  setWeather('wind');

  clearWeather();

  assert.deepEqual(
    getState().weather,
    CLEAR_WEATHER
  );
});

test('Repeated voice commands preserve the selected effect', () => {
  setWeather('rain');
  setWeather('rain');

  assert.equal(getState().weather.rain, true);
});

test('Manual weather controls toggle an effect', () => {
  toggleWeather('rain');

  assert.equal(getState().weather.rain, true);

  toggleWeather('rain');

  assert.equal(getState().weather.rain, false);
});
