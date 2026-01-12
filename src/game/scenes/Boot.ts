import { Scene } from 'phaser';

export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // Load minimal assets needed for loading screen if any
  }

  create() {
    this.scene.start('Preloader');
  }
}
