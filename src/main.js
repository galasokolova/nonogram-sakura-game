import { initialize } from './gpu/device.js';
import { AUDIO_CONFIG } from './audio/audioConfig.js';
import { initApp } from './app/app.js';
import { initNature } from './nature/natureEngine.js';
import { initNaturePanel } from './controls/naturePanel.js';
import { initHandTracking } from './input/handTracking/handTracking.js';
import { initVoiceControl } from './input/voiceControl/voiceControl.js';
import { initMusic } from './audio/musicEngine.js';
import { initAudioToggle } from './controls/audioToggle.js';

const fonts = import.meta.glob('../assets/fonts/night-in-tokyo/*.ttf', {
  eager: true,
  query: '?url',
  import: 'default',
});
for (const [file, url] of Object.entries(fonts)) {
  const face = new FontFace('Night in Tokyo', 'url(' + url + ')', {
    weight: file.endsWith('-Bold.ttf') ? '700' : '400',
  });
  document.fonts.add(face);
}
initialize()
  .then(() => {
    initNature();
    initNaturePanel();
    initHandTracking();
    initVoiceControl();
    if (AUDIO_CONFIG.playlist.length) {
      initMusic();
      initAudioToggle();
    }
    initApp();
  })
  .catch((error) => {
    console.error(error);
    document.querySelector('#app').textContent =
      'Unable to start Sakura. Enable WebGL 2 and reload.';
  });
