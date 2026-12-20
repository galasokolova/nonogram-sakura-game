/**
 * Shared application state.
 */
let state = {
  puzzle: {
    progress: 0,
    completed: false,
  },

  nature: {
    time: 0,
  },

  weather: {
    sun: false,
    rain: false,
    storm: false,
    snow: false,
    wind: false,
  },

  audio: {
    muted: false,
    volume: 0.5,
  },

  input: {
    handTrackingEnabled: false,
    voiceEnabled: false,
  },
};

const subscribers = new Set();

/**
 * Return a copy of the current application state.
 */
export function getState() {
  return structuredClone(state);
}

/**
 * Update a specific state group.
 */
export function updateState(group, changes) {
  if (!Object.hasOwn(state, group)) {
    throw new Error(`Unknown state group: ${group}`);
  }

  state = {
    ...state,
    [group]: {
      ...state[group],
      ...changes,
    },
  };

  notifySubscribers(group);
}

/**
 * Subscribe to state changes.
 */
export function subscribe(listener) {
  subscribers.add(listener);

  return () => subscribers.delete(listener);
}

/**
 * Notify all subscribers about a state change.
 */
function notifySubscribers(group) {
  for (const listener of subscribers) {
    listener(getState(), group);
  }
}
