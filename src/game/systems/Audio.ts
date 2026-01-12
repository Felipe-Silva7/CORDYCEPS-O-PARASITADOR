import { Howl } from 'howler';

// Placeholder for audio assets
// In a real scenario, you would import mp3/wav files here or URLs
const SOUNDS = {
  infect: null, // new Howl({ src: ['/sounds/infect.mp3'] }),
  die: null,
  bgm: null
};

export const playSound = (key: keyof typeof SOUNDS) => {
  const sound = SOUNDS[key];
  if (sound) {
    (sound as Howl).play();
  } else {
    console.log(`[Audio] Playing sound: ${key}`);
  }
};
