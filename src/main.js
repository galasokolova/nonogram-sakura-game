import { initApp } from './app/app.js';
import { initNature } from './nature/natureEngine.js';
import { initNaturePanel } from './controls/naturePanel.js';
import { initHandTracking } from './input/handTracking/handTracking.js';
import { initVoiceControl } from './input/voiceControl/voiceControl.js';

initNature();
initNaturePanel();
initHandTracking();
initVoiceControl();
initApp();
