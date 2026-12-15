import Phaser from 'phaser';
import { TILE_SIZE } from '../assets/tilesetBuilder';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../audio/soundEffects';

export class CanteenScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private keyE!: Phaser.Input.Keyboard.Key;
  private collisions: boolean[][] = [];
  private mapW = 16;
  private mapH = 12;
  private returnX = 84;
  private returnY = 107;
  private stepTimer = 0;

  constructor() {
    super('CanteenScene');
  }

  init(data?: { returnX?: number; returnY?: number }) {
    this.returnX = data?.returnX ?? 84;
    this.returnY = data?.returnY ?? 107;
  }

  create() {
    useGameStore.getState().setScene('CanteenScene');
    this.cameras.main.setBackgroundColor('#241a15');

    this.collisions = Array.from({ length: this.mapH }, (_, y) =>
      Array.from({ length: this.mapW }, (_, x) => y <= 2 || x === 0 || x === this.mapW - 1 || y === this.mapH - 1)
    );
    this.collisions[this.mapH - 1][7] = false;
    this.collisions[this.mapH - 1][8] = false;

    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        let key = 'tile_wood_floor';
        if (y <= 1) key = 'tile_dorm_wall';
        else if (y === 2) key = 'tile_path';
        else if (y === this.mapH - 1 && (x === 7 || x === 8)) key = 'tile_path';
        this.add.image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, key).setDepth(0);
      }
    }

    this.add
      .text((this.mapW * TILE_SIZE) / 2, 22, '🍱 沙河学生餐厅 · 干锅 / 库迪咖啡 / 猫条补给站', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fff6d6',
        backgroundColor: '#5c3a21dd',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(5000);

    // 暖灯玻璃打饭窗口与菜品展示柜
    this.add.image(4.5 * TILE_SIZE, 2.3 * TILE_SIZE, 'prop_food_counter').setDepth(75);
    this.add.image(11.5 * TILE_SIZE, 2.3 * TILE_SIZE, 'prop_food_counter').setDepth(75);

    // 餐桌（长椅+桌）
    for (const [bx, by] of [[3, 6], [12, 6], [3, 9], [12, 9]]) {
      this.add.image(bx * TILE_SIZE + TILE_SIZE / 2, by * TILE_SIZE + TILE_SIZE / 2, 'prop_bench').setDepth(by * TILE_SIZE);
      this.collisions[by][bx] = true;
    }

    // 打饭窗口师傅 NPC
    const chefX = 8 * TILE_SIZE;
    const chefY = 2.6 * TILE_SIZE;
    this.add.sprite(chefX, chefY, 'npc_chef', 0).setDepth(chefY);
    this.add
      .text(chefX, chefY - 22, '食堂窗口师傅', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '10px',
        color: '#fff9e6',
        backgroundColor: '#5c3a21cc',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(5001);

    this.add
      .text(8 * TILE_SIZE, this.mapH * TILE_SIZE - 14, '▼ 走出食堂回到沙河校园', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '11px',
        color: '#ffeaa7',
        backgroundColor: '#3d2817cc',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(5000);

    this.player = this.add.sprite(8 * TILE_SIZE, (this.mapH - 2) * TILE_SIZE, 'char_player', 0);
    this.player.setDepth(this.player.y);

    this.cameras.main.centerOn((this.mapW * TILE_SIZE) / 2, (this.mapH * TILE_SIZE) / 2);
    this.cameras.main.setZoom(1.7);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }
  }

  update(_time: number, delta: number) {
    const store = useGameStore.getState();
    const paused = store.activePanel !== 'none' || store.dialog !== null || store.daySummary !== null;
    if (paused) {
      this.player.anims.stop();
      this.player.setFrame(0);
      return;
    }

    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = 140 * (delta / 1000);
      const nx = this.player.x + (vx / len) * speed;
      const ny = this.player.y + (vy / len) * speed;
      if (!this.isBlocked(nx, this.player.y)) this.player.x = nx;
      if (!this.isBlocked(this.player.x, ny)) this.player.y = ny;
      this.player.setDepth(this.player.y);
      if (vx < 0) this.player.setFlipX(true);
      else if (vx > 0) this.player.setFlipX(false);
      if (!this.player.anims.isPlaying) this.player.play('player_walk');
      this.stepTimer += delta;
      if (this.stepTimer >= 270) {
        this.stepTimer = 0;
        soundEngine.playStep();
      }
    } else {
      this.player.anims.stop();
      this.player.setFrame(0);
    }

    const exitDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, 8 * TILE_SIZE, (this.mapH - 1) * TILE_SIZE);
    const counterDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, 8 * TILE_SIZE, 3.2 * TILE_SIZE);

    if (exitDist < 54) {
      store.setInteractPrompt('按 [E] 走出食堂回到沙河校园');
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        soundEngine.playInteract();
        this.scene.start('CampusScene', { spawnX: this.returnX, spawnY: this.returnY });
      }
    } else if (counterDist < 68) {
      store.setInteractPrompt('按 [E] 在食堂窗口点餐 / 买咖啡与猫条');
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        store.setActivePanel('shop');
      }
    } else {
      store.setInteractPrompt(null);
    }
  }

  private isBlocked(wx: number, wy: number): boolean {
    const tx = Math.floor(wx / TILE_SIZE);
    const ty = Math.floor((wy + 8) / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= this.mapW || ty >= this.mapH) return true;
    return this.collisions[ty][tx];
  }
}
