import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';

type HunterConfig = {
  speed: number;
  chaseRange: number;
  shootRange: number;
  shootCooldownMs: number;
  projectileSpeed: number;
  contactDamageHost: number;
  contactDamageSpore: number;
  poisonDamageHost: number;
  poisonDamageSpore: number;
};

const DEFAULT_CONFIG: HunterConfig = {
  speed: 120,
  chaseRange: 520,
  shootRange: 0,
  shootCooldownMs: 999999,
  projectileSpeed: 0,
  contactDamageHost: 18,
  contactDamageSpore: 1,
  poisonDamageHost: 12,
  poisonDamageSpore: 1,
};

export class Hunter extends Phaser.Physics.Arcade.Sprite {
  private player: Phaser.Physics.Arcade.Sprite;
  private poisonGroup: Phaser.Physics.Arcade.Group;
  private lastShotMs = 0;
  private config: HunterConfig;
  private damageLockUntil = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    player: Phaser.Physics.Arcade.Sprite,
    poisonGroup: Phaser.Physics.Arcade.Group,
    config: Partial<HunterConfig> = {}
  ) {
    super(scene, x, y, 'hunter');
    this.player = player;
    this.poisonGroup = poisonGroup;
    this.config = { ...DEFAULT_CONFIG, ...config };

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setDepth(8);
  }

  preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    const dist = Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y);
    const inChase = dist <= this.config.chaseRange;
    const inShoot = this.config.shootRange > 0 && dist <= this.config.shootRange;

    if (inChase) {
      this.scene.physics.moveToObject(this, this.player, this.config.speed);
    } else {
      this.setVelocity(0);
    }

    if (inShoot && time - this.lastShotMs >= this.config.shootCooldownMs) {
      this.lastShotMs = time;
      this.shootPoison();
    }

    if (this.body) {
      const v = this.body.velocity;
      if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) {
        this.rotation = Math.atan2(v.y, v.x);
      }
    }
  }

  onContactDamage(timeMs: number) {
    if (timeMs < this.damageLockUntil) return;
    this.damageLockUntil = timeMs + 550;

    const { player, updateHp } = useGameStore.getState();
    if (player.mode === 'host') {
      updateHp(-this.config.contactDamageHost);
    } else {
      updateHp(-this.config.contactDamageSpore);
    }
  }

  onPoisonDamage() {
    const { player, updateHp } = useGameStore.getState();
    if (player.mode === 'host') {
      updateHp(-this.config.poisonDamageHost);
    } else {
      updateHp(-this.config.poisonDamageSpore);
    }
  }

  private shootPoison() {
    if (this.config.shootRange <= 0) return;
    const angle = Phaser.Math.Angle.Between(this.x, this.y, this.player.x, this.player.y);
    const vx = Math.cos(angle) * this.config.projectileSpeed;
    const vy = Math.sin(angle) * this.config.projectileSpeed;
    const p = this.scene.physics.add.image(this.x, this.y, 'poison');
    p.setDepth(6);
    p.setVelocity(vx, vy);
    p.setCircle(6);
    p.setData('spawnMs', this.scene.time.now);
    this.poisonGroup.add(p);
  }
}
