import Phaser from 'phaser';
import { TILE_SIZE } from '../assets/tilesetBuilder';
import { buildDormMap } from '../maps/dormMap';
import { TileMapData, InteractableSpec } from '../maps/mapTypes';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../audio/soundEffects';
import { eventBus } from '../eventBus';

export class DormScene extends Phaser.Scene {
  private mapData!: TileMapData;
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private keyE!: Phaser.Input.Keyboard.Key;

  private minuteTimer = 0;
  private stepTimer = 0;
  private spawnX = 7;
  private spawnY = 6;
  private unsubForceScene?: () => void;

  constructor() {
    super('DormScene');
  }

  init(data?: { spawnX?: number; spawnY?: number }) {
    this.spawnX = data?.spawnX ?? 7;
    this.spawnY = data?.spawnY ?? 6;
  }

  create() {
    useGameStore.getState().setScene('DormScene');
    this.mapData = buildDormMap();

    const worldW = this.mapData.width * TILE_SIZE;
    const worldH = this.mapData.height * TILE_SIZE;

    this.cameras.main.setBackgroundColor('#241914');

    // 地面
    for (let y = 0; y < this.mapData.height; y++) {
      for (let x = 0; x < this.mapData.width; x++) {
        this.add
          .image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, this.mapData.ground[y][x])
          .setDepth(0);
      }
    }

    // 宿舍标题铭牌
    this.add
      .text(worldW / 2, 24, '雁北园宿舍 · 你的温馨小窝', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fff6d6',
        backgroundColor: '#5c3a21dd',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(5000);

    // 家具
    for (const p of this.mapData.props) {
      const px = p.x * TILE_SIZE + TILE_SIZE / 2;
      const py = p.y * TILE_SIZE + TILE_SIZE / 2;
      const img = this.add.image(px, py, p.texture);
      img.setDepth(py);
    }

    // 出口提示箭头
    this.add
      .text(7 * TILE_SIZE, worldH - 14, '▼ 出门前往沙河校园', {
        fontFamily: '"Microsoft YaHei", sans-serif',
        fontSize: '11px',
        color: '#ffeaa7',
        backgroundColor: '#3d2817cc',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(5000);

    // 主角
    this.player = this.add.sprite(
      this.spawnX * TILE_SIZE + TILE_SIZE / 2,
      this.spawnY * TILE_SIZE + TILE_SIZE / 2,
      'char_player',
      0
    );
    this.player.setDepth(this.player.y);

    this.cameras.main.centerOn(worldW / 2, worldH / 2);
    this.cameras.main.setZoom(1.85);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as Record<
        'W' | 'A' | 'S' | 'D',
        Phaser.Input.Keyboard.Key
      >;
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }

    this.unsubForceScene = eventBus.on('force-scene', (payload: { scene: string; x?: number; y?: number }) => {
      if (payload.scene === 'DormScene' && this.scene.isActive('DormScene')) {
        this.player.setPosition(
          (payload.x ?? 7) * TILE_SIZE + TILE_SIZE / 2,
          (payload.y ?? 6) * TILE_SIZE + TILE_SIZE / 2
        );
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubForceScene?.();
    });
  }

  update(_time: number, delta: number) {
    const store = useGameStore.getState();
    const paused = store.activePanel !== 'none' || store.dialog !== null || store.daySummary !== null;

    if (!paused) {
      this.minuteTimer += delta;
      if (this.minuteTimer >= 550) {
        this.minuteTimer -= 550;
        store.tickMinutes(1);
      }

      this.handleMovement(delta);
      this.checkInteractions();
    } else {
      this.player.anims.stop();
      this.player.setFrame(0);
    }
  }

  private handleMovement(delta: number) {
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = 135 * (delta / 1000);
      const nextX = this.player.x + (vx / len) * speed;
      const nextY = this.player.y + (vy / len) * speed;

      if (!this.isBlocked(nextX, this.player.y)) this.player.x = nextX;
      if (!this.isBlocked(this.player.x, nextY)) this.player.y = nextY;

      this.player.setDepth(this.player.y);
      if (vx < 0) this.player.setFlipX(true);
      else if (vx > 0) this.player.setFlipX(false);

      if (!this.player.anims.isPlaying) {
        this.player.play('player_walk');
      }

      this.stepTimer += delta;
      if (this.stepTimer >= 270) {
        this.stepTimer = 0;
        soundEngine.playStep();
      }
    } else {
      this.player.anims.stop();
      this.player.setFrame(0);
    }
  }

  private isBlocked(worldX: number, worldY: number): boolean {
    const footY = worldY + 10;
    const offsets = [
      { ox: -7, oy: -4 },
      { ox: 7, oy: -4 },
      { ox: -7, oy: 4 },
      { ox: 7, oy: 4 },
    ];
    for (const { ox, oy } of offsets) {
      const tx = Math.floor((worldX + ox) / TILE_SIZE);
      const ty = Math.floor((footY + oy) / TILE_SIZE);
      if (tx < 0 || ty < 0 || tx >= this.mapData.width || ty >= this.mapData.height) {
        return true;
      }
      if (this.mapData.collisions[ty][tx]) {
        return true;
      }
    }
    return false;
  }

  private checkInteractions() {
    const store = useGameStore.getState();
    let nearest: InteractableSpec | null = null;
    let bestDist = 56;

    for (const inter of this.mapData.interactables) {
      const ix = inter.x * TILE_SIZE + TILE_SIZE / 2;
      const iy = inter.y * TILE_SIZE + TILE_SIZE / 2;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, ix, iy);
      if (d < bestDist) {
        bestDist = d;
        nearest = inter;
      }
    }

    if (nearest) {
      store.setInteractPrompt(nearest.prompt);
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        this.triggerInteractable(nearest);
      }
    } else {
      store.setInteractPrompt(null);
    }
  }

  private triggerInteractable(inter: InteractableSpec) {
    const store = useGameStore.getState();
    if (inter.type === 'exit_dorm') {
      soundEngine.playInteract();
      this.scene.start('CampusScene', { spawnX: 64, spawnY: 48 });
    } else if (inter.type === 'sleep_bed') {
      store.openDialog({
        speaker: '雁北园宿舍木床',
        avatarEmoji: '🛏️',
        text: '被窝暖烘烘的。要结束今天的沙河校园日常、保存进度并睡到明天早上吗？',
        choices: [
          {
            label: '上床睡觉（恢复满精力并存档）',
            action: () => store.sleepToNextDay(false),
          },
          {
            label: '再玩一会儿',
            action: () => store.closeDialog(),
          },
        ],
      });
    } else if (inter.type === 'dorm_desk') {
      store.openDialog({
        speaker: '宿舍电脑',
        avatarEmoji: '💻',
        text: '屏幕亮着 VS Code 和北邮人论坛。要刷一套算法题兼职接个小单吗？（消耗 20 精力，学术 +15，收入 +¥18）',
        choices: [
          {
            label: '写代码刷题 (+15学术, +¥18)',
            action: () => {
              store.closeDialog();
              store.doStudy('雁北园宿舍', 20, 15, 18);
            },
          },
          {
            label: '先关上电脑',
            action: () => store.closeDialog(),
          },
        ],
      });
    }
  }
}
