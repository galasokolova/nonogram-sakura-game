import {
  TIME_OF_DAY,
  dayNightConfig,
} from './dayNightConfig.js';

/**
 * Create an independent day and night transition engine.
 */
export function createDayNightEngine(
  initialTimeOfDay = TIME_OF_DAY.DAY
) {
  const { illumination, transitionDuration } =
    dayNightConfig;

  let current = illumination[initialTimeOfDay];
  let target = current;

  /**
   * Set the target time of day.
   */
  function setTimeOfDay(timeOfDay) {
    if (!Object.hasOwn(illumination, timeOfDay)) {
      throw new Error(
        `Unknown time of day: ${timeOfDay}`
      );
    }

    target = illumination[timeOfDay];
  }

  /**
   * Update the illumination using elapsed time.
   */
  function update(dt) {
    const step = Math.max(0, dt) / transitionDuration;

    if (current < target) {
      current = Math.min(target, current + step);
    } else if (current > target) {
      current = Math.max(target, current - step);
    }

    return getDayNightState();
  }

  /**
   * Return the current illumination state.
   */
  function getDayNightState() {
    return {
      daylight: current,
      nightlight: 1 - current,
      transitioning: current !== target,
    };
  }

  return {
    setTimeOfDay,
    update,
    getDayNightState,
  };
}
