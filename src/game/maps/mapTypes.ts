export interface BuildingSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roofTile: 'tile_roof_red' | 'tile_roof_blue';
  doorOffsetX: number;
}

export interface PropSpec {
  texture: string;
  x: number; // tile x
  y: number; // tile y
  collidable: boolean;
  isLamp?: boolean;
}

export interface InteractableSpec {
  id: string;
  x: number; // tile x
  y: number; // tile y
  radius?: number;
  prompt: string;
  type:
    | 'enter_dorm'
    | 'exit_dorm'
    | 'sleep_bed'
    | 'dorm_desk'
    | 'shop_canteen'
    | 'study_teach'
    | 'study_library'
    | 'run_playground'
    | 'parcel_station'
    | 'motto_stone'
    | 'shuttle_bus'
    | 'npc';
  npcKey?: string;
  npcName?: string;
  npcEmoji?: string;
  npcLines?: string[];
}

export interface TileMapData {
  width: number;
  height: number;
  /** 未来切换 Tiled / LimeZu 地图时，可直接指向导出的 JSON 路径 */
  tiledJsonUrl?: string;
  ground: string[][];
  collisions: boolean[][];
  buildings: BuildingSpec[];
  props: PropSpec[];
  interactables: InteractableSpec[];
}
