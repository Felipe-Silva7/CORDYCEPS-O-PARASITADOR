import { Scene } from 'phaser';

export class Preloader extends Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    // Generate textures programmatically
    this.createSporeTexture();
    this.createEnemyTextures();
    this.createProjectileTextures();
    this.createEnvironmentTextures();
  }

  create() {
    this.game.events.emit('phaser-ready');
    this.scene.start('MainMenu');
  }

  createSporeTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x00ff00); // Green
    graphics.fillCircle(8, 8, 8);
    graphics.generateTexture('spore', 16, 16);
  }

  createEnemyTextures() {
    // Ant
    let graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xff0000); // Red
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture('ant', 32, 32);

    // Spider
    graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x800080); // Purple
    graphics.fillRect(0, 0, 40, 40);
    graphics.generateTexture('spider', 40, 40);

    // Host (generic/possessed)
    graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x00ff00); // Green tint overlay? No, we'll use tint in game
    graphics.fillRect(0, 0, 32, 32);
    // We will just use the enemy textures and tint them when possessed

    graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x1e90ff);
    graphics.fillRect(0, 0, 36, 36);
    graphics.lineStyle(3, 0xffffff, 0.8);
    graphics.strokeRect(2, 2, 32, 32);
    graphics.generateTexture('hunter', 36, 36);
  }

  createProjectileTextures() {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x66ff66);
    graphics.fillCircle(6, 6, 6);
    graphics.generateTexture('poison', 12, 12);
  }

  createEnvironmentTextures() {
    // Nest
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x8B4513); // SaddleBrown
    graphics.fillCircle(32, 32, 32);
    graphics.generateTexture('nest', 64, 64);

    // Wall
    graphics.clear();
    graphics.fillStyle(0x555555);
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture('wall', 32, 32);
  }
}
