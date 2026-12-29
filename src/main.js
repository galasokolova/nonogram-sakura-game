import { initApp } from './app/app.js';
import { initNature } from './nature/natureEngine.js';
import { initNaturePanel } from './controls/naturePanel.js';
import { initHandTracking } from './input/handTracking/handTracking.js';
import { initVoiceControl } from './input/voiceControl/voiceControl.js';
import { initMusic } from './audio/musicEngine.js';
import { initAudioToggle } from './controls/audioToggle.js';

initNature();
initNaturePanel();
initHandTracking();
initVoiceControl();
initMusic();
initAudioToggle();
initApp();
