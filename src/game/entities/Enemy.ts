import Phaser from 'phaser';
import type { HostStats } from '../../store/gameStore';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  public stats: HostStats;
  private label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, x: number, y: number, stats: HostStats) {
    super(scene, x, y, (stats.textureKey ?? stats.type).toLowerCase());
    this.stats = stats;
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setCollideWorldBounds(true);

    const labelText = this.stats.displayName ?? this.stats.type;
    this.label = scene.add
      .text(this.x, this.y - 30, labelText, {
        fontSize: '12px',
        color: '#ffffff',
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(50);
    
    // Simple wander AI
    scene.time.addEvent({
      delay: 2000,
      callback: this.wander,
      callbackScope: this,
      loop: true
    });
  }

  wander() {
    if (!this.active) return;
    
    const speed = this.stats.speed * 20;
    const dirX = Phaser.Math.Between(-1, 1);
    const dirY = Phaser.Math.Between(-1, 1);
    
    this.setVelocity(dirX * speed, dirY * speed);
  }

  preUpdate(time: number, delta: number) {
      super.preUpdate(time, delta);

      if (this.label && this.active) {
        this.label.setPosition(this.x, this.y - this.height * 0.6 - 10);
      }
  }

  destroy(fromScene?: boolean): void {
    if (this.label) {
      this.label.destroy();
    }
    super.destroy(fromScene);
  }
}

export const ENEMIES: Record<string, HostStats> = {
    ANT: { type: 'ant', displayName: 'Formiga', textureKey: 'ant', maxHp: 100, speed: 2, attack: 15, abilities: ['bite'] },
    SPIDER: { type: 'spider', displayName: 'Aranha', textureKey: 'spider', maxHp: 60, speed: 4, attack: 20, abilities: ['web'] },
};
