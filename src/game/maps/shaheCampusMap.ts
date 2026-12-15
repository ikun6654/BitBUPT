import { TileMapData, BuildingSpec, PropSpec, InteractableSpec } from './mapTypes';

export function buildShaheCampusMap(): TileMapData {
  const width = 52;
  const height = 38;

  // 1. 初始化草地背景
  const ground: string[][] = [];
  const collisions: boolean[][] = [];
  for (let y = 0; y < height; y++) {
    const row: string[] = [];
    const colRow: boolean[] = [];
    for (let x = 0; x < width; x++) {
      // 伪随机草地花纹
      const hash = (x * 37 + y * 17) % 19;
      let tile = 'tile_grass_0';
      if (hash === 0 || hash === 7) tile = 'tile_grass_flower';
      else if (hash === 3 || hash === 11) tile = 'tile_grass_leaf';
      row.push(tile);
      // 地图四周边界不可通行
      colRow.push(x === 0 || y === 0 || x === width - 1 || y === height - 1);
    }
    ground.push(row);
    collisions.push(colRow);
  }

  const paintRect = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    tile: string,
    collide = false
  ) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        if (y >= 0 && y < height && x >= 0 && x < width) {
          ground[y][x] = tile;
          if (collide) collisions[y][x] = true;
        }
      }
    }
  };

  // 2. 绘制校园主干道（南北中轴路 + 东西银杏大道 + 各建筑支路）
  // 南北中轴路
  paintRect(24, 10, 27, 35, 'tile_path');
  // 东西银杏大道
  paintRect(4, 15, 47, 17, 'tile_path_leaf');
  // 宿舍/食堂前小路
  paintRect(8, 10, 27, 11, 'tile_path');
  // 教学楼 & 图书馆连接路
  paintRect(9, 28, 42, 29, 'tile_path');
  paintRect(10, 17, 12, 29, 'tile_path');
  paintRect(39, 17, 41, 29, 'tile_path');
  // 操场支路
  paintRect(35, 11, 36, 15, 'tile_path');

  // 3. 沙河体育场（右上角）
  paintRect(37, 4, 48, 13, 'tile_track', false);
  paintRect(39, 6, 46, 11, 'tile_field', false);

  // 4. 校园水景小湖（银杏大道下方中央）+ 木桥
  paintRect(21, 19, 30, 22, 'tile_water', true);
  // 居中木桥穿过水景
  for (let y = 19; y <= 22; y++) {
    ground[y][25] = 'tile_bridge';
    ground[y][26] = 'tile_bridge';
    collisions[y][25] = false;
    collisions[y][26] = false;
  }

  // 5. 建筑列表
  const buildings: BuildingSpec[] = [
    {
      id: 'dorm',
      label: '雁北园宿舍',
      x: 6,
      y: 4,
      w: 8,
      h: 5,
      roofTile: 'tile_roof_red',
      doorOffsetX: 4,
    },
    {
      id: 'canteen',
      label: '沙河学生食堂',
      x: 22,
      y: 4,
      w: 8,
      h: 5,
      roofTile: 'tile_roof_red',
      doorOffsetX: 4,
    },
    {
      id: 'teach',
      label: '教学实验综合楼 (S/N)',
      x: 6,
      y: 22,
      w: 10,
      h: 5,
      roofTile: 'tile_roof_blue',
      doorOffsetX: 5,
    },
    {
      id: 'library',
      label: '沙河图书馆',
      x: 35,
      y: 21,
      w: 10,
      h: 5,
      roofTile: 'tile_roof_blue',
      doorOffsetX: 5,
    },
  ];

  // 建筑碰撞区域
  for (const b of buildings) {
    for (let y = b.y; y < b.y + b.h; y++) {
      for (let x = b.x; x < b.x + b.w; x++) {
        collisions[y][x] = true;
      }
    }
  }

  // 6. 装饰物件（银杏树、松树、路灯、长椅、校训石、快递包裹）
  const props: PropSpec[] = [
    // 银杏大道两侧标志性银杏树
    { texture: 'prop_ginkgo_tree', x: 6, y: 14, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 14, y: 14, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 19, y: 14, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 32, y: 14, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 44, y: 14, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 17, y: 18, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 34, y: 18, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 47, y: 20, collidable: true },
    { texture: 'prop_ginkgo_tree', x: 3, y: 20, collidable: true },
    // 四周松树点缀
    { texture: 'prop_pine_tree', x: 3, y: 5, collidable: true },
    { texture: 'prop_pine_tree', x: 17, y: 5, collidable: true },
    { texture: 'prop_pine_tree', x: 33, y: 5, collidable: true },
    { texture: 'prop_pine_tree', x: 48, y: 28, collidable: true },
    { texture: 'prop_pine_tree', x: 4, y: 31, collidable: true },
    { texture: 'prop_pine_tree', x: 18, y: 33, collidable: true },
    { texture: 'prop_pine_tree', x: 35, y: 33, collidable: true },
    // 路灯（夜晚自动发出暖黄光晕）
    { texture: 'prop_lamp', x: 12, y: 14, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 23, y: 14, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 28, y: 14, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 37, y: 14, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 23, y: 24, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 28, y: 24, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 23, y: 32, collidable: false, isLamp: true },
    { texture: 'prop_lamp', x: 28, y: 32, collidable: false, isLamp: true },
    // 长椅
    { texture: 'prop_bench', x: 19, y: 24, collidable: true },
    { texture: 'prop_bench', x: 32, y: 24, collidable: true },
    { texture: 'prop_bench', x: 36, y: 11, collidable: true },
    // 校训石（南门广场）
    { texture: 'prop_motto_stone', x: 21, y: 33, collidable: true },
    // 菜鸟驿站快递包裹
    { texture: 'prop_parcel', x: 30, y: 32, collidable: true },
    { texture: 'prop_parcel', x: 31, y: 33, collidable: true },
    // 操场告示牌 & 校车站牌
    { texture: 'prop_sign', x: 36, y: 9, collidable: true },
    { texture: 'prop_sign', x: 29, y: 35, collidable: true },
  ];

  for (const p of props) {
    if (p.collidable && p.y >= 0 && p.y < height && p.x >= 0 && p.x < width) {
      collisions[p.y][p.x] = true;
    }
  }

  // 7. 交互点与 NPC
  const interactables: InteractableSpec[] = [
    {
      id: 'door_dorm',
      x: 10,
      y: 9,
      prompt: '按 [E] 进入雁北园宿舍',
      type: 'enter_dorm',
    },
    {
      id: 'door_canteen',
      x: 26,
      y: 9,
      prompt: '按 [E] 进入沙河食堂 / 小卖部',
      type: 'shop_canteen',
    },
    {
      id: 'door_teach',
      x: 11,
      y: 27,
      prompt: '按 [E] 进入教学实验综合楼自习',
      type: 'study_teach',
    },
    {
      id: 'door_library',
      x: 40,
      y: 26,
      prompt: '按 [E] 进入沙河图书馆学习',
      type: 'study_library',
    },
    {
      id: 'sign_playground',
      x: 36,
      y: 9,
      prompt: '按 [E] 参加沙河体育场校园跑',
      type: 'run_playground',
    },
    {
      id: 'parcel_box',
      x: 30,
      y: 32,
      prompt: '按 [E] 领取菜鸟驿站每日盲盒',
      type: 'parcel_station',
    },
    {
      id: 'motto_stone',
      x: 21,
      y: 33,
      prompt: '按 [E] 瞻仰北邮校训石',
      type: 'motto_stone',
    },
    {
      id: 'shuttle_bus',
      x: 29,
      y: 35,
      prompt: '按 [E] 查看沙河-西土城校车时刻表',
      type: 'shuttle_bus',
    },
    // NPC
    {
      id: 'npc_dorm_aunt',
      x: 8,
      y: 10,
      prompt: '按 [E] 与宿管阿姨聊天',
      type: 'npc',
      npcKey: 'npc_dorm_aunt',
      npcName: '雁北园宿管阿姨',
      npcEmoji: '👩',
      npcLines: [
        '同学回来啦？沙河晚上起风凉，记得早点回宿舍睡觉，别熬到凌晨两点哦！',
        '楼下那只大橘猫“学长”天天蹲在门禁口蹭暖气，你背包里要是有猫条可以喂喂它~',
      ],
    },
    {
      id: 'npc_chef',
      x: 24,
      y: 10,
      prompt: '按 [E] 与食堂师傅聊天',
      type: 'npc',
      npcKey: 'npc_chef',
      npcName: '沙河食堂打饭师傅',
      npcEmoji: '👨‍🍳',
      npcLines: [
        '今天干锅香锅刚出锅，保证不手抖！进去点份套餐回回精力吧！',
        '门口那只叫“奶茶”的三花猫可乖了，每天准点来听下课铃。',
      ],
    },
    {
      id: 'npc_senior',
      x: 38,
      y: 27,
      prompt: '按 [E] 与卷王学长聊天',
      type: 'npc',
      npcKey: 'npc_senior',
      npcName: '信通院卷王学长',
      npcEmoji: '🧑‍💻',
      npcLines: [
        '在沙河图书馆刷题效率最高！对了，听说教学实验综合楼和图书馆自习还能拿助教/学习补助呢。',
        '如果你见到银杏树下那只狸花猫“卷王”，千万别小看它，它比我还早到图书馆！',
      ],
    },
    {
      id: 'npc_courier',
      x: 32,
      y: 32,
      prompt: '按 [E] 与快递站小哥聊天',
      type: 'npc',
      npcKey: 'npc_courier',
      npcName: '菜鸟驿站小哥',
      npcEmoji: '📦',
      npcLines: [
        '同学取快递吗？旁边包裹堆每天都能免费开一次“校园惊喜盲盒”哦！',
        '偶尔还能拆出限定的北邮校徽胸针或者高级猫冻干呢！',
      ],
    },
  ];

  return {
    width,
    height,
    ground,
    collisions,
    buildings,
    props,
    interactables,
  };
}
