import React from 'react';
import { useGameStore } from '../store/gameStore';

export const DaySummaryModal: React.FC = () => {
  const { daySummary, closeDaySummary } = useGameStore();
  if (!daySummary) return null;

  return (
    <div className="sv-backdrop">
      <div className="sv-panel sv-modal" style={{ maxWidth: 440, textAlign: 'center' }}>
        <h2 className="sv-modal-title" style={{ marginBottom: 8 }}>
          🌙 银杏季 第 {daySummary.day} 天 结算
        </h2>

        {daySummary.passedOut ? (
          <p style={{ color: '#9e2a2b', fontWeight: 700, fontSize: 13 }}>
            你在凌晨 02:00 熬夜晕倒了，好心的宿管阿姨把你送回了雁北园宿舍（次日精力恢复 75%）。
          </p>
        ) : (
          <p style={{ color: '#5c3a21', fontSize: 13 }}>
            在雁北园宿舍睡了个好觉，精力已全部恢复，进度已自动保存！
          </p>
        )}

        <div
          style={{
            background: '#fff8e7',
            border: '3px solid #8b5a2b',
            borderRadius: 6,
            padding: 14,
            margin: '14px 0',
            textAlign: 'left',
            lineHeight: 2,
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          <div>🐾 今日撸猫次数：{daySummary.catsPetted} 只</div>
          <div>📚 今日学术成长：+{daySummary.studyGained}</div>
          <div>💳 今日补助收入：+¥{daySummary.moneyEarned}</div>
        </div>

        <button className="sv-btn sv-btn-primary" style={{ width: '100%', padding: '10px 0', fontSize: 15 }} onClick={closeDaySummary}>
          ☀️ 开启新的一天（第 {daySummary.day + 1} 天）
        </button>
      </div>
    </div>
  );
};
