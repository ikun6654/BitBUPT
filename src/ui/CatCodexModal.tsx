import React from 'react';
import { useGameStore } from '../store/gameStore';
import { SHAHE_CATS } from '../data/gameData';

const CAT_BADGE_COLORS: Record<string, string> = {
  orange: '#f39c12',
  calico: '#e67e22',
  cow: '#34495e',
  tabby: '#7f8c8d',
  white: '#bdc3c7',
};

export const CatCodexModal: React.FC = () => {
  const { activePanel, setActivePanel, cats } = useGameStore();
  if (activePanel !== 'cats') return null;

  return (
    <div className="sv-backdrop" onClick={() => setActivePanel('none')}>
      <div className="sv-panel sv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sv-modal-header">
          <h2 className="sv-modal-title">🐾 沙河校猫图鉴（沙河猫谱）</h2>
          <button className="sv-btn" onClick={() => setActivePanel('none')}>
            关闭 [Esc]
          </button>
        </div>

        <p style={{ marginTop: 0, fontSize: 13, color: '#6e472b' }}>
          在沙河校园各处寻找并靠近校猫，按 <b>[E]</b> 撸猫、按 <b>[F]</b> 投喂猫条/冻干即可收录并提升好感度！
        </p>

        <div style={{ display: 'grid', gap: 10 }}>
          {SHAHE_CATS.map((cat) => {
            const prog = cats[cat.id];
            const hearts = Math.floor((prog?.affection ?? 0) / 20);
            return (
              <div
                key={cat.id}
                style={{
                  background: prog?.discovered ? '#fff8e7' : '#e6d2ad',
                  border: '3px solid #8b5a2b',
                  borderRadius: 6,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: CAT_BADGE_COLORS[cat.colorKey],
                        border: '2px solid #3d2314',
                      }}
                    />
                    <strong style={{ fontSize: 15 }}>
                      {prog?.discovered ? `${cat.name} · ${cat.breed}` : '???（尚未遇见）'}
                    </strong>
                    {prog?.pettedToday && (
                      <span style={{ fontSize: 11, background: '#d6f5c9', padding: '1px 6px', borderRadius: 4, color: '#215c1d' }}>
                        今日已撸
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#7a5230', marginTop: 4 }}>
                    📍 常驻出没：{cat.favoriteSpot}
                  </div>
                  <div style={{ fontSize: 12, color: '#4a2c1a', marginTop: 4, lineHeight: 1.5 }}>
                    {prog?.discovered ? cat.bio : '去上面的常驻地点逛逛，靠近它按 [E] 打个招呼吧！'}
                  </div>
                </div>

                <div style={{ textAlign: 'right', minWidth: 105 }}>
                  <div style={{ fontSize: 14, letterSpacing: 1 }}>
                    {'❤️'.repeat(hearts)}
                    {'🤍'.repeat(5 - hearts)}
                  </div>
                  <div style={{ fontSize: 11, color: '#6e472b', marginTop: 2 }}>
                    好感度 {prog?.affection ?? 0}/100
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
