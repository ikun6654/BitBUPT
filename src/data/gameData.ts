export interface ItemDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  category: 'food' | 'cat_treat' | 'collectible';
  price: number;
  energyRestore?: number;
  catAffection?: number;
}

export interface CatDef {
  id: string;
  name: string;
  breed: string;
  colorKey: 'orange' | 'calico' | 'cow' | 'tabby' | 'white';
  favoriteSpot: string;
  bio: string;
  spawnTile: { x: number; y: number };
  roamRadius: number;
}

export interface LandmarkDef {
  id: string;
  name: string;
  subtitle: string;
  tile: { x: number; y: number };
}

export const ITEMS: Record<string, ItemDef> = {
  cat_strip: {
    id: 'cat_strip',
    name: '鸡肉猫条',
    icon: '🐟',
    description: '沙河校猫的最爱，靠近猫猫按 F 投喂，大幅提升好感度。',
    category: 'cat_treat',
    price: 5,
    catAffection: 25,
  },
  freeze_dried: {
    id: 'freeze_dried',
    name: '冻干鸭肉粒',
    icon: '🍖',
    description: '高级猫零食，能让高冷的图书馆卷王猫主动翻肚皮。',
    category: 'cat_treat',
    price: 10,
    catAffection: 40,
  },
  iced_americano: {
    id: 'iced_americano',
    name: '冰美式咖啡',
    icon: '☕',
    description: '北邮人续命神器，喝下立刻恢复 30 点精力。',
    category: 'food',
    price: 12,
    energyRestore: 30,
  },
  canteen_meal: {
    id: 'canteen_meal',
    name: '风味干锅套餐',
    icon: '🍱',
    description: '沙河餐厅人气招牌，热气腾腾，恢复 45 点精力。',
    category: 'food',
    price: 16,
    energyRestore: 45,
  },
  milk_tea: {
    id: 'milk_tea',
    name: '芋泥波波奶茶',
    icon: '🧋',
    description: '国脉路人工湖畔散步绝配，恢复 25 点精力。',
    category: 'food',
    price: 14,
    energyRestore: 25,
  },
  ginkgo_bookmark: {
    id: 'ginkgo_bookmark',
    name: '银杏叶书签',
    icon: '🍂',
    description: '鸿雁路旁捡到的完美金黄落叶，纪念意义满满。',
    category: 'collectible',
    price: 0,
  },
  bupt_badge: {
    id: 'bupt_badge',
    name: '北邮校徽胸针',
    icon: '🏅',
    description: '“传邮万里，国脉所系”，从雁南园快递点开出的限定纪念品。',
    category: 'collectible',
    price: 0,
  },
};

// 5 只沙河校猫精准分布于 1:1 沙河校园的真实生活角落
export const SHAHE_CATS: CatDef[] = [
  {
    id: 'cat_senior',
    name: '学长',
    breed: '圆润大橘',
    colorKey: 'orange',
    favoriteSpot: '雁北园 1号楼(A) 门前',
    bio: '比大四学长资历还老的大橘，每天准时在雁北园门口晒太阳，只要听到拆猫条的声音就会小跑过来。',
    spawnTile: { x: 64, y: 48 },
    roamRadius: 5,
  },
  {
    id: 'cat_milktea',
    name: '奶茶',
    breed: '温柔三花',
    colorKey: 'calico',
    favoriteSpot: '二维码广场 & 教工/风味餐厅旁',
    bio: '声线软糯的三花妹妹，常驻二维码广场和教工餐厅门口，最擅长用无辜大眼睛盯着刚吃饱的同学。',
    spawnTile: { x: 86, y: 31 },
    roamRadius: 5,
  },
  {
    id: 'cat_hacker',
    name: '黑客',
    breed: '奶牛猫',
    colorKey: 'cow',
    favoriteSpot: '教学实验综合楼 (S/N楼) 南侧',
    bio: '穿着燕尾服的调皮奶牛猫，曾多次溜进 S 楼教室旁听数据结构，并成功踩坏过三份实验报告。',
    spawnTile: { x: 112, y: 76 },
    roamRadius: 5,
  },
  {
    id: 'cat_rollking',
    name: '卷王',
    breed: '霸气狸花',
    colorKey: 'tabby',
    favoriteSpot: '圆形图书馆南广场',
    bio: '每天 7 点准时在沙河圆形图书馆门口“占座”的狸花大佬，摸头会发出像主机散热风扇一样的呼噜声。',
    spawnTile: { x: 115, y: 47 },
    roamRadius: 5,
  },
  {
    id: 'cat_puff',
    name: '泡芙',
    breed: '雪白长毛猫',
    colorKey: 'white',
    favoriteSpot: '东侧人工湖畔步道',
    bio: '喜欢傍晚在国脉路旁的人工湖边吹风看落日的小白团子，心情好的时候会跟着你沿湖散步。',
    spawnTile: { x: 109, y: 89 },
    roamRadius: 5,
  },
];

// 12 个 1:1 复原的沙河校区真实地标
export const LANDMARKS: LandmarkDef[] = [
  { id: 'yanbei', name: '学生公寓雁北园 (1-6号楼)', subtitle: '鸿雁路北侧宿舍区，可进 1 号楼宿舍休息存档', tile: { x: 65, y: 46 } },
  { id: 'yannan', name: '学生公寓雁南园 (S2-S6)', subtitle: '国脉西路东侧宿舍群与信息楼快递点', tile: { x: 65, y: 78 } },
  { id: 'yanxi', name: '学生公寓雁西园 (1-6号楼)', subtitle: '西南角围合花园公寓组团', tile: { x: 30, y: 97 } },
  { id: 'stadium', name: '沙河蓝色体育场', subtitle: '西北角标志性蓝跑道足球场与看台，可打卡校园跑', tile: { x: 37, y: 31 } },
  { id: 'qr_plaza', name: '二维码广场 & 北邮塔', subtitle: '风味/教工餐厅、综合办公楼、学生活动中心与北邮塔', tile: { x: 86, y: 31 } },
  { id: 'library', name: '沙河圆形图书馆', subtitle: '国脉路东侧标志性圆形穹顶图书馆与东配楼', tile: { x: 116, y: 35 } },
  { id: 'pub_teach', name: '公共教学楼 (东/西区 & 礼堂)', subtitle: '鸿雁路南侧核心教学区与大礼堂', tile: { x: 86, y: 66 } },
  { id: 'exp_teach', name: '教学实验综合楼 (N/S楼)', subtitle: '国脉路东侧 N 楼、S 楼与中央报告厅', tile: { x: 115, y: 66 } },
  { id: 'lakes', name: '东西双人工湖', subtitle: '国脉路两侧对称景观湖泊与湖畔步道，栖息着黑天鹅、白天鹅和小鸭子', tile: { x: 100, y: 85 } },
  { id: 'south_canteen', name: '南区学生餐厅', subtitle: '西侧人工湖南畔的学生餐厅，干饭补给站', tile: { x: 86, y: 101 } },
  { id: 'east_colleges', name: '东侧学院与智慧实验楼群', subtitle: '网安学院、智慧教学楼(S1)、工程实验楼(S3)与信通院', tile: { x: 144, y: 76 } },
  { id: 'south_gate', name: '沙河校南门 & 半圆广场', subtitle: '国脉路最南端标志性半圆形大广场与北邮南门', tile: { x: 100, y: 111 } },
];

export const SHOP_STOCK = [
  'canteen_meal',
  'iced_americano',
  'milk_tea',
  'cat_strip',
  'freeze_dried',
];

export const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
