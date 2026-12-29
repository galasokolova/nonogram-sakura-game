import { initApp } from './app/app.js';
import { initNature } from './nature/natureEngine.js';
import { initNaturePanel } from './controls/naturePanel.js';
import { initHandTracking } from './input/handTracking/handTracking.js';

initNature();
initNaturePanel();
initHandTracking();
initApp();
