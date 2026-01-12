import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private keyE: Phaser.Input.Keyboard.Key;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'spore');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // scene.input.keyboard.createCursorKeys() returns keys that we aren't storing but using implicitly via addKeys if needed, 
    // or we can store them if we want to use them.
    // The previous code had `cursors` but didn't use it.
    
    this.keyE = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    // this.keySpace = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE); // Unused

    this.setCollideWorldBounds(true);
    
    // Subscribe to store changes if needed, or just poll in update
    // Polling is often smoother for frame-by-frame visual updates in Phaser
  }

  update(_time: number, delta: number) {
    const { player, input, setPlayerMode, updateFungalControl, updateHp } = useGameStore.getState();

    // 1. Handle Movement
    let speed = 100;
    if (player.mode === 'host' && player.currentHost) {
      speed = player.currentHost.speed * 50; // Adjust scale
    } else {
      speed = 100; // Spore speed
    }

    // WASD Movement + Virtual Input
    const keys = this.scene.input.keyboard!.addKeys('W,A,S,D') as any;

    this.setVelocity(0);
    
    // Check horizontal
    if (keys.A.isDown || input.left) {
        this.setVelocityX(-speed);
    } else if (keys.D.isDown || input.right) {
        this.setVelocityX(speed);
    }

    // Check vertical
    if (keys.W.isDown || input.up) {
        this.setVelocityY(-speed);
    } else if (keys.S.isDown || input.down) {
        this.setVelocityY(speed);
    }

    // 2. Handle Mode Visuals & Logic
    if (player.mode === 'spore') {
      this.setTexture('spore');
      this.setTint(0xffffff);
    } else if (player.mode === 'host' && player.currentHost) {
      const hostTexture = (player.currentHost.textureKey ?? player.currentHost.type).toLowerCase();
      this.setTexture(hostTexture);
      this.setTint(0x00ff00); // Infected tint
      
      // Decay control
      // Decay approx 100% over 60 seconds? Or faster?
      // Let's say 1% per second for now.
      // Delta is ms.
      const decayRate = 0.005; // per ms -> 5 per second. Too fast? 
      // User said "Decay with time".
      updateFungalControl(-(decayRate * delta / 10)); // 0.5 per second
      
      if (player.fungalControl <= 0) {
        // Die / Burst
        setPlayerMode('spore');
        // Spawn spore at current location
        // We handle this by just resetting texture/mode, but maybe we want an effect
      }
    }

    // 3. Sync HP check
    if (player.hp <= 0) {
        if (player.mode === 'host') {
             setPlayerMode('spore');
             updateHp(1); // Restore spore HP
        } else {
            // Spore died -> Game Over or Respawn at Nest
            // For now, simple respawn logic in GameScene or here?
            // Let's emit an event
            this.scene.events.emit('player-died');
        }
    }
  }
  
  public get infectionKey() {
      return this.keyE;
  }
}
