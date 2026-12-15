import React from 'react';
import { useGameStore } from '../store/gameStore';
import { LANDMARKS } from '../data/gameData';
import { eventBus } from '../game/eventBus';

export const MapModal: React.FC = () => {
  const { activePanel, setActivePanel, discoveredLandmarks, scene, addToast, resetGame } = useGameStore();
  if (activePanel !== 'map' && activePanel !== 'help') return null;

  if (activePanel === 'help') {
    return (
      <div className="sv-backdrop" onClick={() => setActivePanel('none')}>
        <div className="sv-panel sv-modal" onClick={(e) => e.stopPropagation()}>
          <div className="sv-modal-header">
            <h2 className="sv-modal-title">❓ 《像素北邮 · 1:1 沙河校园》指南</h2>
            <button className="sv-btn" onClick={() => setActivePanel('none')}>
              关闭
            </button>
          </div>

          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.9, fontSize: 14 }}>
            <li><b>移动与骑车</b>：<code>W A S D</code> 或 <code>方向键</code> 行走；按 <code>B</code> 键随时扫码骑上<b>校园共享单车</b>（速度翻倍，畅游国脉路与鸿雁路！）。</li>
            <li><b>1:1 实时小地图</b>：左下角实时显示你在北邮沙河 1:1 全图中的位置；点击小地图或按 <code>M</code> 打开 12 大地标导览，支持一键骑车直达！</li>
            <li><b>建筑/NPC 交互</b>：靠近建筑门、NPC、北邮塔、南门、快递点或体育场后按 <code>E</code> 交互。</li>
            <li><b>沙河撸猫</b>：靠近校猫按 <code>E</code> 撸猫录入《沙河猫谱》，按 <code>F</code> 投喂猫条/冻干大幅涨好感！</li>
            <li><b>昼夜日常</b>：傍晚会有暖橘日落，夜晚国脉路与鸿雁路路灯自动亮起。凌晨 <b>02:00</b> 前记得回雁北园 1 号楼上床睡觉存档！</li>
          </ul>
        </div>
      </div>
    );
  }

  const handleFastTravel = (name: string, tile: { x: number; y: number }) => {
    if (scene !== 'CampusScene') {
      addToast('请先走出雁北园宿舍到室外，再骑车前往各沙河地标！', 'warn');
      return;
    }
    // 稍微偏移到可通行道路点，避免卡进建筑里
    const safeTargets: Record<string, { x: number; y: number }> = {
      yanbei: { x: 64, y: 48 },
      yannan: { x: 56, y: 74 },
      yanxi: { x: 50, y: 97 },
      stadium: { x: 50, y: 38 },
      qr_plaza: { x: 86, y: 31 },
      library: { x: 115, y: 46 },
      pub_teach: { x: 88, y: 76 },
      exp_teach: { x: 115, y: 76 },
      lakes: { x: 100, y: 85 },
      south_canteen: { x: 84, y: 107 },
      east_colleges: { x: 132, y: 74 },
      south_gate: { x: 100, y: 111 },
    };
    const foundId = LANDMARKS.find((l) => l.name === name)?.id;
    const dest = (foundId && safeTargets[foundId]) || tile;
    eventBus.emit('teleport-tile', dest);
    setActivePanel('none');
    addToast(`🚲 已骑共享单车抵达：${name}`, 'good');
  };

  return (
    <div className="sv-backdrop" onClick={() => setActivePanel('none')}>
      <div className="sv-panel sv-modal" style={{ width: 'min(760px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
        <div className="sv-modal-header">
          <h2 className="sv-modal-title">🗺️ 北邮沙河校区 1:1 全地标导航 ({discoveredLandmarks.length}/{LANDMARKS.length})</h2>
          <button className="sv-btn" onClick={() => setActivePanel('none')}>
            关闭 [Esc]
          </button>
        </div>

        <p style={{ marginTop: 0, fontSize: 13, color: '#6e472b' }}>
          严格按《北京邮电大学沙河校区示意参考图》1:1 复原全部路网、三园宿舍、蓝色体育场、圆形图书馆与双人工湖。点击任意地标可骑共享单车直达！
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
          {LANDMARKS.map((lm) => {
            const found = discoveredLandmarks.includes(lm.id);
            return (
              <div
                key={lm.id}
                style={{
                  background: found ? '#fff8e7' : '#ebd9b5',
                  border: '3px solid #8b5a2b',
                  borderRadius: 6,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                    {found ? '✅ ' : '📍 '}
                    {lm.name}
                  </div>
                  <div style={{ fontSize: 12, color: '#6e472b', marginTop: 4, lineHeight: 1.45 }}>
                    {lm.subtitle}
                  </div>
                </div>
                <button
                  className="sv-btn sv-btn-primary"
                  style={{ fontSize: 12, padding: '4px 8px' }}
                  onClick={() => handleFastTravel(lm.name, lm.tile)}
                >
                  🚲 骑车直达
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 16, paddingTop: 12, borderTop: '2px dashed #c48f52', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6e472b' }}>
            游戏进度自动保存在本地浏览器。
          </span>
          <button
            className="sv-btn sv-btn-danger"
            onClick={() => {
              if (window.confirm('确定要清空当前存档并从第 1 天重新开始吗？')) {
                resetGame();
              }
            }}
          >
            重置存档
          </button>
        </div>
      </div>
    </div>
  );
};
