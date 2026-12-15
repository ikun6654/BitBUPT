import Phaser from 'phaser';
import { TILE_SIZE } from '../assets/tilesetBuilder';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../audio/soundEffects';

export class LibraryScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private keyE!: Phaser.Input.Keyboard.Key;
  private collisions: boolean[][] = [];
  private mapW = 18;
  private mapH = 13;
  private stepTimer = 0;

  constructor() {
    super('LibraryScene');
  }

  create() {
    useGameStore.getState().setScene('LibraryScene');
    this.cameras.main.setBackgroundColor('#1e242b');

    this.collisions = Array.from({ length: this.mapH }, (_, y) =>
      Array.from({ length: this.mapW }, (_, x) => y <= 1 || x === 0 || x === this.mapW - 1 || y === this.mapH - 1)
    );
    // 出口大门开放
    this.collisions[this.mapH - 1][8] = false;
    this.collisions[this.mapH - 1][9] = false;

    // 1. 地面与墙面（明亮木地板 + 玻璃采光墙）
    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        let key = 'tile_wood_floor';
        if (y <= 1) key = 'tile_dorm_wall';
        else if (y === this.mapH - 1 && (x === 8 || x === 9)) key = 'tile_path';
        else if (x >= 7 && x <= 10 && y >= 5 && y <= 8) key = 'tile_rug';
        this.add.image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, key).setDepth(0);
      }
    }

    // 2. 顶部大落地窗与书架、自习长桌
    this.add
      .text((this.mapW * TILE_SIZE) / 2, 22, '📚 北邮沙河图书馆 · 阳光阅览大厅', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff6d6',
        backgroundColor: '#3d2817dd',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(5000);

    // 顶部靠墙成排像素红木书架（满满藏书氛围！）
    for (const bx of [3, 6, 11, 14]) {
      this.add.image(bx * TILE_SIZE + TILE_SIZE / 2, 2.1 * TILE_SIZE, 'prop_bookshelf').setDepth(70);
      this.collisions[2][bx - 1] = true;
      this.collisions[2][bx] = true;
      this.collisions[2][bx + 1] = true;
    }

    // 用书桌与盆栽布置阅览大厅
    const deskPositions = [
      [3, 5], [13, 5], [3, 9], [13, 9],
    ];
    for (const [dx, dy] of deskPositions) {
      this.add.image(dx * TILE_SIZE + TILE_SIZE / 2, dy * TILE_SIZE + TILE_SIZE / 2, 'prop_desk').setDepth(dy * TILE_SIZE);
      this.collisions[dy][dx] = true;
      this.collisions[dy][dx - 1] = true;
      this.collisions[dy][dx + 1] = true;
    }

    for (const [px, py] of [[1, 2], [16, 2], [1, 10], [16, 10]]) {
      this.add.image(px * TILE_SIZE + TILE_SIZE / 2, py * TILE_SIZE + TILE_SIZE / 2, 'prop_plant').setDepth(py * TILE_SIZE);
      this.collisions[py][px] = true;
    }

    // 图书馆学霸 NPC
    const npcX = 13 * TILE_SIZE + TILE_SIZE / 2;
    const npcY = 5.2 * TILE_SIZE;
    this.add.sprite(npcX, npcY, 'npc_senior', 0).setDepth(npcY);
    this.add
      .text(npcX, npcY - 22, '研一学霸', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '10px',
        color: '#fff9e6',
        backgroundColor: '#3d2817cc',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(5001);

    this.add
      .text(9 * TILE_SIZE, this.mapH * TILE_SIZE - 14, '▼ 走出沙河图书馆', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '11px',
        color: '#ffeaa7',
        backgroundColor: '#3d2817cc',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(5000);

    // 主角
    this.player = this.add.sprite(9 * TILE_SIZE, (this.mapH - 2) * TILE_SIZE, 'char_player', 0);
    this.player.setDepth(this.player.y);

    this.cameras.main.centerOn((this.mapW * TILE_SIZE) / 2, (this.mapH * TILE_SIZE) / 2);
    this.cameras.main.setZoom(1.65);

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

    // 检查交互点
    const exitDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, 9 * TILE_SIZE, (this.mapH - 1) * TILE_SIZE);
    const deskDist = Math.min(
      Phaser.Math.Distance.Between(this.player.x, this.player.y, 3.5 * TILE_SIZE, 5 * TILE_SIZE),
      Phaser.Math.Distance.Between(this.player.x, this.player.y, 3.5 * TILE_SIZE, 9 * TILE_SIZE),
      Phaser.Math.Distance.Between(this.player.x, this.player.y, 13.5 * TILE_SIZE, 9 * TILE_SIZE)
    );
    const npcDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, 13.5 * TILE_SIZE, 5.2 * TILE_SIZE);

    if (exitDist < 54) {
      store.setInteractPrompt('按 [E] 走出沙河图书馆回到校园');
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        soundEngine.playInteract();
        this.scene.start('CampusScene', { spawnX: 114, spawnY: 45 });
      }
    } else if (npcDist < 58) {
      store.setInteractPrompt('按 [E] 与图书馆研一学霸交流');
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        store.openDialog({
          speaker: '沙河图书馆研一学霸',
          avatarEmoji: '📖',
          text: '沙河图书馆的天井阳光太舒服啦！在旁边的自习长桌按 [E] 可以高效刷题涨学术值、赚奖学金补助哦！',
        });
      }
    } else if (deskDist < 62) {
      store.setInteractPrompt('按 [E] 在落地窗自习桌沉浸学习 (+30学术, +¥22)');
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        store.doStudy('沙河图书馆阅览室', 20, 30, 22);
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
