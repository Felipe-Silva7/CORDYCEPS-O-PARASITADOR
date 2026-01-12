import { Scene } from 'phaser';
import { Player } from '../entities/Player';
import { Enemy, ENEMIES } from '../entities/Enemy';
import { Hunter } from '../entities/Hunter';
import { useGameStore } from '../../store/gameStore';
import { playSound } from '../systems/Audio';

export class Level1 extends Scene {
  private player!: Player;
  private enemies!: Phaser.Physics.Arcade.Group;
  private hunters!: Phaser.Physics.Arcade.Group;
  private poison!: Phaser.Physics.Arcade.Group;
  private nests!: Phaser.Physics.Arcade.StaticGroup;
  private exitZone!: Phaser.GameObjects.Zone;
  private exitX = 1500;
  private exitY = 1100;
  private infectionText!: Phaser.GameObjects.Text;
  private infectionTarget: Enemy | null = null;
  private infectionStartMs = 0;
  private readonly infectionDurationMs = 2200;
  private infectionBarBg!: Phaser.GameObjects.Rectangle;
  private infectionBarFill!: Phaser.GameObjects.Rectangle;
  private infectionBarLabel!: Phaser.GameObjects.Text;
  private prevInteractDown = false;
  private prevKeyEDown = false;
  private hasInfectedOnce = false;
  private exitGuideText!: Phaser.GameObjects.Text;
  private exitGuideArrow!: Phaser.GameObjects.Triangle;
  private startX = 220;
  private startY = 260;
  private failingRun = false;

  constructor() {
    super('Level1');
  }

  create() {
    const { showTutorial, hideTutorial } = useGameStore.getState();

    // 1. Setup World
    this.physics.world.setBounds(0, 0, 1600, 1200);
    this.add.grid(800, 600, 1600, 1200, 32, 32, 0x222222).setAltFillStyle(0x1a1a1a);

    // 2. Spawn Nests
    this.nests = this.physics.add.staticGroup();
    this.createNest(this.startX, this.startY); // Start Nest
    this.createNest(800, 600); // Mid Nest

    // 3. Spawn Player
    this.player = new Player(this, this.startX, this.startY);
    
    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, Math.round(this.scale.width * 0.18), 0);
    this.cameras.main.setBounds(0, 0, 1600, 1200);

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

    // 5. Exit Zone (To Level 2)
    // Placed at bottom right
    this.add.rectangle(this.exitX, this.exitY, 100, 100, 0x0000ff, 0.3); // Visual marker
    this.add.text(this.exitX, this.exitY - 70, 'SAÍDA → Fase 2', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.6)',
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setDepth(60);
    this.exitZone = this.add.zone(this.exitX, this.exitY, 100, 100);
    this.physics.add.existing(this.exitZone, true);
    (this.exitZone.body as Phaser.Physics.Arcade.StaticBody).enable = false;

    // 6. Collisions
    this.physics.add.collider(this.player, this.nests, this.onNestTouch, undefined, this);
    this.physics.add.collider(this.enemies, this.nests); 
    this.physics.add.collider(this.enemies, this.enemies);

    this.physics.add.collider(this.hunters, this.nests);
    this.physics.add.collider(this.hunters, this.hunters);
    this.physics.add.overlap(this.player, this.hunters, (_p, h) => {
      (h as Hunter).onContactDamage(this.time.now);
    });

    this.physics.add.collider(this.poison, this.nests, (p) => {
      (p as Phaser.Physics.Arcade.Image).destroy();
    });
    this.physics.add.overlap(this.player, this.poison, (_p, proj) => {
      (proj as Phaser.Physics.Arcade.Image).destroy();
      const { player, updateHp } = useGameStore.getState();
      updateHp(player.mode === 'host' ? -12 : -1);
    });
    
    this.physics.add.overlap(this.player, this.exitZone, this.onExitReach, undefined, this);

    // 7. UI / Feedback
    this.infectionText = this.add.text(0, 0, 'Aproxime-se de um inimigo para infectar', {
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
    
    // Listen for player death
    this.events.on('player-died', this.handlePlayerDeath, this);
    this.events.on('host-expired', this.handleHostExpired, this);
    
    // 8. Tutorial
    showTutorial("Você é um ESporo. Objetivo: achar um hospedeiro e infectar para ganhar DNA.");
    this.time.delayedCall(6500, () => {
      showTutorial("Chegue perto de Formiga/Aranha → aperte E → espere a barra encher.");
      this.time.delayedCall(6500, () => {
        showTutorial("Dica: os nomes dos inimigos aparecem em cima deles. Vá até a SAÍDA para a Fase 2.");
        this.time.delayedCall(6500, () => hideTutorial());
      });
    });
  }

  update(time: number, delta: number) {
    this.player.update(time, delta);

    // Check for infection targets
    const { input } = useGameStore.getState();

    const keyDown = this.player.infectionKey.isDown;
    const interactPressed = (keyDown && !this.prevKeyEDown) || (input.interact && !this.prevInteractDown);
    this.prevKeyEDown = keyDown;
    this.prevInteractDown = input.interact;
    
    this.checkInfection(time, interactPressed);

    this.cleanupPoison();

    if (this.hasInfectedOnce) {
      const { player: p } = useGameStore.getState();
      if (p.mode === 'host') {
        this.updateExitGuidance();
      } else {
        this.exitGuideText.setVisible(false);
        this.exitGuideArrow.setVisible(false);
      }
    }
  }

  spawnEnemies() {
    // Spawn some ants
    for (let i = 0; i < 5; i++) {
      const x = Phaser.Math.Between(300, 1500);
      const y = Phaser.Math.Between(300, 1100);
      const enemy = new Enemy(this, x, y, ENEMIES.ANT);
      this.enemies.add(enemy);
    }

    // Spawn some spiders
    for (let i = 0; i < 3; i++) {
      const x = Phaser.Math.Between(500, 1500);
      const y = Phaser.Math.Between(300, 1100);
      const enemy = new Enemy(this, x, y, ENEMIES.SPIDER);
      this.enemies.add(enemy);
    }
  }

  private spawnHunters() {
    const spawns = 2;
    for (let i = 0; i < spawns; i++) {
      const x = Phaser.Math.Between(420, 1500);
      const y = Phaser.Math.Between(260, 1100);
      const hunter = new Hunter(this, x, y, this.player, this.poison, {
        speed: 110,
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
      if (p.x < -100 || p.y < -100 || p.x > 1700 || p.y > 1300) {
        p.destroy();
      }
    });
  }

  createNest(x: number, y: number) {
    const nest = this.nests.create(x, y, 'nest');
    nest.refreshBody();
  }

  onNestTouch(_player: any, _nest: any) {
    // Save checkpoint logic
    // useGameStore.getState().addNest('Level1', nest.x, nest.y);
    // Visual feedback?
  }
  
  onExitReach(_player: any, _zone: any) {
      // Go to Level 2
      this.scene.start('Level2');
  }

  checkInfection(timeMs: number, interactPressed: boolean) {
    const range = 90;

    if (this.infectionTarget && (!this.infectionTarget.active || Phaser.Math.Distance.Between(this.player.x, this.player.y, this.infectionTarget.x, this.infectionTarget.y) > range)) {
      this.cancelInfection();
    }

    const promptX = Math.max(16, Math.floor(this.scale.width * 0.12));
    const promptY = Math.max(130, Math.floor(this.scale.height * 0.55));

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
    const { player: playerStateNow } = useGameStore.getState();
    const actionLabel = playerStateNow.mode === 'spore' ? 'Infectar' : 'Trocar hospedeiro';
    this.infectionText
      .setText(`Alvo: ${name}  |  Toque/Pressione E: ${actionLabel} (2s)`) 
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

  infectEnemy(enemy: Enemy) {
    // 1. Update Store
    const { setPlayerMode, addDna } = useGameStore.getState();
    setPlayerMode('host', enemy.stats);
    addDna(1);
    
    playSound('infect');

    // 2. Destroy Enemy
    enemy.destroy();

    // 3. Visuals
    this.cameras.main.shake(100, 0.01);

    this.player.grantSpeedBoost(4000, 1.3);

    if (!this.hasInfectedOnce) {
      this.hasInfectedOnce = true;
      (this.exitZone.body as Phaser.Physics.Arcade.StaticBody).enable = true;
      const { showTutorial } = useGameStore.getState();
      showTutorial('Boa! Agora siga a seta até a SAÍDA para ir à Fase 2.');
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

  private updateExitGuidance() {
    const x = Math.max(14, Math.floor(this.scale.width * 0.10));
    const y = Math.max(90, Math.floor(this.scale.height * 0.35));
    const dist = Math.floor(Phaser.Math.Distance.Between(this.player.x, this.player.y, this.exitX, this.exitY));
    this.exitGuideText
      .setText(`Siga para a SAÍDA (Fase 2)\nDistância: ${dist}`)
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
      this.player.setPosition(this.startX, this.startY);
      this.player.setVelocity(0, 0);
  }
}
