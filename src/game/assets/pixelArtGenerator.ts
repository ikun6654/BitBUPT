import Phaser from 'phaser';

export const TILE_SIZE = 32;

// 辅助函数：在 16x16 逻辑网格上画 2x2 像素块，保持纯正 16-bit 星露谷像素颗粒感
function createPixelCanvas(
  scene: Phaser.Scene,
  key: string,
  widthPx: number,
  heightPx: number,
  draw: (px: (x: number, y: number, w: number, h: number, color: string) => void, ctx: CanvasRenderingContext2D) => void
) {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, widthPx, heightPx);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
  };
  draw(px, ctx);
  canvasTex.refresh();
}

export function generateAllPixelAssets(scene: Phaser.Scene) {
  generateTerrainTiles(scene);
  generateBuildingAndPropTiles(scene);
  generateDormTiles(scene);
  generateCharacterSprites(scene);
  generateCatSprites(scene);
  generateParticles(scene);
}

function generateTerrainTiles(scene: Phaser.Scene) {
  // 0: 草地基础（温暖星露谷秋绿）
  createPixelCanvas(scene, 'tile_grass_0', 32, 32, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(2, 3, 2, 1, '#5e9642');
    px(10, 6, 1, 2, '#7cb85a');
    px(5, 12, 2, 1, '#5e9642');
    px(13, 13, 1, 1, '#7cb85a');
    px(1, 9, 1, 1, '#7cb85a');
  });

  // 1: 草地小花
  createPixelCanvas(scene, 'tile_grass_flower', 32, 32, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(3, 4, 2, 1, '#5e9642');
    px(11, 11, 2, 1, '#5e9642');
    // 小黄花
    px(4, 10, 1, 1, '#f7d560');
    px(5, 9, 1, 1, '#fff3b0');
    px(5, 11, 1, 1, '#fff3b0');
    px(6, 10, 1, 1, '#fff3b0');
    // 小白花
    px(11, 4, 1, 1, '#ffd166');
    px(10, 4, 1, 1, '#ffffff');
    px(12, 4, 1, 1, '#ffffff');
    px(11, 3, 1, 1, '#ffffff');
  });

  // 2: 草地银杏落叶点缀
  createPixelCanvas(scene, 'tile_grass_leaf', 32, 32, (px) => {
    px(0, 0, 16, 16, '#6da84e');
    px(3, 5, 2, 1, '#f4b942');
    px(4, 6, 1, 1, '#e09624');
    px(10, 11, 2, 1, '#f7cf52');
    px(11, 10, 1, 1, '#e09624');
    px(12, 3, 1, 1, '#f4b942');
  });

  // 3: 校园主干道石板砖
  createPixelCanvas(scene, 'tile_path', 32, 32, (px) => {
    px(0, 0, 16, 16, '#d9c5a0');
    px(0, 0, 16, 1, '#c4ad86');
    px(0, 8, 16, 1, '#c4ad86');
    px(7, 0, 1, 8, '#c4ad86');
    px(15, 8, 1, 8, '#c4ad86');
    px(3, 3, 2, 1, '#e6d5b5');
    px(11, 11, 2, 1, '#e6d5b5');
    px(2, 12, 1, 1, '#cbb58e');
  });

  // 4: 银杏大道落叶石板
  createPixelCanvas(scene, 'tile_path_leaf', 32, 32, (px) => {
    px(0, 0, 16, 16, '#d9c5a0');
    px(0, 0, 16, 1, '#c4ad86');
    px(0, 8, 16, 1, '#c4ad86');
    px(7, 0, 1, 8, '#c4ad86');
    px(15, 8, 1, 8, '#c4ad86');
    // 银杏叶
    px(2, 4, 2, 1, '#f4b942');
    px(3, 5, 1, 1, '#d98a1c');
    px(11, 10, 2, 1, '#f9d65c');
    px(12, 11, 1, 1, '#e09624');
  });

  // 5: 塑胶跑道（沙河体育场）
  createPixelCanvas(scene, 'tile_track', 32, 32, (px) => {
    px(0, 0, 16, 16, '#c45b47');
    px(0, 7, 16, 1, '#e8d8c8');
    px(3, 2, 1, 1, '#b34d3a');
    px(12, 12, 1, 1, '#d46a55');
  });

  // 6: 操场绿茵内场
  createPixelCanvas(scene, 'tile_field', 32, 32, (px) => {
    px(0, 0, 16, 16, '#589c48');
    px(0, 0, 8, 16, '#62a850');
    px(4, 6, 1, 1, '#4f8f40');
    px(12, 11, 1, 1, '#6bb559');
  });

  // 7: 校园水景/小湖
  createPixelCanvas(scene, 'tile_water', 32, 32, (px) => {
    px(0, 0, 16, 16, '#4a90b8');
    px(2, 4, 4, 1, '#7bc0e0');
    px(9, 10, 5, 1, '#7bc0e0');
    px(5, 13, 3, 1, '#3b7ca3');
    px(11, 3, 2, 1, '#a6dcf5');
  });

  // 8: 木桥
  createPixelCanvas(scene, 'tile_bridge', 32, 32, (px) => {
    px(0, 0, 16, 16, '#9c6639');
    for (let x = 0; x < 16; x += 4) {
      px(x, 0, 1, 16, '#7a4d28');
      px(x + 1, 2, 2, 12, '#b07645');
    }
    px(0, 0, 16, 2, '#693f1e');
    px(0, 14, 16, 2, '#693f1e');
  });
}

function generateBuildingAndPropTiles(scene: Phaser.Scene) {
  // 建筑屋顶：砖红（宿舍/食堂）
  createPixelCanvas(scene, 'tile_roof_red', 32, 32, (px) => {
    px(0, 0, 16, 16, '#a84438');
    px(0, 3, 16, 1, '#8c342a');
    px(0, 7, 16, 1, '#8c342a');
    px(0, 11, 16, 1, '#8c342a');
    px(0, 15, 16, 1, '#732820');
    px(2, 1, 3, 1, '#c2574a');
    px(10, 5, 3, 1, '#c2574a');
    px(5, 9, 3, 1, '#c2574a');
  });

  // 建筑屋顶：北邮科技蓝（教学楼/图书馆）
  createPixelCanvas(scene, 'tile_roof_blue', 32, 32, (px) => {
    px(0, 0, 16, 16, '#36608c');
    px(0, 4, 16, 1, '#284a6e');
    px(0, 9, 16, 1, '#284a6e');
    px(0, 14, 16, 2, '#1e3a57');
    px(2, 1, 4, 1, '#4c7cad');
    px(9, 6, 4, 1, '#4c7cad');
  });

  // 建筑墙面（带窗户）
  createPixelCanvas(scene, 'tile_wall_window', 32, 32, (px) => {
    px(0, 0, 16, 16, '#e6dcc8');
    px(0, 14, 16, 2, '#b8ab96');
    // 窗户
    px(4, 3, 8, 8, '#5c4b3c');
    px(5, 4, 6, 6, '#7ec2e0');
    px(5, 4, 2, 2, '#b8e8fc');
    px(7, 4, 1, 6, '#5c4b3c');
    px(5, 7, 6, 1, '#5c4b3c');
  });

  // 建筑墙面（纯砖墙）
  createPixelCanvas(scene, 'tile_wall_plain', 32, 32, (px) => {
    px(0, 0, 16, 16, '#e6dcc8');
    px(0, 14, 16, 2, '#b8ab96');
    px(2, 4, 3, 1, '#d4c8b2');
    px(10, 9, 3, 1, '#d4c8b2');
  });

  // 建筑门（可交互入口）
  createPixelCanvas(scene, 'tile_door', 32, 32, (px) => {
    px(0, 0, 16, 16, '#e6dcc8');
    px(3, 2, 10, 14, '#5c3a21');
    px(4, 3, 8, 13, '#8b5a2b');
    px(5, 4, 6, 5, '#7ec2e0');
    px(10, 10, 1, 2, '#f7d560'); // 门把手
  });

  // 银杏树（64x64 大图，超有氛围！）
  createPixelCanvas(scene, 'prop_ginkgo_tree', 64, 64, (px) => {
    // 地面阴影
    px(7, 27, 18, 4, 'rgba(30, 45, 20, 0.28)');
    // 树干
    px(13, 18, 6, 11, '#6e472b');
    px(14, 18, 2, 11, '#875938');
    px(12, 27, 8, 2, '#593720');
    // 金黄树冠（层次感）
    px(6, 7, 20, 12, '#d98a1c');
    px(4, 9, 24, 9, '#ebaa2a');
    px(7, 4, 18, 12, '#f5c23b');
    px(9, 2, 14, 8, '#fae06b');
    // 亮部高光
    px(10, 4, 4, 3, '#fff099');
    px(18, 6, 3, 2, '#fff099');
    px(7, 11, 3, 2, '#fae06b');
    px(20, 12, 3, 2, '#d98a1c');
  });

  // 常绿灌木/松树
  createPixelCanvas(scene, 'prop_pine_tree', 64, 64, (px) => {
    px(8, 27, 16, 4, 'rgba(20, 40, 20, 0.28)');
    px(14, 21, 4, 8, '#5c3b24');
    px(6, 14, 20, 9, '#2e6b3e');
    px(8, 8, 16, 9, '#3b824d');
    px(11, 3, 10, 7, '#4fa162');
    px(13, 5, 3, 2, '#6ec481');
  });

  // 校园路灯（夜晚发暖光）
  createPixelCanvas(scene, 'prop_lamp', 32, 64, (px) => {
    px(6, 28, 4, 2, 'rgba(0,0,0,0.25)');
    px(7, 8, 2, 21, '#3b424d');
    px(6, 26, 4, 3, '#2b3038');
    px(5, 4, 6, 5, '#2b3038');
    px(6, 5, 4, 3, '#ffeaa7');
  });

  // 长椅
  createPixelCanvas(scene, 'prop_bench', 64, 32, (px) => {
    px(3, 12, 26, 3, 'rgba(0,0,0,0.22)');
    px(4, 4, 24, 4, '#a66b38');
    px(4, 5, 24, 1, '#c4834b');
    px(3, 9, 26, 3, '#8c562b');
    px(5, 11, 2, 3, '#3b424d');
    px(25, 11, 2, 3, '#3b424d');
  });

  // 校训石（传邮万里，国脉所系）
  createPixelCanvas(scene, 'prop_motto_stone', 64, 48, (px) => {
    px(4, 19, 24, 4, 'rgba(0,0,0,0.25)');
    px(5, 6, 22, 15, '#8f9499');
    px(7, 4, 18, 15, '#a8aeb5');
    px(9, 5, 14, 3, '#c2c8cf');
    // 红色刻字像素模拟
    px(9, 10, 14, 2, '#b83227');
    px(10, 14, 12, 2, '#b83227');
  });

  // 快递站货架/包裹箱
  createPixelCanvas(scene, 'prop_parcel', 32, 32, (px) => {
    px(2, 12, 12, 3, 'rgba(0,0,0,0.2)');
    px(3, 4, 10, 10, '#c9935b');
    px(3, 4, 10, 3, '#dea86f');
    px(7, 4, 2, 10, '#e8d2a6');
    px(3, 8, 10, 1, '#a67341');
  });

  // 校园告示牌
  createPixelCanvas(scene, 'prop_sign', 32, 32, (px) => {
    px(7, 10, 2, 5, '#5c3a21');
    px(2, 3, 12, 8, '#8b5a2b');
    px(3, 4, 10, 6, '#f5deb3');
    px(4, 5, 8, 1, '#6e472b');
    px(4, 7, 6, 1, '#6e472b');
  });
}

function generateDormTiles(scene: Phaser.Scene) {
  // 宿舍木地板
  createPixelCanvas(scene, 'tile_wood_floor', 32, 32, (px) => {
    px(0, 0, 16, 16, '#c79563');
    px(0, 4, 16, 1, '#b07f4f');
    px(0, 12, 16, 1, '#b07f4f');
    px(6, 0, 1, 4, '#b07f4f');
    px(12, 5, 1, 7, '#b07f4f');
    px(3, 2, 2, 1, '#d6a674');
  });

  // 宿舍内墙
  createPixelCanvas(scene, 'tile_dorm_wall', 32, 32, (px) => {
    px(0, 0, 16, 16, '#f0e6d2');
    px(0, 12, 16, 4, '#c4b49a');
    px(0, 11, 16, 1, '#a6967c');
  });

  // 宿舍地毯
  createPixelCanvas(scene, 'tile_rug', 32, 32, (px) => {
    px(0, 0, 16, 16, '#4876a3');
    px(1, 1, 14, 14, '#5c8fc2');
    px(3, 3, 10, 10, '#f0d8a8');
    px(5, 5, 6, 6, '#5c8fc2');
  });

  // 宿舍木床（32x64）
  createPixelCanvas(scene, 'prop_bed', 32, 64, (px) => {
    px(1, 2, 14, 28, '#6e4427');
    px(2, 3, 12, 25, '#f5f0e6');
    // 枕头
    px(3, 4, 10, 5, '#ffffff');
    px(4, 5, 8, 3, '#e3edf7');
    // 北邮蓝格子被子
    px(2, 11, 12, 16, '#4a7fb5');
    px(2, 11, 12, 3, '#6ca1d6');
    px(2, 18, 12, 1, '#3b6a99');
  });

  // 书桌与电脑（64x32）
  createPixelCanvas(scene, 'prop_desk', 64, 32, (px) => {
    px(2, 4, 28, 11, '#8c5a32');
    px(3, 5, 26, 7, '#a87043');
    // 显示器
    px(10, 1, 10, 7, '#2d3436');
    px(11, 2, 8, 5, '#74b9ff');
    px(12, 3, 4, 1, '#dfe6e9');
    px(14, 8, 2, 1, '#2d3436');
    // 键盘 & 咖啡杯
    px(11, 10, 8, 2, '#636e72');
    px(23, 7, 3, 3, '#ffffff');
    px(24, 8, 1, 1, '#6e472b');
  });

  // 绿植盆栽
  createPixelCanvas(scene, 'prop_plant', 32, 32, (px) => {
    px(5, 10, 6, 5, '#b85d3b');
    px(4, 9, 8, 2, '#cf6e4a');
    px(4, 4, 8, 5, '#4ca65b');
    px(6, 2, 4, 4, '#67c777');
    px(3, 6, 3, 2, '#3a8747');
  });
}

function generateCharacterSprites(scene: Phaser.Scene) {
  const drawPerson = (
    key: string,
    shirt: string,
    pants: string,
    hair: string,
    hasGlasses = false
  ) => {
    // 3 帧行走动画（0:站立, 1:左脚, 2:右脚），宽度 96px (3 * 32), 高度 32px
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
      // 影子
      px(4, 14, 8, 2, 'rgba(0,0,0,0.25)');
      // 头发
      px(4, 1 + bob, 8, 4, hair);
      px(3, 2 + bob, 10, 3, hair);
      // 脸
      px(4, 4 + bob, 8, 4, '#ffd7b5');
      // 眼睛
      px(5, 5 + bob, 1, 2, '#2d2d2d');
      px(10, 5 + bob, 1, 2, '#2d2d2d');
      if (hasGlasses) {
        px(4, 5 + bob, 3, 2, '#3b5998');
        px(9, 5 + bob, 3, 2, '#3b5998');
        px(7, 5 + bob, 2, 1, '#2d2d2d');
      }
      // 衣服
      px(4, 8 + bob, 8, 4, shirt);
      px(3, 8 + bob, 1, 3, shirt);
      px(12, 8 + bob, 1, 3, shirt);
      // 裤子与腿
      const leftLegY = frame === 1 ? 11 : 12;
      const rightLegY = frame === 2 ? 11 : 12;
      px(5, leftLegY, 2, 3, pants);
      px(9, rightLegY, 2, 3, pants);
    }
    canvasTex.refresh();
    // 注册帧
    const tex = scene.textures.get(key);
    tex.add(0, 0, 0, 0, 32, 32);
    tex.add(1, 0, 32, 0, 32, 32);
    tex.add(2, 0, 64, 0, 32, 32);
  };

  // 主角：北邮蓝卫衣
  drawPerson('char_player', '#3a7bd5', '#34495e', '#2c221e', false);
  // 宿管阿姨
  drawPerson('npc_dorm_aunt', '#d96b78', '#4a4a4a', '#4a3728', false);
  // 食堂师傅
  drawPerson('npc_chef', '#f5f6fa', '#2f3640', '#3d3d3d', false);
  // 卷王学长（戴眼镜）
  drawPerson('npc_senior', '#2e8b57', '#2c3e50', '#1e1e1e', true);
  // 快递小哥
  drawPerson('npc_courier', '#e67e22', '#2c3e50', '#2c221e', false);
}

function generateCatSprites(scene: Phaser.Scene) {
  const palettes: Record<
    string,
    { body: string; patch: string; belly: string; ear: string }
  > = {
    orange: { body: '#e89038', patch: '#c96f1e', belly: '#fff5e6', ear: '#f2a999' },
    calico: { body: '#f7f3eb', patch: '#e08534', belly: '#2d2d2d', ear: '#f2a999' },
    cow: { body: '#f5f5f5', patch: '#2b2d30', belly: '#ffffff', ear: '#f2a999' },
    tabby: { body: '#8f8478', patch: '#4f4841', belly: '#d9d0c5', ear: '#d99b8c' },
    white: { body: '#ffffff', patch: '#e3ecf5', belly: '#f7fbff', ear: '#ffb8c6' },
  };

  for (const [colorKey, pal] of Object.entries(palettes)) {
    const key = `cat_${colorKey}`;
    if (scene.textures.exists(key)) continue;
    const canvasTex = scene.textures.createCanvas(key, 64, 32); // 2 帧
    if (!canvasTex) continue;
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    for (let frame = 0; frame < 2; frame++) {
      const ox = frame * 16;
      const px = (x: number, y: number, w: number, h: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect((ox + x) * 2, y * 2, w * 2, h * 2);
      };
      // 影子
      px(3, 13, 10, 2, 'rgba(0,0,0,0.22)');
      // 尾巴（两帧摆动）
      if (frame === 0) {
        px(12, 8, 2, 4, pal.body);
        px(13, 7, 1, 2, pal.patch);
      } else {
        px(12, 9, 3, 2, pal.body);
        px(14, 8, 1, 2, pal.patch);
      }
      // 身体
      px(4, 8, 8, 5, pal.body);
      px(5, 10, 6, 3, pal.belly);
      px(7, 8, 3, 2, pal.patch);
      // 头部
      px(3, 4, 7, 5, pal.body);
      px(3, 4, 2, 2, pal.patch);
      // 耳朵
      px(3, 2, 2, 2, pal.body);
      px(8, 2, 2, 2, pal.body);
      px(4, 3, 1, 1, pal.ear);
      px(8, 3, 1, 1, pal.ear);
      // 眼睛 & 小鼻子
      px(4, 6, 1, 1, '#1e272e');
      px(8, 6, 1, 1, '#1e272e');
      px(6, 7, 1, 1, '#ff9aa2');
      // 小爪子
      px(4 + frame, 12, 2, 2, pal.belly);
      px(9 - frame, 12, 2, 2, pal.belly);
    }
    canvasTex.refresh();
    const tex = scene.textures.get(key);
    tex.add(0, 0, 0, 0, 32, 32);
    tex.add(1, 0, 32, 0, 32, 32);
  }
}

function generateParticles(scene: Phaser.Scene) {
  // 银杏落叶粒子
  createPixelCanvas(scene, 'particle_ginkgo', 12, 12, (px) => {
    px(1, 2, 3, 2, '#f5c23b');
    px(2, 1, 2, 3, '#fae06b');
    px(3, 4, 1, 1, '#c97b18');
  });

  // 爱心粒子（撸猫冒泡）
  createPixelCanvas(scene, 'particle_heart', 16, 16, (px) => {
    px(1, 2, 2, 2, '#ff5e7e');
    px(5, 2, 2, 2, '#ff5e7e');
    px(1, 3, 6, 2, '#ff5e7e');
    px(2, 5, 4, 1, '#ff5e7e');
    px(3, 6, 2, 1, '#ff5e7e');
    px(2, 2, 1, 1, '#ffb8c6');
  });
}
