import { T } from '../assets/tilesetBuilder';

export interface MapLabel {
  text: string;
  x: number; // tile x
  y: number; // tile y
  size?: 'lg' | 'md' | 'sm';
  color?: string;
}

export interface MapProp {
  texture: string;
  x: number; // tile x
  y: number; // tile y
  originY?: number;
  displayW?: number; // 精确按 1:1 真实地块比例控制显示宽度（像素）
  displayH?: number; // 精确按 1:1 真实地块比例控制显示高度（像素）
  isLamp?: boolean;
  isStarTower?: boolean;
  collidable?: boolean;
  depthOffset?: number;
}

export interface MapInteractable {
  id: string;
  x: number;
  y: number;
  radius?: number;
  prompt: string;
  type:
    | 'enter_dorm'
    | 'shop_canteen'
    | 'study_teach'
    | 'study_library'
    | 'study_pub'
    | 'run_playground'
    | 'parcel_station'
    | 'bupt_tower'
    | 'jiazi_clock'
    | 'south_gate'
    | 'west_gate'
    | 'npc';
  npcKey?: string;
  npcName?: string;
  npcEmoji?: string;
  npcLines?: string[];
}

export interface MinimapBuilding {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  label?: string;
  circle?: boolean;
}

export interface ShaheFullMapData {
  width: number;
  height: number;
  /** 未来接入 LimeZu / Tiled 地图时可直接指向导出的 JSON */
  tiledJsonUrl?: string;
  groundLayer: number[][];
  buildingLayer: number[][]; // -1 表示空
  collisions: boolean[][];
  labels: MapLabel[];
  props: MapProp[];
  interactables: MapInteractable[];
  minimapBuildings: MinimapBuilding[];
}

export const SHAHE_WIDTH = 160;
export const SHAHE_HEIGHT = 124;

export function buildShaheFullMap(): ShaheFullMapData {
  const W = SHAHE_WIDTH;
  const H = SHAHE_HEIGHT;

  const groundLayer: number[][] = [];
  const buildingLayer: number[][] = [];
  const collisions: boolean[][] = [];
  const labels: MapLabel[] = [];
  const props: MapProp[] = [];
  const minimapBuildings: MinimapBuilding[] = [];

  for (let y = 0; y < H; y++) {
    const gRow: number[] = [];
    const bRow: number[] = [];
    const cRow: boolean[] = [];
    for (let x = 0; x < W; x++) {
      const h = (x * 41 + y * 29) % 23;
      let g: number = T.GRASS_0;
      if (h === 1 || h === 9) g = T.GRASS_1;
      else if (h === 4) g = T.GRASS_FLOWER;
      else if (h === 13) g = T.GRASS_LEAF;
      gRow.push(g);
      bRow.push(-1);
      // 校园边界外不可通行
      cRow.push(x <= 5 || x >= W - 4 || y <= 10 || y >= H - 5);
    }
    groundLayer.push(gRow);
    buildingLayer.push(bRow);
    collisions.push(cRow);
  }

  const setGround = (x: number, y: number, tile: number, collide?: boolean) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    groundLayer[y][x] = tile;
    if (collide !== undefined) collisions[y][x] = collide;
  };

  const fillGround = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    tile: number,
    collide?: boolean
  ) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        setGround(x, y, tile, collide);
      }
    }
  };

  // 绘制带立体墙面、屋顶和大门的真实建筑块
  const addBuilding = (
    x: number,
    y: number,
    w: number,
    h: number,
    roofTile: number,
    wallTile: number,
    colorForMinimap: string,
    label?: string,
    doorOffsetX?: number
  ) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const tx = x + dx;
        const ty = y + dy;
        if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
        let tile = roofTile;
        if (dy === h - 1) {
          tile = doorOffsetX !== undefined && dx === doorOffsetX ? T.DOOR : wallTile;
        } else if (dy === h - 2 && h >= 5) {
          tile = wallTile;
        }
        buildingLayer[ty][tx] = tile;
        collisions[ty][tx] = true;
      }
    }
    minimapBuildings.push({ x, y, w, h, color: colorForMinimap, label });
    if (label) {
      labels.push({ text: label, x: x + w / 2, y: y + Math.max(1, h / 2 - 0.5), size: 'sm' });
    }
  };

  // =========================================================================
  // 1. 校园边界红线围墙（还原参考图中的紫红色校园边界）
  // =========================================================================
  fillGround(6, 11, 50, 11, T.FENCE, true);
  fillGround(50, 15, 134, 15, T.FENCE, true);
  fillGround(134, 21, 155, 21, T.FENCE, true);
  fillGround(155, 21, 155, 113, T.FENCE, true);
  fillGround(6, 11, 6, 49, T.FENCE, true);
  fillGround(6, 56, 6, 113, T.FENCE, true);
  fillGround(6, 113, 155, 113, T.FENCE, true);

  // =========================================================================
  // 2. 1:1 真实主干道路网（鸿雁路、国脉路、国脉西路、东侧路、高教园三街、南丰路）
  // =========================================================================
  // 外围南丰路 & 高教园三街（仅作视觉边界呈现）
  fillGround(1, 0, 5, H - 1, T.ASPHALT_V);
  fillGround(0, 115, W - 1, 119, T.ASPHALT_H);

  // 鸿雁路（东西主干道：盲道人行道 + 立体路缘石 + 双车道沥青 + 暖黄虚线 + 井盖）
  fillGround(6, 49, 154, 49, T.SIDEWALK_TACTILE_H, false);
  fillGround(6, 50, 154, 50, T.CURB_N, false);
  fillGround(6, 51, 154, 51, T.ASPHALT_PLAIN, false);
  fillGround(6, 52, 154, 52, T.ASPHALT_H, false);
  fillGround(6, 53, 154, 53, T.ASPHALT_PLAIN, false);
  fillGround(6, 54, 154, 54, T.CURB_S, false);
  fillGround(6, 55, 154, 55, T.SIDEWALK_TACTILE_H, false);

  // 国脉西路（南北主干道：盲道人行道 + 立体路缘石 + 暖黄虚线）
  fillGround(51, 16, 51, 114, T.SIDEWALK_TACTILE_V, false);
  fillGround(52, 16, 52, 114, T.CURB_W, false);
  fillGround(53, 16, 53, 114, T.ASPHALT_V, false);
  fillGround(54, 16, 54, 114, T.ASPHALT_PLAIN, false);
  fillGround(55, 16, 55, 114, T.CURB_E, false);
  fillGround(56, 16, 56, 114, T.SIDEWALK_TACTILE_V, false);

  // 国脉路（中轴大道：宽敞盲道人行道 + 立体路缘石 + 双车道 + 中轴暖黄虚线）
  fillGround(97, 17, 97, 112, T.SIDEWALK_TACTILE_V, false);
  fillGround(98, 17, 98, 112, T.CURB_W, false);
  fillGround(99, 17, 99, 112, T.ASPHALT_PLAIN, false);
  fillGround(100, 17, 100, 112, T.ASPHALT_V, false);
  fillGround(101, 17, 101, 112, T.ASPHALT_PLAIN, false);
  fillGround(102, 17, 102, 112, T.CURB_E, false);
  fillGround(103, 17, 103, 112, T.SIDEWALK_TACTILE_V, false);

  // 东侧南北路（x: 130..133）
  fillGround(129, 22, 129, 114, T.SIDEWALK_TACTILE_V, false);
  fillGround(130, 22, 130, 114, T.CURB_W, false);
  fillGround(131, 22, 131, 114, T.ASPHALT_V, false);
  fillGround(132, 22, 132, 114, T.ASPHALT_PLAIN, false);
  fillGround(133, 22, 133, 114, T.CURB_E, false);
  fillGround(134, 22, 134, 114, T.SIDEWALK_TACTILE_V, false);

  // 十字路口纯沥青过渡 + 真实白色人行横道斑马线 + 黄黑减速带 + 铸铁井盖
  fillGround(52, 50, 55, 54, T.ASPHALT_PLAIN, false);
  fillGround(98, 50, 102, 54, T.ASPHALT_PLAIN, false);
  fillGround(130, 50, 133, 54, T.ASPHALT_PLAIN, false);
  // 国脉路 × 鸿雁路 十字路口斑马线
  fillGround(98, 49, 102, 49, T.CROSSWALK_V, false);
  fillGround(98, 55, 102, 55, T.CROSSWALK_V, false);
  fillGround(97, 50, 97, 54, T.CROSSWALK_H, false);
  fillGround(103, 50, 103, 54, T.CROSSWALK_H, false);
  // 路口前后黄黑橡胶减速带（极具高校校园道路真实感！）
  fillGround(99, 46, 101, 46, T.SPEED_BUMP_V, false);
  fillGround(99, 58, 101, 58, T.SPEED_BUMP_V, false);
  fillGround(99, 106, 101, 106, T.SPEED_BUMP_V, false);
  fillGround(93, 51, 93, 53, T.SPEED_BUMP_H, false);
  fillGround(107, 51, 107, 53, T.SPEED_BUMP_H, false);
  // 路面随机点缀铸铁井盖
  for (const [mx, my] of [[72, 51], [116, 53], [36, 51], [99, 72], [101, 90], [54, 66], [132, 78]]) {
    setGround(mx, my, T.ASPHALT_MANHOLE, false);
  }

  // 国脉西路 × 鸿雁路 十字路口斑马线
  fillGround(52, 49, 55, 49, T.CROSSWALK_V, false);
  fillGround(52, 55, 55, 55, T.CROSSWALK_V, false);
  fillGround(51, 50, 51, 54, T.CROSSWALK_H, false);
  fillGround(56, 50, 56, 54, T.CROSSWALK_H, false);
  // 东侧学院路 × 鸿雁路 十字路口斑马线
  fillGround(130, 49, 133, 49, T.CROSSWALK_V, false);
  fillGround(130, 55, 133, 55, T.CROSSWALK_V, false);

  // 甲子钟雕塑（精准还原至国脉路与鸿雁路交汇处西北角！）
  props.push({ texture: 'prop_jiazi_clock', x: 96, y: 48, originY: 0.82, collidable: true });
  labels.push({ text: '甲子钟', x: 96, y: 46, size: 'sm', color: '#ffeaa7' });

  // 四个校门开口
  fillGround(6, 50, 6, 54, T.PLAZA_TILE, false); // 西门
  fillGround(52, 113, 55, 114, T.PLAZA_TILE, false); // 西南门
  fillGround(130, 113, 133, 114, T.PLAZA_TILE, false); // 东南门

  // 道路名称标识
  labels.push({ text: '鸿 雁 路', x: 76, y: 52, size: 'md', color: '#fff3b0' });
  labels.push({ text: '鸿 雁 路', x: 118, y: 52, size: 'md', color: '#fff3b0' });
  labels.push({ text: '国 脉 路', x: 100, y: 66, size: 'md', color: '#fff3b0' });
  labels.push({ text: '国 脉 路', x: 100, y: 98, size: 'md', color: '#fff3b0' });
  labels.push({ text: '国 脉 西 路', x: 53.5, y: 74, size: 'sm', color: '#fff3b0' });

  // =========================================================================
  // 3. 西北区：标志性蓝色体育场 (x: 24..49, y: 13..47)
  // =========================================================================
  fillGround(25, 14, 49, 46, T.SIDEWALK, false);
  // 蓝色塑胶跑道外圈
  fillGround(26, 15, 45, 41, T.TRACK_BLUE, false);
  // 足球场绿茵内场
  fillGround(30, 19, 41, 37, T.FIELD_GREEN, false);
  // 中场白线
  fillGround(30, 28, 41, 28, T.FIELD_LINE, false);
  // 东侧看台
  fillGround(46, 18, 48, 38, T.STANDS, true);
  // 南侧篮球场/网球场
  fillGround(26, 43, 45, 46, T.COURT_BLUE, false);
  minimapBuildings.push({ x: 26, y: 15, w: 20, h: 27, color: '#3b6ea5', label: '体育场' });
  labels.push({ text: '沙河体育场', x: 35.5, y: 26, size: 'lg', color: '#ffffff' });

  // =========================================================================
  // 4. 学生公寓雁北园 (x: 57..74, y: 17..47) — 换装真实红砖灰白太阳能板像素公寓楼！
  // =========================================================================
  fillGround(57, 17, 74, 47, T.SIDEWALK, false);
  fillGround(60, 22, 70, 29, T.GRASS_0, false);
  fillGround(60, 35, 70, 41, T.GRASS_0, false);
  // 3 栋正面主楼改用高精度真实像素宿舍楼精灵 + 严格 1:1 比例 (11.5x5.4 格，楼间距宽敞清晰！)
  const placeRealDorm = (cx: number, cy: number, label: string, x1: number, y1: number, x2: number, y2: number) => {
    const wTiles = x2 - x1 + 1;
    const hTiles = y2 - y1 + 1;
    props.push({
      texture: 'real_shahe_dorm_block',
      x: cx,
      y: cy,
      originY: 0.62,
      displayW: wTiles * 32,
      displayH: Math.round(hTiles * 32 * 1.15),
      depthOffset: 20,
    });
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        collisions[y][x] = true;
      }
    }
    minimapBuildings.push({ x: x1, y: y1, w: wTiles, h: hTiles, color: '#b5564c', label });
    labels.push({ text: label, x: cx, y: y1 - 0.5, size: 'sm' });
  };
  placeRealDorm(64.5, 20, '雁北3/6号楼', 59, 17, 70, 22);
  placeRealDorm(64.5, 32, '雁北2号楼(B)', 59, 29, 70, 34);
  placeRealDorm(64.5, 44, '雁北1号楼(A)', 59, 41, 70, 46);
  // 东侧配楼
  addBuilding(71, 18, 3, 10, T.ROOF_BEIGE, T.WALL_DORM, '#d4bfa0', '5号楼');
  addBuilding(71, 34, 3, 12, T.ROOF_BEIGE, T.WALL_DORM, '#d4bfa0', '4号楼');
  props.push({ texture: 'prop_green_tree', x: 65, y: 25, originY: 0.8, collidable: true });
  props.push({ texture: 'prop_green_tree', x: 65, y: 38, originY: 0.8, collidable: true });

  // =========================================================================
  // 5. 正中北区：二维码广场、综合办公楼、风味/教工餐厅、学生活动中心、41米北邮星塔
  // =========================================================================
  fillGround(76, 17, 96, 47, T.PLAZA_TILE, false);
  fillGround(83, 27, 89, 32, T.QR_PLAZA, false);
  labels.push({ text: '二维码广场', x: 86, y: 29.5, size: 'sm', color: '#ffeaa7' });

  // 41 米“北邮星”纪念塔（高精度 PNG + 夜晚青蓝星环光晕，屹立于综合办公楼正北广场）
  props.push({
    texture: 'real_shahe_star_tower',
    x: 95,
    y: 17.5,
    originY: 0.9,
    displayW: 112,
    displayH: 176,
    isStarTower: true,
    collidable: true,
    depthOffset: 20,
  });
  labels.push({ text: '北邮星塔 (41m)', x: 95, y: 13.5, size: 'sm', color: '#a6e3ff' });

  // 辅助函数：按精确地块格数放置定制高清像素建筑
  const placeCustomBuilding = (
    texture: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    label?: string,
    labelOffsetY = -0.5,
    heightScale = 1.05
  ) => {
    const wTiles = x2 - x1 + 1;
    const hTiles = y2 - y1 + 1;
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    props.push({
      texture,
      x: cx,
      y: cy,
      originY: 0.54,
      displayW: wTiles * 32,
      displayH: Math.round(hTiles * 32 * heightScale),
      depthOffset: 40,
    });
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        collisions[y][x] = true;
      }
    }
    minimapBuildings.push({ x: x1, y: y1, w: wTiles, h: hTiles, color, label });
    if (label) {
      labels.push({ text: label, x: cx, y: y1 + labelOffsetY, size: 'sm', color: '#fff8dc' });
    }
  };

  // 西北：风味餐厅（专属红砖深黑+太阳能屋顶餐饮楼，不再误用南区“学生餐厅”牌子）
  placeCustomBuilding('custom_north_canteen', 77, 19, 84, 26, '#a84a40', '风味餐厅');
  // 东北：综合办公楼（红砖深黑行政楼）
  placeCustomBuilding('real_shahe_admin', 87, 19, 95, 26, '#8c3b32', '综合办公楼');
  // 西南：教工餐厅/库迪/肯德基（专属综合区餐饮楼立面）
  placeCustomBuilding('custom_north_canteen', 77, 33, 83, 44, '#a84a40', '教工餐厅/库迪', -0.4, 1.0);
  // 东南：学生活动中心
  placeCustomBuilding('real_shahe_activity_center', 85, 34, 95, 44, '#bf5f54', '学生活动中心');

  // =========================================================================
  // 6. 东北中区：真实切角圆形沙河图书馆（严格 16x16 格比例对齐）
  // =========================================================================
  fillGround(105, 18, 128, 47, T.PLAZA_TILE, false);
  fillGround(119, 35, 128, 46, T.GRASS_0, false);
  for (const [lx, ly] of [[122, 36], [126, 37], [123, 41], [126, 42], [121, 44]]) {
    props.push({ texture: 'prop_green_tree', x: lx, y: ly, originY: 0.8, collidable: true });
  }
  props.push({
    texture: 'real_shahe_library',
    x: 114.5,
    y: 33.5,
    originY: 0.54,
    displayW: 512,
    displayH: 512,
    collidable: false,
    depthOffset: 60,
  });
  for (let y = 25; y <= 41; y++) {
    for (let x = 107; x <= 122; x++) {
      if (x >= 118 && y >= 35) continue;
      const dist = Math.hypot(x - 114.5, y - 33.5);
      if (dist <= 7.4 || (x >= 107 && x <= 116 && y >= 34 && y <= 41)) {
        collisions[y][x] = true;
      }
    }
  }
  minimapBuildings.push({ x: 114, y: 33, w: 14, h: 14, color: '#c4cbd1', label: '图书馆', circle: true });
  labels.push({ text: '沙河图书馆', x: 114, y: 24, size: 'lg', color: '#fff8dc' });

  // =========================================================================
  // 7. 最东北区：网安学院(真实U形半围合) + 数媒学院 + 智能工程
  // =========================================================================
  fillGround(136, 22, 154, 47, T.SIDEWALK, false);
  placeCustomBuilding('custom_cyber_college', 137, 23, 153, 33, '#9e473e', '网络空间安全学院', -0.4, 1.0);
  placeCustomBuilding('real_shahe_admin', 137, 36, 144, 45, '#7a5c54', '数媒学院', -0.4, 1.0);
  placeCustomBuilding('real_shahe_college', 146, 36, 153, 45, '#5c7a99', '智能工程学院', -0.4, 1.0);

  // =========================================================================
  // 8. 西南区：待建运动场 + 学生公寓雁西园 (1-6号楼，含西南角 45° 斜切 6 号楼！)
  // =========================================================================
  fillGround(10, 58, 25, 81, T.CONSTRUCTION, false);
  fillGround(27, 58, 49, 81, T.CONSTRUCTION, false);
  labels.push({ text: '运动场 (待建)', x: 17.5, y: 69, size: 'sm', color: '#d8d0c5' });
  labels.push({ text: '运动场 (待建)', x: 38, y: 69, size: 'md', color: '#d8d0c5' });

  // 学生公寓雁西园（换装真实像素红砖太阳能板公寓楼 + 左下角 45° 斜切 6 号楼）
  fillGround(10, 86, 49, 110, T.SIDEWALK, false);
  fillGround(19, 93, 41, 102, T.GRASS_FLOWER, false);
  fillGround(23, 97, 38, 98, T.PARK_PATH, false);
  addBuilding(12, 87, 8, 5, T.ROOF_SOLAR, T.WALL_DORM, '#c2bdb4', '雁西5号楼');
  placeRealDorm(27.5, 90, '雁西3号楼', 22, 87, 33, 92);
  placeRealDorm(41.5, 90, '雁西1号楼', 36, 87, 47, 92);
  // 标志性西南角 45° 阶梯斜切 6 号楼
  addBuilding(12, 95, 5, 4, T.ROOF_SOLAR, T.WALL_DORM, '#c2bdb4');
  addBuilding(14, 99, 5, 4, T.ROOF_SOLAR, T.WALL_DORM, '#c2bdb4', '雁西6号楼');
  addBuilding(16, 103, 5, 4, T.ROOF_SOLAR, T.WALL_DORM, '#c2bdb4');
  placeRealDorm(28.5, 106.5, '雁西4号楼', 23, 103, 34, 109);
  placeRealDorm(41.5, 106.5, '雁西2号楼', 36, 103, 47, 109);
  labels.push({ text: '学生公寓雁西园', x: 31, y: 97, size: 'md', color: '#fff3b0' });

  // =========================================================================
  // 9. 中南西区：学生公寓雁南园 (S2-S6) — 换装真实像素宿舍楼
  // =========================================================================
  fillGround(57, 58, 74, 111, T.SIDEWALK, false);
  addBuilding(58, 58, 4, 8, T.ROOF_BEIGE, T.WALL_DORM, '#c4ae8e', '信息楼');
  placeRealDorm(68, 61, '雁南S2/S3', 63, 58, 73, 63);
  addBuilding(70, 64, 3, 10, T.ROOF_BEIGE, T.WALL_DORM, '#d4bfa0');
  placeRealDorm(67, 79.5, '雁南4号楼/S5', 61, 76, 72, 82);
  addBuilding(70, 83, 3, 9, T.ROOF_BEIGE, T.WALL_DORM, '#d4bfa0');
  addBuilding(59, 96, 4, 11, T.ROOF_SOLAR, T.WALL_DORM, '#c2bdb4');
  placeRealDorm(66.5, 106, '雁南S6号楼', 61, 103, 72, 109);

  // =========================================================================
  // 10. 正中南区：真实像素公共教学楼(19x16格精准对齐) + 靠国脉路西湖(含3处喷泉!) + 南区学生餐厅
  // =========================================================================
  fillGround(76, 58, 96, 76, T.PLAZA_TILE, false);
  placeCustomBuilding('real_shahe_pub_teaching', 77, 59, 95, 74, '#bf5f54', '公共教学楼 (东/西区 & 礼堂)', -0.5, 1.02);

  // 西侧人工湖（紧贴国脉路西侧！湖西边是大片曲径树林公园，湖心还原卫星图 3 处圆形喷泉！）
  fillGround(76, 77, 96, 94, T.GRASS_0, false);
  fillGround(78, 82, 82, 82, T.PARK_PATH, false);
  fillGround(81, 82, 81, 90, T.PARK_PATH, false);
  fillGround(77, 93, 96, 93, T.PARK_PATH, false);
  for (let y = 80; y <= 91; y++) {
    for (let x = 84; x <= 95; x++) {
      const dx = (x - 90) / 5.4;
      const dy = (y - 85.5) / 5.0;
      const wave = Math.sin(x * 0.55) * 0.14;
      const d = dx * dx + dy * dy + wave;
      if (d < 0.72) {
        setGround(x, y, T.WATER, true);
      } else if (d < 0.94) {
        setGround(x, y, T.WATER_EDGE, true);
      }
    }
  }
  // 卫星图真实细节：西侧人工湖里的三处湖心喷泉水花！
  props.push({ texture: 'prop_fountain', x: 88, y: 84, originY: 0.6 });
  props.push({ texture: 'prop_fountain', x: 91, y: 84, originY: 0.6 });
  props.push({ texture: 'prop_fountain', x: 92, y: 87, originY: 0.6 });
  minimapBuildings.push({ x: 85, y: 81, w: 10, h: 10, color: '#4895bf' });

  // 南区学生餐厅（真实定制高精度像素餐厅 PNG，严格 12x10 格对齐）
  fillGround(76, 95, 96, 111, T.GRASS_0, false);
  fillGround(76, 95, 90, 108, T.SIDEWALK, false);
  placeCustomBuilding('real_shahe_south_canteen', 77, 97, 88, 106, '#bf5f54', '南区学生餐厅', -0.5, 1.0);

  // =========================================================================
  // 11. 正中南东区：真实定制教学实验综合楼 (20x16格精准对齐) + 东侧人工湖 + 曲径公园
  // =========================================================================
  fillGround(104, 58, 128, 76, T.PLAZA_TILE, false);
  placeCustomBuilding('real_shahe_exp_complex', 106, 59, 125, 74, '#5f9649', '教学实验综合楼 (N/S楼)', -0.5, 1.04);

  // 东侧人工湖（按卫星图：紧靠国脉路东侧，与西湖隔路对称！东边是曲径白道花园！）
  fillGround(104, 77, 128, 94, T.GRASS_0, false);
  for (let y = 80; y <= 91; y++) {
    for (let x = 105; x <= 116; x++) {
      const dx = (x - 110.5) / 5.5;
      const dy = (y - 85.5) / 5.0;
      const wave = Math.cos(x * 0.5) * 0.14;
      const d = dx * dx + dy * dy + wave;
      if (d < 0.72) {
        setGround(x, y, T.WATER, true);
      } else if (d < 0.94) {
        setGround(x, y, T.WATER_EDGE, true);
      }
    }
  }
  // 东湖东侧环形白色曲径游步道（严格对应卫星图！）
  fillGround(118, 82, 125, 82, T.PARK_PATH, false);
  fillGround(118, 90, 125, 90, T.PARK_PATH, false);
  fillGround(118, 82, 118, 90, T.PARK_PATH, false);
  fillGround(125, 82, 125, 90, T.PARK_PATH, false);
  fillGround(105, 93, 127, 93, T.PARK_PATH, false);
  minimapBuildings.push({ x: 105, y: 81, w: 11, h: 10, color: '#4895bf' });
  labels.push({ text: '校园人工湖', x: 110.5, y: 85, size: 'sm', color: '#e8f7ff' });

  // =========================================================================
  // 12. 东南区：真实定制 S1/S2/人文/工程实验楼S3 日字形连体大组团 + 信通/电子学院楼
  // =========================================================================
  fillGround(136, 58, 154, 111, T.SIDEWALK, false);
  placeCustomBuilding('real_shahe_s123_complex', 137, 59, 153, 92, '#c9b8a3', 'S1 / S2 / 人文 / 工程实验楼S3', -0.4, 1.0);
  placeCustomBuilding('real_shahe_college', 138, 96, 152, 108, '#5c7a99', '信通 / 电子工程学院楼', -0.4, 1.0);

  // =========================================================================
  // 13. 南门标志性半圆形大广场（还原双道同心圆弧石带）+ 真实弧形像素南门
  // =========================================================================
  for (let y = 104; y <= 118; y++) {
    for (let x = 88; x <= 112; x++) {
      const d = Math.hypot(x - 100, y - 115);
      if (d <= 12) {
        const onArc = (d >= 5.5 && d <= 6.5) || (d >= 9.0 && d <= 10.0);
        const onCenterRoad = x >= 98 && x <= 102;
        if (onCenterRoad) {
          setGround(x, y, T.ASPHALT_PLAIN, false);
        } else if (onArc) {
          setGround(x, y, T.PLAZA_TILE, false);
        } else {
          setGround(x, y, T.SIDEWALK, false);
        }
      }
    }
  }
  // 真实大圆弧双翼北邮沙河南门（大圆弧包裹半圆广场，中间国脉路畅通可穿行）
  props.push({ texture: 'real_shahe_south_gate', x: 100, y: 116, originY: 0.94, collidable: false, depthOffset: -90 });
  // 精准弧形碰撞（仅阻挡左右弧形石墙体，中间半圆广场与国脉路完全可通行）
  const arcWallTiles: [number, number][] = [
    // 左翼弧线（从内侧门柱向外南弯曲）
    [97, 110], [96, 110], [95, 111], [94, 111], [93, 112], [92, 113], [91, 114], [90, 115],
    // 右翼弧线（镜像对称）
    [103, 110], [104, 110], [105, 111], [106, 111], [107, 112], [108, 113], [109, 114], [110, 115],
  ];
  for (const [wx, wy] of arcWallTiles) {
    collisions[wy][wx] = true;
  }
  // 允许玩家在半圆广场内部与南沿自由走动
  for (let y = 113; y <= 117; y++) {
    for (let x = 93; x <= 107; x++) {
      if (!arcWallTiles.some(([wx, wy]) => wx === x && wy === y)) {
        collisions[y][x] = false;
      }
    }
  }

  labels.push({ text: '西南门', x: 53.5, y: 112, size: 'sm', color: '#fff3b0' });
  labels.push({ text: '东南门', x: 131.5, y: 112, size: 'sm', color: '#fff3b0' });
  labels.push({ text: '西门 (往沙河高教园地铁)', x: 12, y: 52, size: 'sm', color: '#fff3b0' });

  // =========================================================================
  // 14. 全校行道树（银杏树 + 常绿树）、路灯、长椅、快递点包裹
  // =========================================================================
  // 鸿雁路两侧金色银杏大道（每棵树根部垫上精致花岗岩树池！）
  for (let x = 14; x <= 148; x += 11) {
    if (Math.abs(x - 53) < 5 || Math.abs(x - 100) < 6 || Math.abs(x - 131) < 5) continue;
    props.push({ texture: 'prop_tree_pit', x, y: 48, originY: 0.5, depthOffset: -50 });
    props.push({ texture: 'prop_ginkgo_tree', x, y: 48, originY: 0.8, collidable: false });
    props.push({ texture: 'prop_tree_pit', x: x + 4, y: 56, originY: 0.5, depthOffset: -50 });
    props.push({ texture: 'prop_ginkgo_tree', x: x + 4, y: 56, originY: 0.8, collidable: false });
  }
  // 国脉路两侧银杏树池与路灯（精准避开斑马线区域）
  for (let y = 24; y <= 104; y += 12) {
    if (Math.abs(y - 52) < 7) continue;
    props.push({ texture: 'prop_tree_pit', x: 96, y, originY: 0.5, depthOffset: -50 });
    props.push({ texture: 'prop_ginkgo_tree', x: 96, y, originY: 0.8, collidable: false });
    props.push({ texture: 'prop_tree_pit', x: 104, y, originY: 0.5, depthOffset: -50 });
    props.push({ texture: 'prop_ginkgo_tree', x: 104, y, originY: 0.8, collidable: false });
    props.push({ texture: 'prop_lamp', x: 96, y: y + 4, originY: 0.8, isLamp: true });
    props.push({ texture: 'prop_lamp', x: 104, y: y + 4, originY: 0.8, isLamp: true });
  }
  // 鸿雁路 & 国脉西路路灯（避开路口斑马线）
  for (let x = 20; x <= 140; x += 20) {
    if (Math.abs(x - 53) < 5 || Math.abs(x - 100) < 6 || Math.abs(x - 131) < 5) continue;
    props.push({ texture: 'prop_lamp', x, y: 48, originY: 0.8, isLamp: true });
  }
  for (let y = 25; y <= 105; y += 20) {
    if (Math.abs(y - 52) < 6) continue;
    props.push({ texture: 'prop_lamp', x: 50, y, originY: 0.8, isLamp: true });
  }

  // 人工湖畔绿树与长椅
  for (const [tx, ty] of [
    [78, 78], [93, 78], [78, 92], [93, 92],
    [107, 78], [124, 78], [107, 92], [124, 92],
    [108, 100], [116, 103], [123, 99], [112, 108], [121, 107],
  ]) {
    props.push({ texture: 'prop_green_tree', x: tx, y: ty, originY: 0.8, collidable: true });
  }
  props.push({ texture: 'prop_bench', x: 82, y: 94, originY: 0.6, collidable: true });
  props.push({ texture: 'prop_bench', x: 112, y: 94, originY: 0.6, collidable: true });
  props.push({ texture: 'prop_bench', x: 86, y: 34, originY: 0.6, collidable: false });

  // 雁南园信息楼旁菜鸟驿站包裹堆 & 全校共享单车停放区
  props.push({ texture: 'prop_parcel', x: 59, y: 67, originY: 0.6, collidable: true });
  props.push({ texture: 'prop_parcel', x: 60, y: 67, originY: 0.6, collidable: true });
  props.push({ texture: 'prop_sign', x: 48, y: 40, originY: 0.7, collidable: true });
  // 宿舍楼下、图书馆与教学楼旁的校园共享单车停放区
  for (const [bx, by] of [
    [68, 48], [108, 46], [82, 76], [110, 76], [58, 56], [94, 108],
  ]) {
    props.push({ texture: 'prop_bike_rack', x: bx, y: by, originY: 0.7, collidable: false });
  }

  // =========================================================================
  // 15. 全校交互点与校园 NPC
  // =========================================================================
  const interactables: MapInteractable[] = [
    {
      id: 'door_yanbei_1',
      x: 64,
      y: 47,
      prompt: '按 [E] 进入雁北园 1号楼(A) 宿舍',
      type: 'enter_dorm',
    },
    {
      id: 'door_flavor_canteen',
      x: 80,
      y: 29,
      prompt: '按 [E] 进入风味餐厅 / 小卖部',
      type: 'shop_canteen',
    },
    {
      id: 'door_staff_canteen',
      x: 80,
      y: 45,
      prompt: '按 [E] 进入教工餐厅买饭/猫条',
      type: 'shop_canteen',
    },
    {
      id: 'door_south_canteen',
      x: 84,
      y: 106,
      prompt: '按 [E] 进入南区学生餐厅',
      type: 'shop_canteen',
    },
    {
      id: 'door_library',
      x: 116,
      y: 43,
      radius: 76,
      prompt: '按 [E] 进入沙河圆形图书馆学习',
      type: 'study_library',
    },
    {
      id: 'door_pub_teach',
      x: 88,
      y: 76,
      prompt: '按 [E] 进入公共教学楼上课自习',
      type: 'study_pub',
    },
    {
      id: 'door_exp_s',
      x: 115,
      y: 76,
      prompt: '按 [E] 进入教学实验综合楼(S楼)做实验/刷题',
      type: 'study_teach',
    },
    {
      id: 'sign_stadium',
      x: 48,
      y: 40,
      radius: 70,
      prompt: '按 [E] 在沙河蓝色体育场参加校园跑',
      type: 'run_playground',
    },
    {
      id: 'parcel_yannan',
      x: 59,
      y: 67,
      prompt: '按 [E] 在雁南园信息楼快递点拆每日盲盒',
      type: 'parcel_station',
    },
    {
      id: 'bupt_tower',
      x: 95,
      y: 18,
      radius: 68,
      prompt: '按 [E] 瞻仰 41 米地标 · 北邮星纪念塔',
      type: 'bupt_tower',
    },
    {
      id: 'jiazi_clock_inter',
      x: 96,
      y: 48,
      radius: 64,
      prompt: '按 [E] 瞻仰国脉路×鸿雁路雕塑 · 甲子钟',
      type: 'jiazi_clock',
    },
    {
      id: 'south_gate_inter',
      x: 100,
      y: 112,
      radius: 80,
      prompt: '按 [E] 查看南门校训与西土城校车时刻表',
      type: 'south_gate',
    },
    {
      id: 'west_gate_inter',
      x: 8,
      y: 52,
      radius: 70,
      prompt: '按 [E] 查看西门方向（往昌平线沙河高教园地铁站）',
      type: 'west_gate',
    },
    // NPC 分布
    {
      id: 'npc_dorm_aunt',
      x: 61,
      y: 48,
      prompt: '按 [E] 与雁北园宿管阿姨聊天',
      type: 'npc',
      npcKey: 'npc_dorm_aunt',
      npcName: '雁北园宿管阿姨',
      npcEmoji: '👩',
      npcLines: [
        '沙河校区这么大，出门记得按 [B] 键扫辆校园共享单车，骑车逛国脉路和鸿雁路可快了！',
        '晚上十一点后风大，凌晨两点前记得回雁北园 1 号楼睡觉存档哦。',
      ],
    },
    {
      id: 'npc_chef',
      x: 82,
      y: 30,
      prompt: '按 [E] 与风味餐厅师傅聊天',
      type: 'npc',
      npcKey: 'npc_chef',
      npcName: '风味餐厅师傅',
      npcEmoji: '👨‍🍳',
      npcLines: [
        '风味餐厅、教工餐厅和南区学生餐厅都开着呢，饿了随时来份干锅回精力！',
        '二维码广场那只叫“奶茶”的三花猫天天准点蹲在门口等投喂~',
      ],
    },
    {
      id: 'npc_senior',
      x: 112,
      y: 45,
      prompt: '按 [E] 与图书馆学霸聊天',
      type: 'npc',
      npcKey: 'npc_senior',
      npcName: '信通院卷王学长',
      npcEmoji: '🧑‍💻',
      npcLines: [
        '咱们沙河这个圆形大图书馆和东配楼可太气派了！在这里学习效率最高。',
        '顺着国脉路往南走，穿过东西两个人工湖就能直达半圆形南门大广场，傍晚看夕阳绝美！',
      ],
    },
    {
      id: 'npc_courier',
      x: 58,
      y: 68,
      prompt: '按 [E] 与雁南园快递小哥聊天',
      type: 'npc',
      npcKey: 'npc_courier',
      npcName: '快递点小哥',
      npcEmoji: '📦',
      npcLines: [
        '雁南园信息楼这边每天可以免费领一次校园惊喜盲盒，快去旁边包裹堆按 [E] 试试手气！',
        '西南边是雁西园 1-6 号楼，东边是智慧教学楼和工程实验楼，按 [M] 可以打开全校小地图。',
      ],
    },
  ];

  return {
    width: W,
    height: H,
    groundLayer,
    buildingLayer,
    collisions,
    labels,
    props,
    interactables,
    minimapBuildings,
  };
}
