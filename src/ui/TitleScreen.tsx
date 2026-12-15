import React from 'react';
import { useGameStore } from '../store/gameStore';

export const TitleScreen: React.FC = () => {
  const { started, day, startGame } = useGameStore();
  if (started) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background:
          'radial-gradient(circle at 50% 35%, rgba(255, 224, 150, 0.28), rgba(20, 14, 10, 0.72))',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="sv-panel"
        style={{
          maxWidth: 520,
          width: '92vw',
          padding: '28px 30px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 800, color: '#8c3b2b', letterSpacing: 2 }}>
          ✦ BUPT SHAHE CAMPUS · 1:1 PIXEL WORLD ✦
        </div>
        <h1
          style={{
            margin: '10px 0 6px',
            fontSize: 34,
            fontWeight: 900,
            color: '#4a2610',
            textShadow: '2px 2px 0 #e6b87d',
            letterSpacing: 2,
          }}
        >
          像素北邮 · BitBUPT
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: 14, color: '#6e472b', lineHeight: 1.7 }}>
          欢迎回到 <b>北京邮电大学沙河校区</b>！<br />
          穿过大圆弧南门、骑小蓝车漫游国脉路与鸿雁路，在双人工湖畔看黑白天鹅、去图书馆自习、收集全部 5 只沙河校猫图鉴。
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 20,
            fontSize: 12,
            color: '#5c3a21',
            fontWeight: 700,
          }}
        >
          <span>🏫 1:1 真实建筑</span>
          <span>·</span>
          <span>🐾 沙河猫谱 & 湖畔天鹅</span>
          <span>·</span>
          <span>🍂 四季天气 & 昼夜路灯</span>
          <span>·</span>
          <span>🎵 16-bit 治愈音乐</span>
        </div>

        <button
          className="sv-btn sv-btn-primary"
          style={{
            width: '100%',
            padding: '13px 0',
            fontSize: 17,
            letterSpacing: 1,
          }}
          onClick={startGame}
        >
          {day > 1 ? `☀️ 继续沙河校园生活（第 ${day} 天）` : '🌅 踏入北邮沙河南门'}
        </button>

        <div style={{ marginTop: 12, fontSize: 11, color: '#8b5a2b' }}>
          点击按钮开启 16-bit 校园治愈背景音乐（右上角可随时静音）
        </div>
      </div>
    </div>
  );
};
