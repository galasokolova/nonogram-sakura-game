import {
  getState,
  updateState,
} from '../../model/state.js';

import {
  SEASONS,
  SEASON_COUNT,
} from '../../nature/seasons/seasonConfig.js';

import {
  GESTURE,
} from './gestureRecognizer.js';

/**
 * Select a specific season.
 */
function changeSeason(season) {
  const seasonIndex = SEASONS.indexOf(season);

  if (seasonIndex === -1) return;

  const time = seasonIndex / SEASON_COUNT;

  if (getState().nature.time === time) return;

  updateState('nature', {
    time,
  });
}

/**
 * Select the time of day.
 */
function changeTimeOfDay(timeOfDay) {
  if (
    getState().nature.timeOfDay === timeOfDay
  ) {
    return;
  }

  updateState('nature', {
    timeOfDay,
  });
}

/**
 * Convert a confirmed static gesture into a nature action.
 */
export function applyNatureGesture(gesture) {
  if (
    getState().input.natureControlMode !== 'smart'
  ) {
    return;
  }

  switch (gesture) {
    case GESTURE.WINTER:
      changeSeason('winter');
      break;

    case GESTURE.SPRING:
      changeSeason('spring');
      break;

    case GESTURE.SUMMER:
      changeSeason('summer');
      break;

    case GESTURE.AUTUMN:
      changeSeason('autumn');
      break;

    case GESTURE.DAY:
      changeTimeOfDay('day');
      break;

    case GESTURE.NIGHT:
      changeTimeOfDay('night');
      break;

    default:
      break;
  }
}
