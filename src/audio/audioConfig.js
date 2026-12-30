const files = import.meta.glob('../../assets/music/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
});
const petalsOnWater = files['../../assets/music/petals_on_still_water.mp3'];

export const AUDIO_CONFIG = {
  playlist: petalsOnWater
    ? [
        {
          title: 'Petals on Still Water',
          src: petalsOnWater,
        },
      ]
    : [],

  debug: {
    enabled: false,
  },
};
