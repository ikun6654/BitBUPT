import React from 'react';
import { useGameStore } from '../store/gameStore';
import { ITEMS, SHOP_STOCK } from '../data/gameData';

export const ShopModal: React.FC = () => {
  const { activePanel, setActivePanel, money, buyItem } = useGameStore();
  if (activePanel !== 'shop') return null;

  return (
    <div className="sv-backdrop" onClick={() => setActivePanel('none')}>
      <div className="sv-panel sv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sv-modal-header">
          <h2 className="sv-modal-title">🍱 沙河学生食堂 & 校园小卖部</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 800, color: '#8c342a' }}>💳 余额：¥{money}</span>
            <button className="sv-btn" onClick={() => setActivePanel('none')}>
              关闭
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          {SHOP_STOCK.map((itemId) => {
            const item = ITEMS[itemId];
            if (!item) return null;
            return (
              <div
                key={item.id}
                style={{
                  background: '#fff8e7',
                  border: '3px solid #8b5a2b',
                  borderRadius: 6,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 28 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#6e472b', marginTop: 2 }}>
                      {item.description}
                    </div>
                  </div>
                </div>
                <button
                  className="sv-btn sv-btn-primary"
                  onClick={() => buyItem(item.id)}
                  style={{ minWidth: 88 }}
                >
                  ¥{item.price} 购买
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
