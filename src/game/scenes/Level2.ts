import { Scene } from 'phaser';
import { Player } from '../entities/Player';
import { Enemy, ENEMIES } from '../entities/Enemy';
import { useGameStore } from '../../store/gameStore';
import { playSound } from '../systems/Audio';

export class Level2 extends Scene {
  private player!: Player;
  private enemies!: Phaser.Physics.Arcade.Group;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private infectionText!: Phaser.GameObjects.Text;
  private infectionTarget: Enemy | null = null;
  private infectionStartMs = 0;
  private readonly infectionDurationMs = 2600;
  private infectionBarBg!: Phaser.GameObjects.Rectangle;
  private infectionBarFill!: Phaser.GameObjects.Rectangle;
  private infectionBarLabel!: Phaser.GameObjects.Text;
  private prevInteractDown = false;
  private prevKeyEDown = false;

  constructor() {
    super('Level2');
  }

  create() {
    // 1. Setup World
    this.physics.world.setBounds(0, 0, 2000, 2000);
    this.add.grid(1000, 1000, 2000, 2000, 32, 32, 0x442222).setAltFillStyle(0x331111);

    // 2. Walls (Maze-like structure)
    this.walls = this.physics.add.staticGroup();
    this.createMaze();

    // 3. Spawn Player
    this.player = new Player(this, 100, 100);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, 2000, 2000);

    // 4. Spawn Enemies
    this.enemies = this.physics.add.group({
      classType: Enemy,
      runChildUpdate: true
    });
    this.spawnEnemies();

    // 5. Collisions
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.enemies, this.walls);
    this.physics.add.collider(this.enemies, this.enemies);

    // 6. Tutorial Message
    useGameStore.getState().showTutorial("Fase 2: Formigueiro. Mesma regra: aproxime → E → espere a barra.");
    
    // Hide tutorial after 5s
    this.time.delayedCall(5000, () => {
        useGameStore.getState().hideTutorial();
    });
    
    // Listen for player death
    this.events.on('player-died', this.handlePlayerDeath, this);

    this.infectionText = this.add.text(0, 0, 'Aproxime-se: E para Infectar', {
      fontSize: '16px',
      color: '#ffffff',
      backgroundColor: '#000000'
    }).setVisible(false).setDepth(100);

    this.infectionBarBg = this.add.rectangle(0, 0, 120, 14, 0x000000, 0.7).setVisible(false).setDepth(110);
    this.infectionBarBg.setStrokeStyle(1, 0xffffff, 0.8);
    this.infectionBarFill = this.add.rectangle(0, 0, 0, 10, 0x00ff00, 0.9).setVisible(false).setDepth(111);
    this.infectionBarLabel = this.add.text(0, 0, 'Infectando...', {
      fontSize: '12px',
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.4)',
      padding: { x: 6, y: 2 },
    }).setOrigin(0.5).setVisible(false).setDepth(112);
  }

  update(time: number, delta: number) {
    this.player.update(time, delta);

    const { player: playerState, input } = useGameStore.getState();
    const keyDown = this.player.infectionKey.isDown;
    const interactPressed = (keyDown && !this.prevKeyEDown) || (input.interact && !this.prevInteractDown);
    this.prevKeyEDown = keyDown;
    this.prevInteractDown = input.interact;

    if (playerState.mode === 'spore') {
      this.checkInfection(time, interactPressed);
    } else {
      this.infectionText.setVisible(false);
      this.cancelInfection();
    }
  }

  private checkInfection(timeMs: number, interactPressed: boolean) {
    const range = 90;

    if (this.infectionTarget && (!this.infectionTarget.active || Phaser.Math.Distance.Between(this.player.x, this.player.y, this.infectionTarget.x, this.infectionTarget.y) > range)) {
      this.cancelInfection();
    }

    if (this.infectionTarget) {
      const t = this.infectionTarget;
      const progress = Phaser.Math.Clamp((timeMs - this.infectionStartMs) / this.infectionDurationMs, 0, 1);
      this.updateInfectionUi(t.x, t.y - 60, progress);

      if (progress >= 1) {
        this.infectEnemy(t);
        this.cancelInfection();
      }
      return;
    }

    let nearestEnemy: Enemy | null = null;
    let nearestDist = Number.POSITIVE_INFINITY;

    this.enemies.getChildren().forEach((child) => {
      const enemy = child as Enemy;
      if (!enemy.active) return;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      if (dist <= range && dist < nearestDist) {
        nearestEnemy = enemy;
        nearestDist = dist;
      }
    });

    if (!nearestEnemy) {
      this.infectionText.setVisible(false);
      this.setInfectionUiVisible(false);
      return;
    }

    const enemy = nearestEnemy as Enemy;
    this.infectionText
      .setText('Toque/Pressione E: Infectar (2.6s)')
      .setPosition(enemy.x - 80, enemy.y - 60)
      .setVisible(true);

    if (interactPressed) {
      this.infectionTarget = enemy;
      this.infectionStartMs = timeMs;
      this.infectionText.setVisible(false);
      this.updateInfectionUi(enemy.x, enemy.y - 60, 0);
    }
  }

  private updateInfectionUi(x: number, y: number, progress: number) {
    const fullWidth = 120;
    const fillWidth = Math.max(0, Math.floor(fullWidth * progress));
    this.infectionBarBg.setPosition(x, y).setVisible(true);
    this.infectionBarFill.setPosition(x - fullWidth / 2 + fillWidth / 2, y).setSize(fillWidth, 10).setVisible(true);
    this.infectionBarLabel.setPosition(x, y - 18).setVisible(true);
  }

  private setInfectionUiVisible(visible: boolean) {
    this.infectionBarBg.setVisible(visible);
    this.infectionBarFill.setVisible(visible);
    this.infectionBarLabel.setVisible(visible);
  }

  private cancelInfection() {
    this.infectionTarget = null;
    this.setInfectionUiVisible(false);
  }

  private infectEnemy(enemy: Enemy) {
    const { setPlayerMode, addDna } = useGameStore.getState();
    setPlayerMode('host', enemy.stats);
    addDna(1);
    playSound('infect');
    enemy.destroy();
    this.cameras.main.shake(120, 0.01);
  }

  createMaze() {
    // Simple borders
    for (let x = 0; x < 2000; x += 32) {
      this.walls.create(x, 0, 'wall').setOrigin(0).refreshBody();
      this.walls.create(x, 1968, 'wall').setOrigin(0).refreshBody();
    }
    for (let y = 0; y < 2000; y += 32) {
      this.walls.create(0, y, 'wall').setOrigin(0).refreshBody();
      this.walls.create(1968, y, 'wall').setOrigin(0).refreshBody();
    }
    
    // Some obstacles
    for (let i = 0; i < 20; i++) {
        const x = Phaser.Math.Between(200, 1800);
        const y = Phaser.Math.Between(200, 1800);
        this.walls.create(x, y, 'wall').setScale(2).refreshBody();
    }
  }

  spawnEnemies() {
    // More enemies here
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(300, 1800);
      const y = Phaser.Math.Between(300, 1800);
      const enemy = new Enemy(this, x, y, ENEMIES.ANT);
      this.enemies.add(enemy);
    }
    
    // Spiders
    for (let i = 0; i < 5; i++) {
        const x = Phaser.Math.Between(500, 1800);
        const y = Phaser.Math.Between(500, 1800);
        const enemy = new Enemy(this, x, y, ENEMIES.SPIDER);
        this.enemies.add(enemy);
    }
  }

  handlePlayerDeath() {
    const { resetPlayerToSpore } = useGameStore.getState();
    resetPlayerToSpore();
    this.player.setPosition(100, 100); // Back to start of level
  }
}
