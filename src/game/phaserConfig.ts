import Phaser from 'phaser';
import { Boot } from './scenes/Boot';
import { Preloader } from './scenes/Preloader';
import { MainMenu } from './scenes/MainMenu';
import { Level1 } from './scenes/Level1';
import { Level2 } from './scenes/Level2';
import { Level3 } from './scenes/Level3';

export const phaserConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#1a1a1a', // Dark background for fungal theme
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 }, // Top-down, no gravity
      debug: false, // Set to true for debugging physics
    },
  },
  scene: [Boot, Preloader, MainMenu, Level1, Level2, Level3],
};
