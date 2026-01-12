import { Scene } from 'phaser';
import { Player } from '../entities/Player';
import { Enemy, ENEMIES } from '../entities/Enemy';
import { Hunter } from '../entities/Hunter';
import { useGameStore } from '../../store/gameStore';
import { playSound } from '../systems/Audio';

export class Level2 extends Scene {
  private player!: Player;
  private enemies!: Phaser.Physics.Arcade.Group;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private hunters!: Phaser.Physics.Arcade.Group;
  private poison!: Phaser.Physics.Arcade.Group;
  private infectionText!: Phaser.GameObjects.Text;
  private infectionTarget: Enemy | null = null;
  private infectionStartMs = 0;
  private readonly infectionDurationMs = 2600;
  private infectionBarBg!: Phaser.GameObjects.Rectangle;
  private infectionBarFill!: Phaser.GameObjects.Rectangle;
  private infectionBarLabel!: Phaser.GameObjects.Text;
  private prevInteractDown = false;
  private prevKeyEDown = false;
  private infectionsDone = 0;
  private readonly infectionsRequired = 1;
  private objectiveText!: Phaser.GameObjects.Text;
  private exitX = 1900;
  private exitY = 1900;
  private exitZone!: Phaser.GameObjects.Zone;
  private exitMarker!: Phaser.GameObjects.Rectangle;
  private exitLabel!: Phaser.GameObjects.Text;
  private exitGuideText!: Phaser.GameObjects.Text;
  private exitGuideArrow!: Phaser.GameObjects.Triangle;
  private startX = 220;
  private startY = 260;
  private failingRun = false;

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
    this.player = new Player(this, this.startX, this.startY);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, Math.round(this.scale.width * 0.18), 0);
    this.cameras.main.setBounds(0, 0, 2000, 2000);

    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      this.cameras.main.startFollow(this.player, true, 0.1, 0.1, Math.round(gameSize.width * 0.18), 0);
    });

    // 4. Spawn Enemies
    this.enemies = this.physics.add.group({
      classType: Enemy,
      runChildUpdate: true
    });
    this.spawnEnemies();

    this.poison = this.physics.add.group();
    this.hunters = this.physics.add.group();
    this.spawnHunters();

    // 5. Collisions
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.enemies, this.walls);
    this.physics.add.collider(this.enemies, this.enemies);

    this.physics.add.collider(this.hunters, this.walls);
    this.physics.add.collider(this.hunters, this.hunters);
    this.physics.add.overlap(this.player, this.hunters, (_p, h) => {
      (h as Hunter).onContactDamage(this.time.now);
    });

    this.physics.add.collider(this.poison, this.walls, (p) => {
      (p as Phaser.Physics.Arcade.Image).destroy();
    });
    this.physics.add.overlap(this.player, this.poison, (_p, proj) => {
      (proj as Phaser.Physics.Arcade.Image).destroy();
      const { player, updateHp } = useGameStore.getState();
      updateHp(player.mode === 'host' ? -12 : -1);
    });

    // 6. Tutorial Message
    useGameStore.getState().showTutorial("Fase 2: Formigueiro. Mesma regra: aproxime → E → espere a barra.");
    
    // Hide tutorial after 5s
    this.time.delayedCall(5000, () => {
        useGameStore.getState().hideTutorial();
    });
    
    // Listen for player death
    this.events.on('player-died', this.handlePlayerDeath, this);
    this.events.on('host-expired', this.handleHostExpired, this);

    this.infectionText = this.add.text(0, 0, 'Aproxime-se: E para Infectar', {
      fontSize: '16px',
      color: '#ffffff',
      backgroundColor: '#000000'
    }).setVisible(false).setDepth(100).setScrollFactor(0);

    this.infectionBarBg = this.add.rectangle(0, 0, 120, 14, 0x000000, 0.7).setVisible(false).setDepth(110).setScrollFactor(0);
    this.infectionBarBg.setStrokeStyle(1, 0xffffff, 0.8);
    this.infectionBarFill = this.add.rectangle(0, 0, 0, 10, 0x00ff00, 0.9).setVisible(false).setDepth(111).setScrollFactor(0);
    this.infectionBarLabel = this.add.text(0, 0, 'Infectando...', {
      fontSize: '12px',
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.4)',
      padding: { x: 6, y: 2 },
    }).setOrigin(0.5).setVisible(false).setDepth(112).setScrollFactor(0);

    this.objectiveText = this.add.text(0, 0, '', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.65)',
      padding: { x: 10, y: 6 },
    }).setScrollFactor(0).setDepth(120);
    this.updateObjectiveText();

    this.exitMarker = this.add.rectangle(this.exitX, this.exitY, 120, 120, 0x00aaff, 0.25).setVisible(false);
    this.exitLabel = this.add.text(this.exitX, this.exitY - 80, 'SAÍDA → Fase 3', {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.6)',
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(60).setVisible(false);
    this.exitZone = this.add.zone(this.exitX, this.exitY, 120, 120).setVisible(false);
    this.physics.add.existing(this.exitZone, true);
    (this.exitZone.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    this.physics.add.overlap(this.player, this.exitZone, () => this.scene.start('Level3'), undefined, this);

    this.exitGuideText = this.add.text(0, 0, '', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.6)',
      padding: { x: 10, y: 6 },
      wordWrap: { width: 320 },
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(130).setVisible(false);

    this.exitGuideArrow = this.add.triangle(0, 0, 34, 14, 0, 0, 0, 28, 0x00aaff, 0.9)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(131)
      .setVisible(false);
  }

  update(time: number, delta: number) {
    this.player.update(time, delta);

    const { input } = useGameStore.getState();
    const keyDown = this.player.infectionKey.isDown;
    const interactPressed = (keyDown && !this.prevKeyEDown) || (input.interact && !this.prevInteractDown);
    this.prevKeyEDown = keyDown;
    this.prevInteractDown = input.interact;

    this.checkInfection(time, interactPressed);

    this.cleanupPoison();

    if (this.infectionsDone >= this.infectionsRequired) {
      const { player: p } = useGameStore.getState();
      if (p.mode === 'host') {
        this.updateExitGuidance();
      } else {
        this.exitGuideText.setVisible(false);
        this.exitGuideArrow.setVisible(false);
      }
    }
  }

  private checkInfection(timeMs: number, interactPressed: boolean) {
    const range = 90;

    const promptX = Math.max(16, Math.floor(this.scale.width * 0.12));
    const promptY = Math.max(130, Math.floor(this.scale.height * 0.55));

    if (this.infectionTarget && (!this.infectionTarget.active || Phaser.Math.Distance.Between(this.player.x, this.player.y, this.infectionTarget.x, this.infectionTarget.y) > range)) {
      this.cancelInfection();
    }

    if (this.infectionTarget) {
      const t = this.infectionTarget;
      const progress = Phaser.Math.Clamp((timeMs - this.infectionStartMs) / this.infectionDurationMs, 0, 1);
      this.updateInfectionUi(promptX + 160, promptY + 22, progress);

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
    const name = enemy.stats.displayName ?? enemy.stats.type;
    const { player: playerState } = useGameStore.getState();
    const actionLabel = playerState.mode === 'spore' ? 'Infectar' : 'Trocar hospedeiro';
    this.infectionText
      .setText(`Alvo: ${name}  |  Toque/Pressione E: ${actionLabel} (2.6s)`) 
      .setPosition(promptX, promptY)
      .setVisible(true);

    if (interactPressed) {
      this.infectionTarget = enemy;
      this.infectionStartMs = timeMs;
      this.infectionText.setVisible(false);
      this.updateInfectionUi(promptX + 160, promptY + 22, 0);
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

    this.player.grantSpeedBoost(4000, 1.3);

    if (this.infectionsDone < this.infectionsRequired) {
      this.infectionsDone += 1;
      this.updateObjectiveText();
      if (this.infectionsDone >= this.infectionsRequired) {
        this.unlockExitToLevel3();
      }
    }
  }

  private handleHostExpired() {
    if (this.failingRun) return;
    this.failingRun = true;
    const { showTutorial, hideTutorial, fullReset } = useGameStore.getState();
    showTutorial('Controle acabou! Você perdeu a partida. Voltando ao começo...');
    this.time.delayedCall(900, () => {
      hideTutorial();
      fullReset();
      this.scene.start('MainMenu');
    });
  }

  private updateObjectiveText() {
    const x = Math.max(14, Math.floor(this.scale.width * 0.10));
    const y = Math.max(60, Math.floor(this.scale.height * 0.18));
    this.objectiveText
      .setPosition(x, y)
      .setText(`Objetivo: infectar ${this.infectionsRequired} inimigo e correr para a SAÍDA\nProgresso: ${this.infectionsDone}/${this.infectionsRequired}`);
  }

  private unlockExitToLevel3() {
    this.exitMarker.setVisible(true);
    this.exitZone.setVisible(true);
    this.exitLabel.setVisible(true);
    (this.exitZone.body as Phaser.Physics.Arcade.StaticBody).enable = true;
    useGameStore.getState().showTutorial('Objetivo completo! Vá para a SAÍDA (Fase 3).');
  }

  private updateExitGuidance() {
    const x = Math.max(14, Math.floor(this.scale.width * 0.10));
    const y = Math.max(90, Math.floor(this.scale.height * 0.35));
    const dist = Math.floor(Phaser.Math.Distance.Between(this.player.x, this.player.y, this.exitX, this.exitY));
    this.exitGuideText
      .setText(`SAÍDA para Fase 3 liberada!\nDistância: ${dist}`)
      .setPosition(x, y)
      .setVisible(true);

    const arrowX = x + 300;
    const arrowY = y;
    const angle = Math.atan2(this.exitY - this.player.y, this.exitX - this.player.x);
    this.exitGuideArrow
      .setPosition(arrowX, arrowY)
      .setRotation(angle)
      .setVisible(true);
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

  private spawnHunters() {
    const spawns = 3;
    for (let i = 0; i < spawns; i++) {
      const x = Phaser.Math.Between(500, 1800);
      const y = Phaser.Math.Between(500, 1800);
      const hunter = new Hunter(this, x, y, this.player, this.poison, {
        speed: 120,
      });
      this.hunters.add(hunter);
    }
  }

  private cleanupPoison() {
    const now = this.time.now;
    this.poison.getChildren().forEach((child) => {
      const p = child as Phaser.Physics.Arcade.Image;
      const spawnMs = (p.getData('spawnMs') as number | undefined) ?? now;
      if (now - spawnMs > 3200) {
        p.destroy();
        return;
      }
      if (p.x < -100 || p.y < -100 || p.x > 2100 || p.y > 2100) {
        p.destroy();
      }
    });
  }

  handlePlayerDeath() {
    const { loseLife, resetPlayerToSpore, resetLives, showTutorial, hideTutorial } = useGameStore.getState();
    loseLife();
    const lives = useGameStore.getState().player.lives;
    if (lives <= 0) {
      showTutorial('GAME OVER! Toque para tentar de novo.');
      this.time.delayedCall(1200, () => {
        hideTutorial();
        resetLives();
        resetPlayerToSpore();
        this.scene.start('MainMenu');
      });
      return;
    }

    showTutorial(`Você morreu! Vidas restantes: ${lives}`);
    this.time.delayedCall(1300, () => hideTutorial());

    resetPlayerToSpore();
    this.player.setPosition(this.startX, this.startY); // Back to start of level
  }
}
