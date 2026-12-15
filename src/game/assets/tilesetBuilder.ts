import Phaser from 'phaser';

export const TILE_SIZE = 32;

// 统一 Tile ID 枚举（用于 Phaser 原生 Tilemap，未来可直接替换为 LimeZu/Tiled 图集）
export const T = {
  GRASS_0: 0,
  GRASS_1: 1,
  GRASS_FLOWER: 2,
  GRASS_LEAF: 3,
  ASPHALT_V: 4,       // 南北沥青马路（带白色虚线）
  ASPHALT_H: 5,       // 东西沥青马路
  ASPHALT_PLAIN: 6,   // 路口沥青
  SIDEWALK: 7,        // 人行道方砖
  PLAZA_TILE: 8,      // 广场浅色石材（南门广场、图书馆广场）
  QR_PLAZA: 9,        // 二维码广场黑白像素地砖
  WATER: 10,          // 人工湖水体
  WATER_EDGE: 11,     // 湖岸浅水/石岸
  WOOD_BRIDGE: 12,    // 湖面木桥/栈道
  TRACK_BLUE: 13,     // 沙河标志性蓝色塑胶跑道
  FIELD_GREEN: 14,    // 体育场绿茵草坪
  FIELD_LINE: 15,     // 体育场白线
  COURT_BLUE: 16,     // 篮球场/网球场蓝地坪
  CONSTRUCTION: 17,   // 待建运动场/施工围挡空地
  ROOF_RED: 18,       // 暖砖红屋顶（宿舍/食堂/活动中心）
  ROOF_BLUE: 19,      // 科技蓝灰屋顶（图书馆/教学实验楼）
  ROOF_BEIGE: 20,     // 暖米色/灰白现代屋顶（雁北/雁南/雁西公寓）
  ROOF_GLASS: 21,     // 玻璃采光顶（公共教学楼/智慧教学楼）
  WALL_DORM: 22,      // 宿舍浅米砖墙带窗
  WALL_MODERN: 23,    // 现代教学楼玻璃幕墙
  WALL_RED: 24,       // 红砖墙带窗（礼堂/活动中心/食堂）
  DOOR: 25,           // 建筑玻璃大门
  CORRIDOR: 26,       // 空中/地面连廊
  FENCE: 27,          // 校园红色/铁艺边界围墙
  PARK_PATH: 28,      // 湖畔公园曲线石子小路
  STANDS: 29,         // 体育场看台台阶
  ROOF_SOLAR: 30,     // 沙河宿舍/餐厅标志性蓝色太阳能板屋顶
  ROOF_GREEN: 31,     // 教学实验综合楼标志性屋顶绿色花园
  CROSSWALK_H: 32,    // 东西向白色斑马线
  CROSSWALK_V: 33,    // 南北向白色斑马线
} as const;

const TILE_COUNT = 34;

function drawTileOnCtx(
  ctx: CanvasRenderingContext2D,
  tileIndex: number,
  draw: (px: (x: number, y: number, w: number, h: number, color: string) => void) => void
) {
  const ox = tileIndex * TILE_SIZE;
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + x * 2, y * 2, w * 2, h * 2);
  };
  draw(px);
}

function createCanvasSprite(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (px: (x: number, y: number, w: number, h: number, color: string) => void, ctx: CanvasRenderingContext2D) => void
) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * 2, y * 2, rw * 2, rh * 2);
  };
  draw(px, ctx);
  tex.refresh();
}

export function generateShaheTilesetAndSprites(scene: Phaser.Scene) {
  buildMasterTileset(scene);
  buildLandmarkProps(scene);
  buildDormAssets(scene);
  buildCharacterAndBikeSprites(scene);
  buildCatSprites(scene);
  buildWaterfowlSprites(scene);
  buildParticles(scene);
}

function buildMasterTileset(scene: Phaser.Scene) {
  if (scene.textures.exists('shahe_tileset')) return;
  const tex = scene.textures.createCanvas('shahe_tileset', TILE_COUNT * TILE_SIZE, TILE_SIZE);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;

  // 0: 草地基础
  drawTileOnCtx(ctx, T.GRASS_0, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(2, 3, 2, 1, '#5d9640');
    px(11, 5, 1, 2, '#7db85c');
    px(6, 12, 2, 1, '#5d9640');
    px(13, 13, 1, 1, '#7db85c');
  });

  // 1: 深色草地纹理变体
  drawTileOnCtx(ctx, T.GRASS_1, (px) => {
    px(0, 0, 16, 16, '#659e48');
    px(3, 8, 2, 1, '#75b056');
    px(10, 2, 2, 1, '#568c3b');
    px(12, 11, 2, 1, '#75b056');
  });

  // 2: 草地野花
  drawTileOnCtx(ctx, T.GRASS_FLOWER, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(4, 10, 1, 1, '#f7d560');
    px(5, 9, 1, 1, '#fff5cc');
    px(5, 11, 1, 1, '#fff5cc');
    px(6, 10, 1, 1, '#fff5cc');
    px(11, 4, 1, 1, '#ffd166');
    px(10, 4, 1, 1, '#ffffff');
    px(12, 4, 1, 1, '#ffffff');
  });

  // 3: 草地银杏落叶
  drawTileOnCtx(ctx, T.GRASS_LEAF, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(3, 5, 2, 1, '#f4b942');
    px(4, 6, 1, 1, '#d98a1c');
    px(11, 11, 2, 1, '#f9d65c');
    px(12, 10, 1, 1, '#e09624');
  });

  // 4: 南北沥青马路（带中线）
  drawTileOnCtx(ctx, T.ASPHALT_V, (px) => {
    px(0, 0, 16, 16, '#5c6169');
    px(2, 3, 1, 1, '#50555c');
    px(12, 11, 1, 1, '#686e78');
    px(7, 2, 2, 5, '#e8e4d8');
    px(7, 10, 2, 5, '#e8e4d8');
  });

  // 5: 东西沥青马路
  drawTileOnCtx(ctx, T.ASPHALT_H, (px) => {
    px(0, 0, 16, 16, '#5c6169');
    px(3, 2, 1, 1, '#50555c');
    px(11, 12, 1, 1, '#686e78');
    px(2, 7, 5, 2, '#e8e4d8');
    px(10, 7, 5, 2, '#e8e4d8');
  });

  // 6: 纯沥青路面
  drawTileOnCtx(ctx, T.ASPHALT_PLAIN, (px) => {
    px(0, 0, 16, 16, '#5c6169');
    px(4, 5, 1, 1, '#52575e');
    px(11, 9, 1, 1, '#666c75');
    px(8, 13, 1, 1, '#52575e');
  });

  // 7: 校园人行道方砖
  drawTileOnCtx(ctx, T.SIDEWALK, (px) => {
    px(0, 0, 16, 16, '#d8cdb8');
    px(0, 0, 16, 1, '#bfb39b');
    px(0, 8, 16, 1, '#bfb39b');
    px(7, 0, 1, 8, '#bfb39b');
    px(15, 8, 1, 8, '#bfb39b');
    px(3, 3, 2, 1, '#e6dcc8');
    px(11, 11, 2, 1, '#e6dcc8');
  });

  // 8: 广场高级花岗岩地砖
  drawTileOnCtx(ctx, T.PLAZA_TILE, (px) => {
    px(0, 0, 16, 16, '#e2ddd2');
    px(0, 0, 16, 1, '#ccc6b8');
    px(0, 0, 1, 16, '#ccc6b8');
    px(8, 8, 7, 7, '#dbd5c9');
  });

  // 9: 二维码广场黑白方格像素地砖（沙河经典地标！）
  drawTileOnCtx(ctx, T.QR_PLAZA, (px) => {
    px(0, 0, 16, 16, '#e8e4da');
    px(0, 0, 4, 4, '#3d424a');
    px(8, 0, 4, 4, '#3d424a');
    px(4, 4, 4, 4, '#3d424a');
    px(12, 4, 4, 4, '#3d424a');
    px(0, 8, 4, 4, '#3d424a');
    px(8, 12, 4, 4, '#3d424a');
  });

  // 10: 人工湖水体
  drawTileOnCtx(ctx, T.WATER, (px) => {
    px(0, 0, 16, 16, '#4895bf');
    px(2, 4, 5, 1, '#79c2e3');
    px(9, 10, 5, 1, '#79c2e3');
    px(5, 13, 3, 1, '#3b7fa6');
    px(11, 3, 2, 1, '#b5e3f7');
  });

  // 11: 湖岸浅水/石驳岸
  drawTileOnCtx(ctx, T.WATER_EDGE, (px) => {
    px(0, 0, 16, 16, '#6cb2d4');
    px(0, 0, 16, 2, '#c2b8a3');
    px(2, 6, 4, 1, '#9ad4ed');
    px(10, 11, 4, 1, '#9ad4ed');
  });

  // 12: 木栈道/曲桥
  drawTileOnCtx(ctx, T.WOOD_BRIDGE, (px) => {
    px(0, 0, 16, 16, '#a66e3f');
    for (let x = 0; x < 16; x += 4) {
      px(x, 0, 1, 16, '#82522b');
      px(x + 1, 2, 2, 12, '#ba804e');
    }
    px(0, 0, 16, 1, '#693f1e');
    px(0, 15, 16, 1, '#693f1e');
  });

  // 13: 沙河体育场蓝色塑胶跑道
  drawTileOnCtx(ctx, T.TRACK_BLUE, (px) => {
    px(0, 0, 16, 16, '#3b6ea5');
    px(0, 7, 16, 1, '#a9c7e6');
    px(3, 3, 1, 1, '#325f91');
    px(12, 12, 1, 1, '#4a7eb8');
  });

  // 14: 足球场草坪
  drawTileOnCtx(ctx, T.FIELD_GREEN, (px) => {
    px(0, 0, 16, 16, '#4f9c46');
    px(0, 0, 8, 16, '#59a84f');
  });

  // 15: 足球场白线
  drawTileOnCtx(ctx, T.FIELD_LINE, (px) => {
    px(0, 0, 16, 16, '#4f9c46');
    px(0, 7, 16, 2, '#f0f5f0');
  });

  // 16: 篮球场/网球场地坪
  drawTileOnCtx(ctx, T.COURT_BLUE, (px) => {
    px(0, 0, 16, 16, '#4c80b5');
    px(0, 0, 16, 1, '#dce8f5');
    px(0, 0, 1, 16, '#dce8f5');
  });

  // 17: 待建运动场/平整空地
  drawTileOnCtx(ctx, T.CONSTRUCTION, (px) => {
    px(0, 0, 16, 16, '#cfc7b8');
    px(2, 2, 3, 1, '#bfb6a6');
    px(10, 9, 4, 1, '#bfb6a6');
    px(5, 13, 2, 1, '#ded7c8');
  });

  // 18: 暖砖红屋顶
  drawTileOnCtx(ctx, T.ROOF_RED, (px) => {
    px(0, 0, 16, 16, '#b5564c');
    px(0, 3, 16, 1, '#99433a');
    px(0, 7, 16, 1, '#99433a');
    px(0, 11, 16, 1, '#99433a');
    px(0, 15, 16, 1, '#7d322a');
    px(3, 1, 4, 1, '#c96c63');
  });

  // 19: 科技蓝灰屋顶
  drawTileOnCtx(ctx, T.ROOF_BLUE, (px) => {
    px(0, 0, 16, 16, '#5c7a99');
    px(0, 0, 16, 1, '#7596b8');
    px(0, 14, 16, 2, '#3d5670');
    px(2, 4, 5, 4, '#6b8cad');
    px(9, 4, 5, 4, '#6b8cad');
  });

  // 20: 暖米灰公寓屋顶（雁北/雁南/雁西）
  drawTileOnCtx(ctx, T.ROOF_BEIGE, (px) => {
    px(0, 0, 16, 16, '#d4bfa0');
    px(0, 0, 16, 2, '#e3d1b5');
    px(0, 14, 16, 2, '#b09a7a');
    px(3, 5, 4, 5, '#c4ae8e');
    px(10, 5, 3, 5, '#c4ae8e');
  });

  // 21: 现代玻璃采光顶
  drawTileOnCtx(ctx, T.ROOF_GLASS, (px) => {
    px(0, 0, 16, 16, '#87b2cf');
    px(0, 0, 16, 1, '#b5d6eb');
    px(7, 0, 2, 16, '#5a7e99');
    px(0, 7, 16, 2, '#5a7e99');
    px(2, 2, 3, 2, '#c7e6fa');
  });

  // 22: 宿舍浅米墙面带阳台窗
  drawTileOnCtx(ctx, T.WALL_DORM, (px) => {
    px(0, 0, 16, 16, '#ede2ce');
    px(0, 14, 16, 2, '#baa990');
    px(2, 3, 5, 7, '#5c4b3c');
    px(3, 4, 3, 5, '#8bc8e6');
    px(9, 3, 5, 7, '#5c4b3c');
    px(10, 4, 3, 5, '#8bc8e6');
  });

  // 23: 现代教学楼玻璃幕墙
  drawTileOnCtx(ctx, T.WALL_MODERN, (px) => {
    px(0, 0, 16, 16, '#cfd9e3');
    px(0, 14, 16, 2, '#8fa1b3');
    px(1, 2, 14, 10, '#4a6b8a');
    px(2, 3, 5, 8, '#7ab8db');
    px(9, 3, 5, 8, '#7ab8db');
    px(3, 4, 2, 2, '#c2e8fc');
  });

  // 24: 红砖墙带窗
  drawTileOnCtx(ctx, T.WALL_RED, (px) => {
    px(0, 0, 16, 16, '#d9988c');
    px(0, 14, 16, 2, '#a3655b');
    px(4, 3, 8, 8, '#5c3a21');
    px(5, 4, 6, 6, '#8bc8e6');
    px(7, 4, 2, 6, '#5c3a21');
  });

  // 25: 建筑玻璃大门
  drawTileOnCtx(ctx, T.DOOR, (px) => {
    px(0, 0, 16, 16, '#d9d0c1');
    px(2, 2, 12, 14, '#3d4c5c');
    px(3, 3, 5, 13, '#8ad0f0');
    px(8, 3, 5, 13, '#7ac0e0');
    px(7, 8, 2, 3, '#f7d560');
  });

  // 26: 建筑连廊
  drawTileOnCtx(ctx, T.CORRIDOR, (px) => {
    px(0, 0, 16, 16, '#c7ccd4');
    px(0, 2, 16, 12, '#a3aebd');
    px(0, 5, 16, 6, '#7cb2d4');
  });

  // 27: 校园边界围墙
  drawTileOnCtx(ctx, T.FENCE, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(0, 6, 16, 5, '#8c3b4a');
    px(0, 5, 16, 2, '#b85c6d');
    px(2, 7, 2, 3, '#692733');
    px(10, 7, 2, 3, '#692733');
  });

  // 28: 湖畔曲径石子路
  drawTileOnCtx(ctx, T.PARK_PATH, (px) => {
    px(0, 0, 16, 16, '#e0d3ba');
    px(3, 3, 3, 2, '#cbbba0');
    px(10, 6, 3, 2, '#cbbba0');
    px(5, 11, 4, 2, '#d1c2a7');
    px(12, 12, 2, 2, '#ede3ce');
  });

  // 29: 体育场看台
  drawTileOnCtx(ctx, T.STANDS, (px) => {
    px(0, 0, 16, 16, '#7d8a99');
    px(2, 0, 2, 16, '#5c6775');
    px(6, 0, 2, 16, '#96a5b5');
    px(10, 0, 2, 16, '#5c6775');
    px(14, 0, 2, 16, '#96a5b5');
  });

  // 30: 沙河宿舍/餐厅标志性蓝色太阳能板屋顶
  drawTileOnCtx(ctx, T.ROOF_SOLAR, (px) => {
    px(0, 0, 16, 16, '#c2bdb4');
    px(0, 0, 16, 1, '#d6d2c9');
    px(0, 15, 16, 1, '#9e988e');
    // 三排深蓝太阳能/光伏阵列板
    px(1, 2, 14, 3, '#2d4b6e');
    px(2, 2, 12, 1, '#4b79ab');
    px(1, 7, 14, 3, '#2d4b6e');
    px(2, 7, 12, 1, '#4b79ab');
    px(1, 12, 14, 2, '#2d4b6e');
  });

  // 31: 教学实验综合楼标志性生态绿植屋顶
  drawTileOnCtx(ctx, T.ROOF_GREEN, (px) => {
    px(0, 0, 16, 16, '#8c867a');
    px(1, 1, 14, 14, '#5a8f45');
    px(2, 2, 12, 12, '#6ba353');
    px(4, 5, 8, 1, '#4c7d39');
    px(4, 10, 8, 1, '#4c7d39');
  });

  // 32: 东西向人行横道斑马线
  drawTileOnCtx(ctx, T.CROSSWALK_H, (px) => {
    px(0, 0, 16, 16, '#5c6169');
    px(1, 2, 14, 2, '#f2efe9');
    px(1, 7, 14, 2, '#f2efe9');
    px(1, 12, 14, 2, '#f2efe9');
  });

  // 33: 南北向人行横道斑马线
  drawTileOnCtx(ctx, T.CROSSWALK_V, (px) => {
    px(0, 0, 16, 16, '#5c6169');
    px(2, 1, 2, 14, '#f2efe9');
    px(7, 1, 2, 14, '#f2efe9');
    px(12, 1, 2, 14, '#f2efe9');
  });

  tex.refresh();
}

function buildLandmarkProps(scene: Phaser.Scene) {
  // 银杏树（64x64）
  createCanvasSprite(scene, 'prop_ginkgo_tree', 64, 64, (px) => {
    px(7, 27, 18, 4, 'rgba(30, 45, 20, 0.28)');
    px(13, 18, 6, 11, '#6e472b');
    px(14, 18, 2, 11, '#875938');
    px(6, 7, 20, 12, '#d98a1c');
    px(4, 9, 24, 9, '#ebaa2a');
    px(7, 4, 18, 12, '#f5c23b');
    px(9, 2, 14, 8, '#fae06b');
    px(10, 4, 4, 3, '#fff099');
  });

  // 常绿松/法桐树（64x64）
  createCanvasSprite(scene, 'prop_green_tree', 64, 64, (px) => {
    px(7, 27, 18, 4, 'rgba(20, 40, 20, 0.28)');
    px(13, 19, 6, 10, '#5c3b24');
    px(5, 10, 22, 11, '#2f7041');
    px(7, 5, 18, 11, '#3e8c53');
    px(10, 2, 12, 8, '#54ab6b');
    px(12, 4, 4, 2, '#79cf90');
  });

  // 路灯
  createCanvasSprite(scene, 'prop_lamp', 32, 64, (px) => {
    px(6, 28, 4, 2, 'rgba(0,0,0,0.25)');
    px(7, 8, 2, 21, '#3b424d');
    px(5, 4, 6, 5, '#2b3038');
    px(6, 5, 4, 3, '#ffeaa7');
  });

  // 长椅
  createCanvasSprite(scene, 'prop_bench', 64, 32, (px) => {
    px(3, 12, 26, 3, 'rgba(0,0,0,0.22)');
    px(4, 4, 24, 4, '#a66b38');
    px(3, 9, 26, 3, '#8c562b');
    px(5, 11, 2, 3, '#3b424d');
    px(25, 11, 2, 3, '#3b424d');
  });

  // 北邮塔（标志性白色高塔，64x128）
  createCanvasSprite(scene, 'prop_bupt_tower', 64, 128, (px) => {
    px(8, 56, 16, 6, 'rgba(0,0,0,0.25)');
    // 基座
    px(9, 48, 14, 10, '#cfd6de');
    px(11, 44, 10, 6, '#e3e8ed');
    // 塔身
    px(13, 18, 6, 28, '#f0f4f8');
    px(14, 18, 2, 28, '#ffffff');
    // 观景球/塔冠
    px(10, 12, 12, 6, '#3a7bd5');
    px(12, 10, 8, 2, '#5a9be6');
    // 塔尖天线
    px(15, 2, 2, 8, '#c0392b');
    px(15, 1, 2, 2, '#ff6b6b');
  });

  // 真实卫星图还原：沙河图书馆（外圆弧 + 东南切角缺口 + 方形中央天井中庭！）
  createCanvasSprite(scene, 'prop_shahe_library', 288, 256, (_px, ctx) => {
    const cx = 136;
    const cy = 124;
    // 地面投影
    ctx.fillStyle = 'rgba(20, 35, 50, 0.28)';
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 12, 108, Math.PI * 0.28, Math.PI * 1.98);
    ctx.lineTo(cx + 8, cy + 12);
    ctx.closePath();
    ctx.fill();

    // 立体建筑外墙侧边
    ctx.fillStyle = '#6c7a89';
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 104, Math.PI * 0.34, Math.PI * 1.96);
    ctx.lineTo(cx + 20, cy + 16);
    ctx.closePath();
    ctx.fill();

    // 浅银灰现代金属主圆弧屋顶（东南角真实切角留给绿树广场）
    ctx.fillStyle = '#d4d9de';
    ctx.beginPath();
    ctx.arc(cx, cy, 104, Math.PI * 0.34, Math.PI * 1.96);
    ctx.lineTo(cx + 22, cy + 4);
    ctx.closePath();
    ctx.fill();

    // 屋顶外环金属线条与采光天窗
    ctx.strokeStyle = '#9aa5b0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, Math.PI * 0.36, Math.PI * 1.94);
    ctx.stroke();

    // 西南角方形延伸入口基座（对应卫星图左下角方正入口）
    ctx.fillStyle = '#c4cbd1';
    ctx.fillRect(cx - 88, cy + 16, 104, 82);
    ctx.fillStyle = '#b0b8bf';
    ctx.fillRect(cx - 80, cy + 24, 88, 66);

    // 标志性中央方形天井中庭（深灰阴影 + 浅色庭院底）
    ctx.fillStyle = '#3b454f';
    ctx.fillRect(cx - 48, cy - 38, 72, 56);
    ctx.fillStyle = '#5c6b7a';
    ctx.fillRect(cx - 40, cy - 26, 56, 40);
    ctx.fillStyle = '#7ea8c4';
    ctx.fillRect(cx - 32, cy - 18, 40, 24);

    // 北侧环形天窗格栅
    ctx.fillStyle = '#8b99a6';
    for (let i = -3; i <= 2; i++) {
      ctx.fillRect(cx + i * 22, cy - 82, 14, 24);
    }

    // 南侧玻璃大门
    ctx.fillStyle = '#3d5670';
    ctx.fillRect(cx - 56, cy + 94, 52, 16);
    ctx.fillStyle = '#8ad0f0';
    ctx.fillRect(cx - 48, cy + 96, 36, 12);
  });

  // 南门牌坊大门（192x64）
  createCanvasSprite(scene, 'prop_south_gate', 192, 64, (px) => {
    px(4, 24, 88, 6, 'rgba(0,0,0,0.22)');
    // 左右门柱
    px(6, 6, 12, 22, '#d9d2c5');
    px(78, 6, 12, 22, '#d9d2c5');
    px(8, 8, 8, 18, '#b54a42');
    px(80, 8, 8, 18, '#b54a42');
    // 横梁（北邮蓝+金边）
    px(4, 2, 88, 8, '#2d5885');
    px(6, 4, 84, 4, '#3d72ab');
    px(34, 5, 28, 2, '#f7d560'); // 北京邮电大学字样
  });

  // 快递站包裹堆
  createCanvasSprite(scene, 'prop_parcel', 32, 32, (px) => {
    px(2, 12, 12, 3, 'rgba(0,0,0,0.2)');
    px(3, 4, 10, 10, '#c9935b');
    px(3, 4, 10, 3, '#dea86f');
    px(7, 4, 2, 10, '#e8d2a6');
  });

  // 告示牌/站牌
  createCanvasSprite(scene, 'prop_sign', 32, 32, (px) => {
    px(7, 10, 2, 5, '#5c3a21');
    px(2, 3, 12, 8, '#2d5885');
    px(3, 4, 10, 6, '#f5deb3');
    px(4, 5, 8, 1, '#5c3a21');
    px(4, 7, 6, 1, '#5c3a21');
  });

  // 校园共享单车停放区（3辆小蓝/小黄单车排排站，64x32）
  createCanvasSprite(scene, 'prop_bike_rack', 64, 32, (px) => {
    px(2, 13, 28, 2, '#b8b0a0'); // 停车白线
    const colors = ['#1e90ff', '#f7c948', '#1e90ff'];
    colors.forEach((col, i) => {
      const ox = 3 + i * 9;
      px(ox, 10, 3, 3, '#2c3e50');
      px(ox + 4, 10, 3, 3, '#2c3e50');
      px(ox + 1, 8, 5, 2, col);
      px(ox + 4, 6, 2, 3, col);
      px(ox + 1, 7, 2, 1, '#2c3e50');
    });
  });

  // 湖心圆形喷泉水花（32x32，还原卫星图西湖三处圆形喷泉！）
  createCanvasSprite(scene, 'prop_fountain', 32, 32, (px) => {
    px(3, 9, 10, 5, 'rgba(200, 240, 255, 0.55)');
    px(5, 10, 6, 3, 'rgba(255, 255, 255, 0.75)');
    px(7, 3, 2, 8, '#e3f6ff');
    px(5, 4, 2, 4, '#ffffff');
    px(9, 4, 2, 4, '#ffffff');
    px(6, 2, 4, 2, '#ffffff');
  });

  // 甲子钟雕塑（国脉西路与鸿雁路交汇处标志性六基石雕塑，48x64）
  createCanvasSprite(scene, 'prop_jiazi_clock', 48, 64, (px) => {
    px(4, 26, 16, 4, 'rgba(0,0,0,0.25)');
    px(5, 22, 14, 5, '#9ea6ad');
    px(7, 19, 10, 4, '#b8c0c7');
    // 六道发散古铜金色立柱
    px(7, 8, 2, 12, '#8c6239');
    px(10, 5, 4, 15, '#b5834a');
    px(15, 8, 2, 12, '#8c6239');
    px(11, 6, 2, 6, '#f7d560');
  });

  // 图书馆室内高大像素书架（64x48）
  createCanvasSprite(scene, 'prop_bookshelf', 64, 48, (px) => {
    px(1, 2, 30, 21, '#5c3a21');
    px(2, 3, 28, 19, '#7a4d2b');
    const shelfYs = [4, 10, 16];
    const bookColors = ['#c94a3d', '#3a7bd5', '#4f9446', '#e6a832', '#8e44ad', '#e67e22'];
    shelfYs.forEach((sy, row) => {
      px(3, sy + 4, 26, 1, '#4a2c1a');
      for (let i = 0; i < 8; i++) {
        const col = bookColors[(i + row * 2) % bookColors.length];
        px(3 + i * 3 + (i > 3 ? 1 : 0), sy, 2, 4, col);
      }
    });
  });

  // 食堂室内暖灯玻璃打饭窗口（96x40）
  createCanvasSprite(scene, 'prop_food_counter', 96, 40, (px) => {
    px(1, 4, 46, 15, '#5c3a21');
    px(2, 5, 44, 13, '#d9cdb8');
    // 顶部玻璃罩与暖黄灯
    px(2, 2, 44, 3, '#8ad0f0');
    px(10, 3, 6, 1, '#fff3b0');
    px(30, 3, 6, 1, '#fff3b0');
    // 铁盘菜品（干锅红、青菜绿、鸡蛋黄、米饭白）
    px(4, 7, 8, 5, '#c94a3d');
    px(14, 7, 8, 5, '#5bb848');
    px(24, 7, 8, 5, '#f4b942');
    px(34, 7, 8, 5, '#ffffff');
  });
}

function buildDormAssets(scene: Phaser.Scene) {
  createCanvasSprite(scene, 'tile_wood_floor', 32, 32, (px) => {
    px(0, 0, 16, 16, '#c79563');
    px(0, 4, 16, 1, '#b07f4f');
    px(0, 12, 16, 1, '#b07f4f');
    px(6, 0, 1, 4, '#b07f4f');
  });
  createCanvasSprite(scene, 'tile_dorm_wall', 32, 32, (px) => {
    px(0, 0, 16, 16, '#f0e6d2');
    px(0, 12, 16, 4, '#c4b49a');
  });
  createCanvasSprite(scene, 'tile_rug', 32, 32, (px) => {
    px(0, 0, 16, 16, '#4876a3');
    px(1, 1, 14, 14, '#5c8fc2');
    px(3, 3, 10, 10, '#f0d8a8');
  });
  createCanvasSprite(scene, 'tile_path', 32, 32, (px) => {
    px(0, 0, 16, 16, '#d9c5a0');
    px(0, 0, 16, 1, '#c4ad86');
  });
  createCanvasSprite(scene, 'prop_bed', 32, 64, (px) => {
    px(1, 2, 14, 28, '#6e4427');
    px(2, 3, 12, 25, '#f5f0e6');
    px(3, 4, 10, 5, '#ffffff');
    px(2, 11, 12, 16, '#4a7fb5');
    px(2, 11, 12, 3, '#6ca1d6');
  });
  createCanvasSprite(scene, 'prop_desk', 64, 32, (px) => {
    px(2, 4, 28, 11, '#8c5a32');
    px(3, 5, 26, 7, '#a87043');
    px(10, 1, 10, 7, '#2d3436');
    px(11, 2, 8, 5, '#74b9ff');
    px(11, 10, 8, 2, '#636e72');
  });
  createCanvasSprite(scene, 'prop_plant', 32, 32, (px) => {
    px(5, 10, 6, 5, '#b85d3b');
    px(4, 4, 8, 6, '#4ca65b');
    px(6, 2, 4, 4, '#67c777');
  });
}

function buildCharacterAndBikeSprites(scene: Phaser.Scene) {
  const drawPerson = (
    key: string,
    shirt: string,
    pants: string,
    hair: string,
    hasGlasses = false,
    onBike = false
  ) => {
    if (scene.textures.exists(key)) return;
    const canvasTex = scene.textures.createCanvas(key, 96, 32);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    for (let frame = 0; frame < 3; frame++) {
      const ox = frame * 16;
      const px = (x: number, y: number, w: number, h: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect((ox + x) * 2, y * 2, w * 2, h * 2);
      };
      const bob = frame === 0 ? 0 : -1;
      px(3, 14, 10, 2, 'rgba(0,0,0,0.25)');
      if (onBike) {
        // 校园共享单车（小蓝车）车轮与车架
        px(2, 11, 4, 4, '#2c3e50');
        px(3, 12, 2, 2, '#bdc3c7');
        px(10, 11, 4, 4, '#2c3e50');
        px(11, 12, 2, 2, '#bdc3c7');
        px(4, 10, 8, 2, '#1e90ff');
        px(10, 8, 2, 3, '#1e90ff');
      }
      // 头发 & 脸
      px(4, 1 + bob, 8, 4, hair);
      px(4, 4 + bob, 8, 4, '#ffd7b5');
      px(5, 5 + bob, 1, 2, '#2d2d2d');
      px(10, 5 + bob, 1, 2, '#2d2d2d');
      if (hasGlasses) {
        px(4, 5 + bob, 3, 2, '#3b5998');
        px(9, 5 + bob, 3, 2, '#3b5998');
      }
      // 衣服
      px(4, 8 + bob, 8, 4, shirt);
      if (!onBike) {
        const leftLegY = frame === 1 ? 11 : 12;
        const rightLegY = frame === 2 ? 11 : 12;
        px(5, leftLegY, 2, 3, pants);
        px(9, rightLegY, 2, 3, pants);
      }
    }
    canvasTex.refresh();
    const tex = scene.textures.get(key);
    tex.add(0, 0, 0, 0, 32, 32);
    tex.add(1, 0, 32, 0, 32, 32);
    tex.add(2, 0, 64, 0, 32, 32);
  };

  drawPerson('char_player', '#3a7bd5', '#34495e', '#2c221e', false, false);
  drawPerson('char_player_bike', '#3a7bd5', '#34495e', '#2c221e', false, true);
  drawPerson('npc_dorm_aunt', '#d96b78', '#4a4a4a', '#4a3728', false);
  drawPerson('npc_chef', '#f5f6fa', '#2f3640', '#3d3d3d', false);
  drawPerson('npc_senior', '#2e8b57', '#2c3e50', '#1e1e1e', true);
  drawPerson('npc_courier', '#e67e22', '#2c3e50', '#2c221e', false);
  // 校园漫步与骑车同学精灵
  drawPerson('student_a', '#e85d75', '#2c3e50', '#2c221e', false, false);
  drawPerson('student_b', '#f0a830', '#34495e', '#3b2618', true, false);
  drawPerson('student_bike', '#26a69a', '#2c3e50', '#1e1e1e', false, true);
}

function buildCatSprites(scene: Phaser.Scene) {
  const palettes: Record<string, { body: string; patch: string; belly: string; ear: string }> = {
    orange: { body: '#e89038', patch: '#c96f1e', belly: '#fff5e6', ear: '#f2a999' },
    calico: { body: '#f7f3eb', patch: '#e08534', belly: '#2d2d2d', ear: '#f2a999' },
    cow: { body: '#f5f5f5', patch: '#2b2d30', belly: '#ffffff', ear: '#f2a999' },
    tabby: { body: '#8f8478', patch: '#4f4841', belly: '#d9d0c5', ear: '#d99b8c' },
    white: { body: '#ffffff', patch: '#e3ecf5', belly: '#f7fbff', ear: '#ffb8c6' },
  };

  for (const [colorKey, pal] of Object.entries(palettes)) {
    const key = `cat_${colorKey}`;
    if (scene.textures.exists(key)) continue;
    const canvasTex = scene.textures.createCanvas(key, 64, 32);
    if (!canvasTex) continue;
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    for (let frame = 0; frame < 2; frame++) {
      const ox = frame * 16;
      const px = (x: number, y: number, w: number, h: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect((ox + x) * 2, y * 2, w * 2, h * 2);
      };
      px(3, 13, 10, 2, 'rgba(0,0,0,0.22)');
      if (frame === 0) {
        px(12, 8, 2, 4, pal.body);
        px(13, 7, 1, 2, pal.patch);
      } else {
        px(12, 9, 3, 2, pal.body);
        px(14, 8, 1, 2, pal.patch);
      }
      px(4, 8, 8, 5, pal.body);
      px(5, 10, 6, 3, pal.belly);
      px(7, 8, 3, 2, pal.patch);
      px(3, 4, 7, 5, pal.body);
      px(3, 4, 2, 2, pal.patch);
      px(3, 2, 2, 2, pal.body);
      px(8, 2, 2, 2, pal.body);
      px(4, 3, 1, 1, pal.ear);
      px(8, 3, 1, 1, pal.ear);
      px(4, 6, 1, 1, '#1e272e');
      px(8, 6, 1, 1, '#1e272e');
      px(6, 7, 1, 1, '#ff9aa2');
      px(4 + frame, 12, 2, 2, pal.belly);
      px(9 - frame, 12, 2, 2, pal.belly);
    }
    canvasTex.refresh();
    const tex = scene.textures.get(key);
    tex.add(0, 0, 0, 0, 32, 32);
    tex.add(1, 0, 32, 0, 32, 32);
  }
}

function buildWaterfowlSprites(scene: Phaser.Scene) {
  const drawSwan = (
    key: string,
    body: string,
    wing: string,
    beak: string,
    beakTip: string
  ) => {
    if (scene.textures.exists(key)) return;
    const canvasTex = scene.textures.createCanvas(key, 64, 32);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    for (let frame = 0; frame < 2; frame++) {
      const ox = frame * 16;
      const px = (x: number, y: number, w: number, h: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect((ox + x) * 2, y * 2, w * 2, h * 2);
      };
      const bob = frame === 0 ? 0 : 1;
      // 水面涟漪
      px(2, 13, 12, 2, 'rgba(220, 245, 255, 0.55)');
      if (frame === 1) px(1, 14, 14, 1, 'rgba(255, 255, 255, 0.4)');
      // 身体与尾羽
      px(4, 9 + bob, 9, 4, body);
      px(3, 8 + bob, 3, 2, body);
      px(5, 9 + bob, 6, 3, wing);
      // 优雅 S 形长颈
      px(10, 5 + bob, 2, 5, body);
      px(11, 3 + bob, 2, 3, body);
      // 头部与眼睛
      px(10, 2 + bob, 3, 2, body);
      px(12, 3 + bob, 1, 1, '#111111');
      // 喙
      px(13, 3 + bob, 2, 1, beak);
      px(14, 3 + bob, 1, 1, beakTip);
    }
    canvasTex.refresh();
    const tex = scene.textures.get(key);
    tex.add(0, 0, 0, 0, 32, 32);
    tex.add(1, 0, 32, 0, 32, 32);
  };

  // 黑鹅（黑天鹅：鲜红喙带小白斑）
  drawSwan('waterfowl_black_swan', '#23272e', '#383e47', '#e63946', '#f8f9fa');
  // 白鹅（白天鹅：纯白羽翼 + 橘红喙）
  drawSwan('waterfowl_white_swan', '#ffffff', '#e2ebf2', '#f39c12', '#2c3e50');

  // 湖边小鸭子（绿头鸭/花鸭，2 帧划水动画）
  const duckKey = 'waterfowl_duck';
  if (!scene.textures.exists(duckKey)) {
    const canvasTex = scene.textures.createCanvas(duckKey, 64, 32);
    if (canvasTex) {
      const ctx = canvasTex.getContext();
      ctx.imageSmoothingEnabled = false;
      for (let frame = 0; frame < 2; frame++) {
        const ox = frame * 16;
        const px = (x: number, y: number, w: number, h: number, color: string) => {
          ctx.fillStyle = color;
          ctx.fillRect((ox + x) * 2, y * 2, w * 2, h * 2);
        };
        const bob = frame === 0 ? 0 : 1;
        // 水波
        px(3, 13, 10, 1, 'rgba(220, 245, 255, 0.55)');
        // 棕灰身体 + 白颈环
        px(4, 9 + bob, 7, 4, '#a68663');
        px(5, 10 + bob, 4, 2, '#7d6245');
        px(9, 8 + bob, 2, 1, '#ffffff');
        // 绿头 + 眼睛 + 黄扁嘴
        px(9, 6 + bob, 3, 2, '#2d7a4d');
        px(11, 6 + bob, 1, 1, '#111111');
        px(12, 7 + bob, 2, 1, '#f7c948');
      }
      canvasTex.refresh();
      const tex = scene.textures.get(duckKey);
      tex.add(0, 0, 0, 0, 32, 32);
      tex.add(1, 0, 32, 0, 32, 32);
    }
  }
}

function buildParticles(scene: Phaser.Scene) {
  createCanvasSprite(scene, 'particle_ginkgo', 12, 12, (px) => {
    px(1, 2, 3, 2, '#f5c23b');
    px(2, 1, 2, 3, '#fae06b');
    px(3, 4, 1, 1, '#c97b18');
  });
  createCanvasSprite(scene, 'particle_sakura', 12, 12, (px) => {
    px(1, 2, 3, 2, '#ffb7c5');
    px(2, 1, 2, 3, '#ffd6e0');
    px(3, 3, 1, 1, '#ff8fa3');
  });
  createCanvasSprite(scene, 'particle_rain', 8, 16, (px) => {
    px(2, 0, 1, 4, '#a6d8f5');
    px(1, 4, 1, 4, '#d9f0ff');
  });
  createCanvasSprite(scene, 'particle_snow', 10, 10, (px) => {
    px(2, 1, 2, 4, '#ffffff');
    px(1, 2, 4, 2, '#e8f4fc');
  });
  createCanvasSprite(scene, 'particle_heart', 16, 16, (px) => {
    px(1, 2, 2, 2, '#ff5e7e');
    px(5, 2, 2, 2, '#ff5e7e');
    px(1, 3, 6, 2, '#ff5e7e');
    px(2, 5, 4, 1, '#ff5e7e');
    px(3, 6, 2, 1, '#ff5e7e');
  });
}
