import { Scene } from 'phaser';
import { useGameStore } from '../../store/gameStore';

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

    this.add.text(width / 2, height / 2 + 5, 'Como infectar: aproxime do inimigo → aperte E → espere a barra encher', {
      fontSize: width < 500 ? '13px' : '16px',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: Math.min(700, width - 40) }
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 55, 'Controles (PC): WASD mover | E infectar | M evoluir', {
      fontSize: width < 500 ? '13px' : '16px',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: Math.min(700, width - 40) }
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 95, 'Controles (Celular): D-pad mover | Botão E infectar | MENU/EVOLVE', {
      fontSize: width < 500 ? '13px' : '16px',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: Math.min(700, width - 40) }
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 155, 'Toque / Clique para começar', {
      fontSize: width < 500 ? '18px' : '24px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.input.on('pointerdown', () => {
      const { resetPlayerToSpore, resetLives, hideTutorial, setInput } = useGameStore.getState();
      hideTutorial();
      setInput({ up: false, down: false, left: false, right: false, interact: false, attack: false });
      resetLives();
      resetPlayerToSpore();
      this.scene.start('Level1');
    });
  }
}
