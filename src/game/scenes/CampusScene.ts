import Phaser from 'phaser';
import { TILE_SIZE } from '../assets/tilesetBuilder';
import { buildShaheFullMap, ShaheFullMapData, MapInteractable } from '../maps/shaheFullMap';
import { SHAHE_CATS, LANDMARKS } from '../../data/gameData';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../audio/soundEffects';
import { eventBus } from '../eventBus';

interface CatEntity {
  id: string;
  name: string;
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  roamRadius: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
}

interface WaterfowlEntity {
  kind: 'black_swan' | 'white_swan' | 'duck';
  name: string;
  sprite: Phaser.GameObjects.Sprite;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
}

interface CampusStudentEntity {
  sprite: Phaser.GameObjects.Sprite;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  speed: number;
  forward: boolean;
}

export class CampusScene extends Phaser.Scene {
  private mapData!: ShaheFullMapData;
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyF!: Phaser.Input.Keyboard.Key;
  private keyB!: Phaser.Input.Keyboard.Key;

  private cats: CatEntity[] = [];
  private waterfowl: WaterfowlEntity[] = [];
  private students: CampusStudentEntity[] = [];
  private lampGlows: Phaser.GameObjects.Arc[] = [];
  private lightingOverlay!: Phaser.GameObjects.Rectangle;
  private weatherEmitters: Record<string, Phaser.GameObjects.Particles.ParticleEmitter> = {};
  private activeWeather = 'autumn';

  private minuteTimer = 0;
  private stepTimer = 0;
  private spawnX = 64;
  private spawnY = 48;
  private unsubForceScene?: () => void;
  private unsubTeleport?: () => void;

  constructor() {
    super('CampusScene');
  }

  init(data?: { spawnX?: number; spawnY?: number }) {
    this.spawnX = data?.spawnX ?? 64;
    this.spawnY = data?.spawnY ?? 48;
  }

  create() {
    useGameStore.getState().setScene('CampusScene');
    this.mapData = buildShaheFullMap();
    this.cats = [];
    this.waterfowl = [];
    this.students = [];
    this.lampGlows = [];

    const worldW = this.mapData.width * TILE_SIZE;
    const worldH = this.mapData.height * TILE_SIZE;

    // 1. 使用 Phaser 原生 Tilemap 渲染 160x124 地面层与建筑层（单 DrawCall 60FPS！）
    const groundMap = this.make.tilemap({
      data: this.mapData.groundLayer,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });
    const tileset = groundMap.addTilesetImage('shahe_tileset', 'shahe_tileset', TILE_SIZE, TILE_SIZE, 0, 0);
    if (tileset) {
      const gLayer = groundMap.createLayer(0, tileset, 0, 0);
      gLayer?.setDepth(0);
    }

    const buildingMap = this.make.tilemap({
      data: this.mapData.buildingLayer,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });
    const bTileset = buildingMap.addTilesetImage('shahe_tileset', 'shahe_tileset', TILE_SIZE, TILE_SIZE, 0, 0);
    if (bTileset) {
      const bLayer = buildingMap.createLayer(0, bTileset, 0, 0);
      bLayer?.setDepth(20);
    }

    // 2. 渲染特殊地标建筑（圆形图书馆、北邮塔、南门牌坊）、行道树、路灯、长椅
    for (const p of this.mapData.props) {
      const px = p.x * TILE_SIZE + TILE_SIZE / 2;
      const py = p.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.image(px, py, p.texture);
      if (p.originY !== undefined) {
        sprite.setOrigin(0.5, p.originY);
      }
      if (p.displayW && p.displayH) {
        sprite.setDisplaySize(p.displayW, p.displayH);
      }
      sprite.setDepth(py + (p.depthOffset ?? 0));

      if (p.isLamp) {
        const glow = this.add
          .circle(px, py - 24, 60, 0xffd27d, 0)
          .setDepth(18000)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.lampGlows.push(glow);
      } else if (p.isStarTower) {
        // 北邮星纪念塔夜晚青蓝星环光晕！
        const starGlow = this.add
          .circle(px, py - 110, 72, 0x4cc9f0, 0)
          .setDepth(18000)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.lampGlows.push(starGlow);
      }
    }

    // 3. 渲染全校建筑与道路铭牌
    for (const lb of this.mapData.labels) {
      const fontSize = lb.size === 'lg' ? '14px' : lb.size === 'md' ? '12px' : '11px';
      this.add
        .text(lb.x * TILE_SIZE + TILE_SIZE / 2, lb.y * TILE_SIZE + TILE_SIZE / 2, lb.text, {
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          fontSize,
          fontStyle: 'bold',
          color: lb.color ?? '#fff8dc',
          backgroundColor: '#3d2817cc',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(15000);
    }

    // 4. 渲染 NPC
    for (const inter of this.mapData.interactables) {
      if (inter.type === 'npc' && inter.npcKey) {
        const nx = inter.x * TILE_SIZE + TILE_SIZE / 2;
        const ny = inter.y * TILE_SIZE + TILE_SIZE / 2;
        const npcSprite = this.add.sprite(nx, ny, inter.npcKey, 0);
        npcSprite.setDepth(ny);
        this.add
          .text(nx, ny - 22, inter.npcName ?? 'NPC', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '10px',
            color: '#fff9e6',
            backgroundColor: '#3d2817cc',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(15001);
      }
    }

    // 5. 生成 5 只分布于沙河真实角落的校猫
    for (const catDef of SHAHE_CATS) {
      const cx = catDef.spawnTile.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = catDef.spawnTile.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(cx, cy, `cat_${catDef.colorKey}`, 0);
      sprite.play(`cat_anim_${catDef.colorKey}`);
      sprite.setDepth(cy);

      const discovered = useGameStore.getState().cats[catDef.id]?.discovered;
      const label = this.add
        .text(cx, cy - 18, discovered ? `🐾 ${catDef.name}` : '🐾 ???', {
          fontFamily: '"Microsoft YaHei", sans-serif',
          fontSize: '10px',
          color: '#ffeaa7',
          backgroundColor: '#4a2c1acc',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5)
        .setDepth(15002);

      this.cats.push({
        id: catDef.id,
        name: catDef.name,
        sprite,
        label,
        homeX: cx,
        homeY: cy,
        roamRadius: catDef.roamRadius * TILE_SIZE,
        targetX: cx,
        targetY: cy,
        waitTimer: 1000 + Math.random() * 2500,
      });
    }

    // 5.5 生成东西人工湖的 2 只黑鹅、2 只白鹅与 5 只小鸭子
    const waterfowlSpecs: Array<{
      kind: 'black_swan' | 'white_swan' | 'duck';
      name: string;
      x: number;
      y: number;
      bounds: [number, number, number, number];
    }> = [
      // 东侧人工湖（紧靠国脉路东侧）：2 只黑天鹅
      { kind: 'black_swan', name: '黑天鹅', x: 109, y: 84, bounds: [107, 114, 82, 89] },
      { kind: 'black_swan', name: '黑天鹅', x: 112, y: 87, bounds: [107, 114, 82, 89] },
      // 西侧人工湖（紧靠国脉路西侧）：2 只白天鹅
      { kind: 'white_swan', name: '白天鹅', x: 88, y: 84, bounds: [86, 93, 82, 89] },
      { kind: 'white_swan', name: '白天鹅', x: 92, y: 87, bounds: [86, 93, 82, 89] },
      // 东西双湖：5 只小鸭子
      { kind: 'duck', name: '湖边小鸭', x: 108, y: 88, bounds: [107, 114, 82, 89] },
      { kind: 'duck', name: '湖边小鸭', x: 111, y: 89, bounds: [107, 114, 82, 89] },
      { kind: 'duck', name: '湖边小鸭', x: 113, y: 83, bounds: [107, 114, 82, 89] },
      { kind: 'duck', name: '湖边小鸭', x: 87, y: 88, bounds: [86, 93, 82, 89] },
      { kind: 'duck', name: '湖边小鸭', x: 91, y: 83, bounds: [86, 93, 82, 89] },
    ];

    for (const wf of waterfowlSpecs) {
      const texKey = `waterfowl_${wf.kind}`;
      const wx = wf.x * TILE_SIZE + TILE_SIZE / 2;
      const wy = wf.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(wx, wy, texKey, 0);
      sprite.play(`${texKey}_swim`);
      sprite.setScale(wf.kind === 'duck' ? 0.9 : 1.15);
      sprite.setDepth(wy);

      this.waterfowl.push({
        kind: wf.kind,
        name: wf.name,
        sprite,
        minX: wf.bounds[0] * TILE_SIZE,
        maxX: wf.bounds[1] * TILE_SIZE,
        minY: wf.bounds[2] * TILE_SIZE,
        maxY: wf.bounds[3] * TILE_SIZE,
        targetX: wx,
        targetY: wy,
        waitTimer: 800 + Math.random() * 2200,
      });
    }

    // 5.8 生成在国脉路、鸿雁路、国脉西路上漫步与骑共享单车的北邮同学（让校园鲜活起来！）
    const studentRoutes = [
      { tex: 'student_bike', anim: 'student_bike_ride', x1: 100, y1: 108, x2: 100, y2: 24, speed: 135 },
      { tex: 'student_bike', anim: 'student_bike_ride', x1: 18, y1: 52, x2: 145, y2: 52, speed: 145 },
      { tex: 'student_bike', anim: 'student_bike_ride', x1: 53.5, y1: 20, x2: 53.5, y2: 106, speed: 125 },
      { tex: 'student_a', anim: 'student_a_walk', x1: 97, y1: 104, x2: 97, y2: 56, speed: 58 },
      { tex: 'student_b', anim: 'student_b_walk', x1: 103, y1: 56, x2: 103, y2: 102, speed: 54 },
      { tex: 'student_a', anim: 'student_a_walk', x1: 60, y1: 49, x2: 122, y2: 49, speed: 60 },
      { tex: 'student_b', anim: 'student_b_walk', x1: 76, y1: 55, x2: 128, y2: 55, speed: 55 },
    ];
    for (const r of studentRoutes) {
      const sx = r.x1 * TILE_SIZE + TILE_SIZE / 2;
      const sy = r.y1 * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(sx, sy, r.tex, 0);
      sprite.play(r.anim);
      sprite.setDepth(sy);
      this.students.push({
        sprite,
        x1: sx,
        y1: sy,
        x2: r.x2 * TILE_SIZE + TILE_SIZE / 2,
        y2: r.y2 * TILE_SIZE + TILE_SIZE / 2,
        speed: r.speed,
        forward: true,
      });
    }

    // 6. 创建主角
    this.player = this.add.sprite(
      this.spawnX * TILE_SIZE + TILE_SIZE / 2,
      this.spawnY * TILE_SIZE + TILE_SIZE / 2,
      'char_player',
      0
    );
    this.player.setDepth(this.player.y);
    useGameStore.getState().setPlayerTile(this.spawnX, this.spawnY);

    // 7. 摄像机设置（1:1 大地图采用 1.25x 视野，兼顾像素颗粒与宏大校园空间感）
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setZoom(1.25);

    // 8. 动态四季与天气粒子系统（秋日银杏 / 春日樱花 / 沙河细雨 / 冬日初雪）
    this.weatherEmitters = {
      autumn: this.add.particles(0, 0, 'particle_ginkgo', {
        x: { min: 0, max: worldW },
        y: { min: 0, max: worldH },
        lifespan: 7000,
        speedX: { min: -16, max: 12 },
        speedY: { min: 14, max: 28 },
        scale: { start: 1, end: 0.7 },
        alpha: { start: 0.9, end: 0 },
        rotate: { min: 0, max: 360 },
        frequency: 110,
        quantity: 2,
      }).setDepth(17000),
      spring: this.add.particles(0, 0, 'particle_sakura', {
        x: { min: 0, max: worldW },
        y: { min: 0, max: worldH },
        lifespan: 6500,
        speedX: { min: -22, max: 14 },
        speedY: { min: 12, max: 24 },
        scale: { start: 1, end: 0.65 },
        alpha: { start: 0.92, end: 0 },
        rotate: { min: 0, max: 360 },
        frequency: 95,
        quantity: 2,
      }).setDepth(17000),
      rain: this.add.particles(0, 0, 'particle_rain', {
        x: { min: 0, max: worldW },
        y: { min: 0, max: worldH },
        lifespan: 1500,
        speedX: { min: -65, max: -45 },
        speedY: { min: 260, max: 340 },
        alpha: { start: 0.65, end: 0.1 },
        frequency: 25,
        quantity: 6,
      }).setDepth(17000),
      snow: this.add.particles(0, 0, 'particle_snow', {
        x: { min: 0, max: worldW },
        y: { min: 0, max: worldH },
        lifespan: 8000,
        speedX: { min: -14, max: 14 },
        speedY: { min: 18, max: 36 },
        scale: { start: 1.0, end: 0.6 },
        alpha: { start: 0.95, end: 0.1 },
        frequency: 60,
        quantity: 4,
      }).setDepth(17000),
    };
    this.syncWeatherEmitters(useGameStore.getState().weather);

    // 9. 全屏昼夜光影滤镜（固定跟随视口，极致轻量）
    this.lightingOverlay = this.add
      .rectangle(0, 0, 4000, 4000, 0x000000, 0)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(17800);

    // 10. 键盘输入
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as Record<
        'W' | 'A' | 'S' | 'D',
        Phaser.Input.Keyboard.Key
      >;
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.keyF = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
      this.keyB = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
    }

    this.unsubForceScene = eventBus.on('force-scene', (payload: { scene: string; x?: number; y?: number }) => {
      if (payload.scene === 'DormScene' && this.scene.isActive('CampusScene')) {
        this.scene.start('DormScene', { spawnX: payload.x ?? 7, spawnY: payload.y ?? 6 });
      }
    });

    // 支持从小地图快速传送至已发现地标
    this.unsubTeleport = eventBus.on('teleport-tile', (payload: { x: number; y: number }) => {
      if (!this.scene.isActive('CampusScene')) return;
      this.player.setPosition(
        payload.x * TILE_SIZE + TILE_SIZE / 2,
        payload.y * TILE_SIZE + TILE_SIZE / 2
      );
      this.player.setDepth(this.player.y);
      useGameStore.getState().setPlayerTile(payload.x, payload.y);
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubForceScene?.();
      this.unsubTeleport?.();
    });

    this.updateLighting();
  }

  update(_time: number, delta: number) {
    const store = useGameStore.getState();
    const paused = !store.started || store.activePanel !== 'none' || store.dialog !== null || store.daySummary !== null;

    if (store.weather !== this.activeWeather) {
      this.syncWeatherEmitters(store.weather);
    }

    // 校园同学和湖面天鹅始终保持生动运动（连标题画面背景都是活的！）
    this.updateWaterfowl(delta);
    this.updateStudents(delta);

    if (!paused) {
      if (Phaser.Input.Keyboard.JustDown(this.keyB)) {
        store.toggleBike();
      }

      this.minuteTimer += delta;
      if (this.minuteTimer >= 450) {
        this.minuteTimer -= 450;
        store.tickMinutes(1);
      }

      this.handlePlayerMovement(delta, store.ridingBike);
      this.updateCats(delta);
      this.checkLandmarks();
      this.checkInteractions();
    } else {
      this.player.anims.stop();
      this.player.setTexture(store.ridingBike ? 'char_player_bike' : 'char_player', 0);
    }

    this.updateLighting();
  }

  private handlePlayerMovement(delta: number, ridingBike: boolean) {
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

    const animKey = ridingBike ? 'player_bike' : 'player_walk';
    const baseTex = ridingBike ? 'char_player_bike' : 'char_player';

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = (ridingBike ? 350 : 185) * (delta / 1000);
      const nextX = this.player.x + (vx / len) * speed;
      const nextY = this.player.y + (vy / len) * speed;

      if (!this.isBlocked(nextX, this.player.y)) this.player.x = nextX;
      if (!this.isBlocked(this.player.x, nextY)) this.player.y = nextY;

      this.player.setDepth(this.player.y);
      if (vx < 0) this.player.setFlipX(true);
      else if (vx > 0) this.player.setFlipX(false);

      if (this.player.anims.currentAnim?.key !== animKey || !this.player.anims.isPlaying) {
        this.player.play(animKey);
      }

      const tx = Math.floor(this.player.x / TILE_SIZE);
      const ty = Math.floor(this.player.y / TILE_SIZE);
      useGameStore.getState().setPlayerTile(tx, ty);

      this.stepTimer += delta;
      if (this.stepTimer >= (ridingBike ? 190 : 270)) {
        this.stepTimer = 0;
        soundEngine.playStep();
      }
    } else {
      this.player.anims.stop();
      this.player.setTexture(baseTex, 0);
    }
  }

  private isBlocked(worldX: number, worldY: number): boolean {
    const footY = worldY + 10;
    const offsets = [
      { ox: -8, oy: -4 },
      { ox: 8, oy: -4 },
      { ox: -8, oy: 4 },
      { ox: 8, oy: 4 },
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

  private updateCats(delta: number) {
    const catProgress = useGameStore.getState().cats;
    for (const cat of this.cats) {
      const discovered = catProgress[cat.id]?.discovered;
      const expectedText = discovered ? `🐾 ${cat.name}` : '🐾 ???';
      if (cat.label.text !== expectedText) {
        cat.label.setText(expectedText);
      }

      const distToTarget = Phaser.Math.Distance.Between(
        cat.sprite.x,
        cat.sprite.y,
        cat.targetX,
        cat.targetY
      );

      if (distToTarget < 4) {
        cat.waitTimer -= delta;
        if (cat.waitTimer <= 0) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * cat.roamRadius;
          const candX = cat.homeX + Math.cos(angle) * dist;
          const candY = cat.homeY + Math.sin(angle) * dist;
          if (!this.isBlocked(candX, candY)) {
            cat.targetX = candX;
            cat.targetY = candY;
          }
          cat.waitTimer = 1800 + Math.random() * 3200;
        }
      } else {
        const angle = Phaser.Math.Angle.Between(cat.sprite.x, cat.sprite.y, cat.targetX, cat.targetY);
        const step = 36 * (delta / 1000);
        const nx = cat.sprite.x + Math.cos(angle) * step;
        const ny = cat.sprite.y + Math.sin(angle) * step;
        if (!this.isBlocked(nx, ny)) {
          cat.sprite.x = nx;
          cat.sprite.y = ny;
          cat.sprite.setFlipX(Math.cos(angle) < 0);
        } else {
          cat.targetX = cat.sprite.x;
          cat.targetY = cat.sprite.y;
        }
      }

      cat.sprite.setDepth(cat.sprite.y);
      cat.label.setPosition(cat.sprite.x, cat.sprite.y - 18);
    }
  }

  private updateWaterfowl(delta: number) {
    for (const wf of this.waterfowl) {
      const dist = Phaser.Math.Distance.Between(wf.sprite.x, wf.sprite.y, wf.targetX, wf.targetY);
      if (dist < 4) {
        wf.waitTimer -= delta;
        if (wf.waitTimer <= 0) {
          wf.targetX = Phaser.Math.Between(wf.minX, wf.maxX);
          wf.targetY = Phaser.Math.Between(wf.minY, wf.maxY);
          wf.waitTimer = 1400 + Math.random() * 2800;
        }
      } else {
        const angle = Phaser.Math.Angle.Between(wf.sprite.x, wf.sprite.y, wf.targetX, wf.targetY);
        const speed = (wf.kind === 'duck' ? 28 : 22) * (delta / 1000);
        wf.sprite.x += Math.cos(angle) * speed;
        wf.sprite.y += Math.sin(angle) * speed;
        wf.sprite.setFlipX(Math.cos(angle) < 0);
      }
      wf.sprite.setDepth(wf.sprite.y);
    }
  }

  private updateStudents(delta: number) {
    for (const s of this.students) {
      const tx = s.forward ? s.x2 : s.x1;
      const ty = s.forward ? s.y2 : s.y1;
      const dist = Phaser.Math.Distance.Between(s.sprite.x, s.sprite.y, tx, ty);
      if (dist < 6) {
        s.forward = !s.forward;
      } else {
        const angle = Phaser.Math.Angle.Between(s.sprite.x, s.sprite.y, tx, ty);
        const step = s.speed * (delta / 1000);
        s.sprite.x += Math.cos(angle) * step;
        s.sprite.y += Math.sin(angle) * step;
        if (Math.abs(Math.cos(angle)) > 0.2) {
          s.sprite.setFlipX(Math.cos(angle) < 0);
        }
      }
      s.sprite.setDepth(s.sprite.y);
    }
  }

  private syncWeatherEmitters(weather: string) {
    this.activeWeather = weather;
    for (const [key, em] of Object.entries(this.weatherEmitters)) {
      if (key === weather) {
        em.start();
        em.setVisible(true);
      } else {
        em.stop();
        em.setVisible(false);
      }
    }
  }

  private checkLandmarks() {
    const store = useGameStore.getState();
    for (const lm of LANDMARKS) {
      if (store.discoveredLandmarks.includes(lm.id)) continue;
      const lx = lm.tile.x * TILE_SIZE + TILE_SIZE / 2;
      const ly = lm.tile.y * TILE_SIZE + TILE_SIZE / 2;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, lx, ly) < 260) {
        store.discoverLandmark(lm.id);
      }
    }
  }

  private checkInteractions() {
    const store = useGameStore.getState();

    // 优先检测附近的沙河校猫
    let nearestCat: CatEntity | null = null;
    let nearestCatDist = 60;
    for (const cat of this.cats) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, cat.sprite.x, cat.sprite.y);
      if (d < nearestCatDist) {
        nearestCatDist = d;
        nearestCat = cat;
      }
    }

    if (nearestCat) {
      const discovered = store.cats[nearestCat.id]?.discovered;
      const displayName = discovered ? nearestCat.name : '神秘校猫';
      store.setInteractPrompt(`🐾 [E] 撸猫「${displayName}」  ·  [F] 投喂猫条/冻干`);

      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        store.petCat(nearestCat.id);
        this.spawnHeartBurst(nearestCat.sprite.x, nearestCat.sprite.y - 12, 3);
      } else if (Phaser.Input.Keyboard.JustDown(this.keyF)) {
        if (store.feedCat(nearestCat.id)) {
          this.spawnHeartBurst(nearestCat.sprite.x, nearestCat.sprite.y - 12, 7);
        }
      }
      return;
    }

    // 检测湖边木桥附近的黑鹅、白鹅和小鸭子
    let nearestBird: WaterfowlEntity | null = null;
    let nearestBirdDist = 86;
    for (const wf of this.waterfowl) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, wf.sprite.x, wf.sprite.y);
      if (d < nearestBirdDist) {
        nearestBirdDist = d;
        nearestBird = wf;
      }
    }

    if (nearestBird) {
      const icon = nearestBird.kind === 'duck' ? '🦆' : '🦢';
      store.setInteractPrompt(`${icon} 按 [E] 观赏沙河人工湖的「${nearestBird.name}」`);
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        if (nearestBird.kind === 'duck') {
          soundEngine.playQuack();
          store.addToast('🦆 湖边小鸭子扑腾着翅膀嘎嘎叫着游向了湖岸！', 'good');
        } else if (nearestBird.kind === 'black_swan') {
          soundEngine.playHonk();
          store.addToast('🦢 沙河黑天鹅优雅地昂起红喙，仿佛在巡视人工湖领地！', 'good');
        } else {
          soundEngine.playHonk();
          store.addToast('🦢 白天鹅成双成对划过水面，泛起一圈圈金色夕阳波纹~', 'good');
        }
        this.spawnHeartBurst(nearestBird.sprite.x, nearestBird.sprite.y - 10, 3);
      }
      return;
    }

    // 再检测建筑门、NPC、地标交互点
    let nearestInter: MapInteractable | null = null;
    let nearestDist = 64;
    for (const inter of this.mapData.interactables) {
      const ix = inter.x * TILE_SIZE + TILE_SIZE / 2;
      const iy = inter.y * TILE_SIZE + TILE_SIZE / 2;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, ix, iy);
      if (d < (inter.radius ?? nearestDist)) {
        nearestDist = d;
        nearestInter = inter;
      }
    }

    if (nearestInter) {
      store.setInteractPrompt(nearestInter.prompt);
      if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
        this.triggerInteractable(nearestInter);
      }
    } else {
      store.setInteractPrompt(null);
    }
  }

  private triggerInteractable(inter: MapInteractable) {
    const store = useGameStore.getState();
    switch (inter.type) {
      case 'enter_dorm':
        soundEngine.playInteract();
        if (store.ridingBike) store.toggleBike();
        this.scene.start('DormScene', { spawnX: 6.5, spawnY: 9 });
        break;
      case 'shop_canteen':
        soundEngine.playInteract();
        if (store.ridingBike) store.toggleBike();
        this.scene.start('CanteenScene', {
          returnX: Math.round(this.player.x / TILE_SIZE),
          returnY: Math.round(this.player.y / TILE_SIZE),
        });
        break;
      case 'study_pub':
        store.openDialog({
          speaker: '公共教学楼 (东/西区 & 礼堂)',
          avatarEmoji: '🏫',
          text: '公共教学楼里正进行高数与信号系统大课。要在这里听课自习 1.5 小时吗？（消耗 22 精力，学术 +18，学习补助 +¥20）',
          choices: [
            {
              label: '认真听课自习 (+18学术, +¥20)',
              action: () => {
                store.closeDialog();
                store.doStudy('公共教学楼', 22, 18, 20);
              },
            },
            { label: '先去校园逛逛', action: () => store.closeDialog() },
          ],
        });
        break;
      case 'study_teach':
        store.openDialog({
          speaker: '教学实验综合楼 (N/S楼)',
          avatarEmoji: '🧪',
          text: 'N/S 楼实验室里示波器和电脑一字排开。要在这里做实验刷题 1.5 小时吗？（消耗 25 精力，学术 +24，助教补助 +¥28）',
          choices: [
            {
              label: '做实验/写代码 (+24学术, +¥28)',
              action: () => {
                store.closeDialog();
                store.doStudy('教学实验综合楼', 25, 24, 28);
              },
            },
            { label: '待会儿再来', action: () => store.closeDialog() },
          ],
        });
        break;
      case 'study_library':
        soundEngine.playInteract();
        if (store.ridingBike) store.toggleBike();
        this.scene.start('LibraryScene');
        break;
      case 'run_playground':
        store.openDialog({
          speaker: '沙河蓝色体育场',
          avatarEmoji: '🏃',
          text: '标志性的蓝色塑胶跑道视野开阔！要跑 2 公里打卡校园跑吗？（消耗 20 精力，精力上限永久 +5，每日一次）',
          choices: [
            {
              label: '开始校园跑 (精力上限 +5)',
              action: () => {
                store.closeDialog();
                store.doRun();
              },
            },
            { label: '先歇会儿', action: () => store.closeDialog() },
          ],
        });
        break;
      case 'parcel_station':
        store.claimDailyParcel();
        break;
      case 'bupt_tower':
        store.openDialog({
          speaker: '沙河地标 · 北邮星纪念塔 (41m)',
          avatarEmoji: '🗼',
          text: '为庆祝北邮建校 70 周年建造的 41 米高“北邮星”纪念塔，命名自国际永久编号第 101810 号小行星「北邮星」，融合 5G/6G 基站设计。夜晚塔顶星环会亮起璀璨蓝光！',
        });
        break;
      case 'jiazi_clock':
        store.openDialog({
          speaker: '北邮经典雕塑 · 甲子钟',
          avatarEmoji: '🕰️',
          text: '坐落于国脉西路与鸿雁路交汇处的甲子钟雕塑，六块基石托起发散光线自下而上升起，象征六十甲子与北邮薪火相传的通信报国历程。',
        });
        break;
      case 'south_gate':
        store.openDialog({
          speaker: '北京邮电大学沙河校区 · 南门',
          avatarEmoji: '🚌',
          text: '你正站在标志性的半圆形南门大广场！前方是高教园三街，往西 550m 可达昌平线沙河地铁站；通往西土城校区的校车也在筹备中。',
        });
        break;
      case 'west_gate':
        store.openDialog({
          speaker: '沙河校区 · 西门',
          avatarEmoji: '🚇',
          text: '走出西门沿南丰路向北约 400m 即达昌平线「沙河高教园」地铁站！进校后沿鸿雁路向东可直达图书馆与各教学楼。',
        });
        break;
      case 'npc': {
        const lines = inter.npcLines ?? ['你好，欢迎来到北邮沙河校区！'];
        store.openDialog({
          speaker: inter.npcName ?? '校园伙伴',
          avatarEmoji: inter.npcEmoji ?? '🙂',
          text: lines[Math.floor(Math.random() * lines.length)],
        });
        break;
      }
    }
  }

  private spawnHeartBurst(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      const heart = this.add
        .image(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 10, 'particle_heart')
        .setDepth(19000)
        .setScale(0.9);
      this.tweens.add({
        targets: heart,
        y: heart.y - 28 - Math.random() * 14,
        alpha: 0,
        scale: 1.25,
        duration: 750 + i * 70,
        ease: 'Quad.easeOut',
        onComplete: () => heart.destroy(),
      });
    }
  }

  private updateLighting() {
    const { hour, minute, weather } = useGameStore.getState();
    const t = hour + minute / 60;

    let color = 0x000000;
    let alpha = 0;
    let lampAlpha = 0;

    if (t < 8) {
      color = 0xffe4b5;
      alpha = Phaser.Math.Clamp((8 - t) * 0.08, 0, 0.14);
    } else if (t >= 16.5 && t < 19) {
      color = 0xd35400;
      const p = (t - 16.5) / 2.5;
      alpha = p * 0.24;
      lampAlpha = p * 0.18;
    } else if (t >= 19) {
      color = 0x0f1c3f;
      const p = Phaser.Math.Clamp((t - 19) / 2.5, 0, 1);
      alpha = 0.24 + p * 0.3;
      lampAlpha = 0.22 + p * 0.16;
    } else if (weather === 'rain') {
      color = 0x2c4a6b;
      alpha = 0.16;
    } else if (weather === 'snow') {
      color = 0xd6ecff;
      alpha = 0.12;
    }

    this.lightingOverlay.setFillStyle(color, alpha);
    for (const glow of this.lampGlows) {
      glow.setFillStyle(0xffd27d, lampAlpha);
    }
  }
}
