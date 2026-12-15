import React from 'react';
import { useGameStore } from '../store/gameStore';
import { ITEMS, SHAHE_CATS, LANDMARKS, WEEKDAYS } from '../data/gameData';
import { Minimap } from './Minimap';

export const HUD: React.FC = () => {
  const {
    day,
    hour,
    minute,
    energy,
    maxEnergy,
    money,
    studyXp,
    scene,
    inventory,
    selectedSlot,
    cats,
    discoveredLandmarks,
    interactPrompt,
    muted,
    ridingBike,
    weather,
    photoMode,
    started,
    toasts,
    setActivePanel,
    selectSlot,
    useSelectedItem,
    toggleMute,
    toggleBike,
    cycleWeather,
    cycleTimeOfDay,
    togglePhotoMode,
    addToast,
  } = useGameStore();

  if (!started) return null;

  const handleSnapshot = () => {
    const canvas = document.querySelector('.phaser-container canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `BitBUPT_Shahe_Day${day}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    addToast('📷 已保存沙河校园明信片截图！', 'good');
  };

  if (photoMode) {
    return (
      <div style={{ position: 'fixed', bottom: 18, left: '50%', transform: 'translateX(-50%)', zIndex: 50, display: 'flex', gap: 10 }}>
        <button className="sv-btn sv-btn-primary" onClick={handleSnapshot}>
          📸 保存高清明信片 (PNG)
        </button>
        <button className="sv-btn" onClick={togglePhotoMode}>
          退出拍照模式 [P]
        </button>
      </div>
    );
  }

  const weatherBadge: Record<string, string> = {
    autumn: '🍂 秋日银杏',
    spring: '🌸 春日樱花',
    rain: '🌧️ 沙河细雨',
    snow: '❄️ 冬日初雪',
  };

  const sceneLabel: Record<string, string> = {
    DormScene: '雁北园宿舍',
    LibraryScene: '沙河图书馆内',
    CanteenScene: '沙河食堂内',
    CampusScene: '北邮沙河校区',
  };

  const displayHour = hour >= 24 ? hour - 24 : hour;
  const timeStr = `${String(displayHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const weekday = WEEKDAYS[(day - 1) % 7];
  const timeIcon = hour >= 19 || hour < 6 ? '🌙' : hour >= 16 ? '🌇' : '☀️';

  const discoveredCatCount = Object.values(cats).filter((c) => c.discovered).length;
  const energyRatio = Math.max(0, Math.min(100, (energy / maxEnergy) * 100));
  const energyColor = energyRatio > 50 ? '#5bb848' : energyRatio > 25 ? '#f0a830' : '#d9483b';

  const activeSlotItem = inventory[selectedSlot] ? ITEMS[inventory[selectedSlot].itemId] : null;

  return (
    <>
      {/* 左上角快捷导航 */}
      <div className="hud-top-left">
        <button className="sv-btn" onClick={() => setActivePanel('cats')}>
          🐾 沙河猫谱 ({discoveredCatCount}/{SHAHE_CATS.length})
        </button>
        <button className="sv-btn" onClick={() => setActivePanel('map')}>
          🗺️ 沙河全图 ({discoveredLandmarks.length}/{LANDMARKS.length})
        </button>
        <button
          className={`sv-btn ${ridingBike ? 'sv-btn-primary' : ''}`}
          onClick={toggleBike}
          title="按 B 键骑/停校园共享单车"
        >
          {ridingBike ? '🚲 骑车中 [B]' : '🚲 扫单车 [B]'}
        </button>
        <button className="sv-btn" onClick={cycleWeather} title="切换四季与天气">
          {weatherBadge[weather]}
        </button>
        <button className="sv-btn" onClick={cycleTimeOfDay} title="一键切换清晨/午后/黄昏/星夜">
          {timeIcon} 切时段
        </button>
        <button className="sv-btn" onClick={togglePhotoMode} title="隐藏界面拍沙河明信片 [P]">
          📷 拍照
        </button>
        <button className="sv-btn" onClick={() => setActivePanel('help')}>
          ❓ 指南
        </button>
        <button className="sv-btn" onClick={toggleMute} title="切换音效">
          {muted ? '🔇 静音' : '🔊 音效'}
        </button>
      </div>

      {/* 右上角星露谷风格时钟与状态栏 */}
      <div className="hud-top-right sv-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, fontSize: 13 }}>
          <span>{weatherBadge[weather]} · 第{day}天</span>
          <span>{weekday}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, fontSize: 16, fontWeight: 800 }}>
          <span>{timeIcon} {timeStr}</span>
          <span style={{ fontSize: 12, color: '#6e472b' }}>
            {sceneLabel[scene] ?? '北邮沙河校区'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 13, fontWeight: 700 }}>
          <span>💳 饭卡 ¥{money}</span>
          <span>📚 学术 {studyXp}</span>
        </div>

        <div style={{ marginTop: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
            <span>⚡ 精力</span>
            <span>{energy} / {maxEnergy}</span>
          </div>
          <div className="energy-bar-bg">
            <div
              className="energy-bar-fill"
              style={{ width: `${energyRatio}%`, backgroundColor: energyColor }}
            />
          </div>
        </div>
      </div>

      {/* 底部交互提示 & 快捷栏 */}
      <div className="hud-bottom">
        {interactPrompt && (
          <div className="interact-banner sv-panel-dark">{interactPrompt}</div>
        )}

        <div className="sv-panel hotbar">
          {Array.from({ length: 6 }).map((_, idx) => {
            const slot = inventory[idx];
            const item = slot ? ITEMS[slot.itemId] : null;
            return (
              <div
                key={idx}
                className={`hotbar-slot ${selectedSlot === idx ? 'active' : ''}`}
                onClick={() => selectSlot(idx)}
                onDoubleClick={() => {
                  selectSlot(idx);
                  setTimeout(() => useSelectedItem(), 0);
                }}
                title={item ? `${item.name}：${item.description}` : '空槽位'}
              >
                <span className="slot-key">{idx + 1}</span>
                {item && (
                  <>
                    <span className="slot-icon">{item.icon}</span>
                    <span className="slot-count">x{slot.count}</span>
                  </>
                )}
              </div>
            );
          })}

          {activeSlotItem && (
            <button
              className="sv-btn sv-btn-primary"
              style={{ marginLeft: 4, alignSelf: 'center', fontSize: 12 }}
              onClick={useSelectedItem}
            >
              使用 {activeSlotItem.name}
            </button>
          )}
        </div>
      </div>

      {/* 左下角 1:1 实时校园小地图 */}
      <Minimap />

      {/* 右下角 Toast 提示 */}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-item toast-${t.tone ?? 'info'}`}>
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
};
