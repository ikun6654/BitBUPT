import { TileMapData, PropSpec, InteractableSpec } from './mapTypes';

export function buildDormMap(): TileMapData {
  const width = 14;
  const height = 11;

  const ground: string[][] = [];
  const collisions: boolean[][] = [];

  for (let y = 0; y < height; y++) {
    const row: string[] = [];
    const colRow: boolean[] = [];
    for (let x = 0; x < width; x++) {
      if (y <= 1) {
        row.push('tile_dorm_wall');
        colRow.push(true);
      } else {
        row.push('tile_wood_floor');
        colRow.push(x === 0 || x === width - 1 || y === height - 1);
      }
    }
    ground.push(row);
    collisions.push(colRow);
  }

  // 中间地毯
  for (let y = 5; y <= 7; y++) {
    for (let x = 5; x <= 8; x++) {
      ground[y][x] = 'tile_rug';
    }
  }

  // 门口地垫位置（底部中央）
  collisions[height - 1][6] = false;
  collisions[height - 1][7] = false;
  ground[height - 1][6] = 'tile_path';
  ground[height - 1][7] = 'tile_path';

  const props: PropSpec[] = [
    { texture: 'prop_bed', x: 2, y: 3, collidable: true },
    { texture: 'prop_desk', x: 9, y: 3, collidable: true },
    { texture: 'prop_plant', x: 12, y: 2, collidable: true },
    { texture: 'prop_plant', x: 1, y: 8, collidable: true },
    { texture: 'prop_parcel', x: 12, y: 8, collidable: true },
  ];

  // 家具碰撞
  collisions[2][2] = true;
  collisions[3][2] = true;
  collisions[4][2] = true;
  collisions[3][8] = true;
  collisions[3][9] = true;
  collisions[3][10] = true;
  collisions[2][12] = true;
  collisions[8][1] = true;
  collisions[8][12] = true;

  const interactables: InteractableSpec[] = [
    {
      id: 'bed_sleep',
      x: 2,
      y: 4,
      prompt: '按 [E] 上床睡觉（保存进度并进入下一天）',
      type: 'sleep_bed',
    },
    {
      id: 'desk_study',
      x: 9,
      y: 4,
      prompt: '按 [E] 在宿舍电脑写代码 / 刷 OJ',
      type: 'dorm_desk',
    },
    {
      id: 'exit_dorm',
      x: 6.5,
      y: 10,
      prompt: '按 [E] 走出雁北园宿舍前往沙河校园',
      type: 'exit_dorm',
    },
  ];

  return {
    width,
    height,
    ground,
    collisions,
    buildings: [],
    props,
    interactables,
  };
}
