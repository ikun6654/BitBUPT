import React, { useEffect, useRef, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { buildShaheFullMap, SHAHE_WIDTH, SHAHE_HEIGHT } from '../game/maps/shaheFullMap';
import { T } from '../game/assets/tilesetBuilder';
import { SHAHE_CATS } from '../data/gameData';

const COLOR_MAP: Record<number, string> = {
  [T.GRASS_0]: '#79b35a',
  [T.GRASS_1]: '#6ea650',
  [T.GRASS_FLOWER]: '#86bf65',
  [T.GRASS_LEAF]: '#9cb858',
  [T.ASPHALT_V]: '#636870',
  [T.ASPHALT_H]: '#636870',
  [T.ASPHALT_PLAIN]: '#636870',
  [T.SIDEWALK]: '#cfc4ae',
  [T.PLAZA_TILE]: '#e3ddd0',
  [T.QR_PLAZA]: '#4a4e57',
  [T.WATER]: '#4da1cf',
  [T.WATER_EDGE]: '#7dc4e6',
  [T.WOOD_BRIDGE]: '#b07a48',
  [T.TRACK_BLUE]: '#3c73b0',
  [T.FIELD_GREEN]: '#4fa346',
  [T.FIELD_LINE]: '#eef5ee',
  [T.COURT_BLUE]: '#5287bd',
  [T.CONSTRUCTION]: '#d9d2c5',
  [T.ROOF_RED]: '#bf5f54',
  [T.ROOF_BLUE]: '#5e7e9e',
  [T.ROOF_BEIGE]: '#d9c2a0',
  [T.ROOF_GLASS]: '#8ab8d6',
  [T.WALL_DORM]: '#d9c2a0',
  [T.WALL_MODERN]: '#6b8cad',
  [T.WALL_RED]: '#bf5f54',
  [T.DOOR]: '#f7d560',
  [T.CORRIDOR]: '#a8b3c2',
  [T.FENCE]: '#9e3e52',
  [T.PARK_PATH]: '#e0d3ba',
  [T.STANDS]: '#7d8a99',
  [T.ROOF_SOLAR]: '#5e7894',
  [T.ROOF_GREEN]: '#5f9649',
  [T.CROSSWALK_H]: '#8c929c',
  [T.CROSSWALK_V]: '#8c929c',
  [T.CURB_N]: '#595f69',
  [T.CURB_S]: '#595f69',
  [T.CURB_W]: '#595f69',
  [T.CURB_E]: '#595f69',
  [T.SIDEWALK_TACTILE_H]: '#cfc4ae',
  [T.SIDEWALK_TACTILE_V]: '#cfc4ae',
  [T.ASPHALT_MANHOLE]: '#494e57',
  [T.SPEED_BUMP_H]: '#6e6a56',
  [T.SPEED_BUMP_V]: '#6e6a56',
};

export const Minimap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { scene, playerTile, setActivePanel } = useGameStore();
  const mapData = useMemo(() => buildShaheFullMap(), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 1.18;
    const w = Math.floor(SHAHE_WIDTH * scale);
    const h = Math.floor(SHAHE_HEIGHT * scale);
    canvas.width = w;
    canvas.height = h;

    // 绘制 1:1 地形与建筑底图
    for (let y = 0; y < SHAHE_HEIGHT; y++) {
      for (let x = 0; x < SHAHE_WIDTH; x++) {
        const bTile = mapData.buildingLayer[y][x];
        const tile = bTile !== -1 ? bTile : mapData.groundLayer[y][x];
        ctx.fillStyle = COLOR_MAP[tile] ?? '#79b35a';
        ctx.fillRect(Math.floor(x * scale), Math.floor(y * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }

    // 绘制标志性圆形图书馆轮廓
    ctx.fillStyle = '#9db4cc';
    ctx.beginPath();
    ctx.arc(115.5 * scale, 33.5 * scale, 6.5 * scale, 0, Math.PI * 2);
    ctx.fill();

    // 绘制 5 只校猫常驻点（淡橘小圆点）
    for (const cat of SHAHE_CATS) {
      ctx.fillStyle = '#ffb74d';
      ctx.beginPath();
      ctx.arc(cat.spawnTile.x * scale, cat.spawnTile.y * scale, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 绘制玩家实时位置（醒目红白圆点）
    const px = playerTile.x * scale;
    const py = playerTile.y * scale;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }, [mapData, playerTile]);

  if (scene !== 'CampusScene') return null;

  return (
    <div
      className="sv-panel"
      onClick={() => setActivePanel('map')}
      title="点击打开沙河全校地标与快捷传送 [M]"
      style={{
        position: 'fixed',
        top: 162,
        right: 14,
        padding: 6,
        zIndex: 20,
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, marginBottom: 4, color: '#4a2610' }}>
        <span>🧭 沙河实时全图</span>
        <span>({playerTile.x}, {playerTile.y})</span>
      </div>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          borderRadius: 3,
          border: '2px solid #5c3a21',
        }}
      />
    </div>
  );
};
