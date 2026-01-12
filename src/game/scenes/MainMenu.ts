import { Scene } from 'phaser';

export class MainMenu extends Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    const { width, height } = this.scale;

    this.game.events.emit('phaser-ready');

    this.add.text(width / 2, height / 2 - 120, 'CORDYCEPS-O-PARASITADOR', {
      fontSize: width < 500 ? '26px' : '48px',
      color: '#00ff00',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 - 40, 'Objetivo: Esporo → Infectar → Hospedeiro → Morrer → Evoluir', {
      fontSize: width < 500 ? '14px' : '18px',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: Math.min(700, width - 40) }
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 40, 'Controles (PC): WASD mover | E infectar | M evoluir', {
      fontSize: width < 500 ? '13px' : '16px',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: Math.min(700, width - 40) }
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 80, 'Controles (Celular): D-pad mover | Botão E infectar | MENU/EVOLVE', {
      fontSize: width < 500 ? '13px' : '16px',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: Math.min(700, width - 40) }
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 140, 'Toque / Clique para começar', {
      fontSize: width < 500 ? '18px' : '24px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.input.on('pointerdown', () => {
      this.scene.start('Level1');
    });
  }
}
