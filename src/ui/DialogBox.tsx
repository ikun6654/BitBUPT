import React from 'react';
import { useGameStore } from '../store/gameStore';

export const DialogBox: React.FC = () => {
  const { dialog, closeDialog } = useGameStore();
  if (!dialog) return null;

  return (
    <div className="dialog-wrapper sv-panel">
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 6,
            background: '#e6c896',
            border: '3px solid #5c3a21',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 30,
            flexShrink: 0,
          }}
        >
          {dialog.avatarEmoji ?? '💬'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#5c3a21', marginBottom: 6 }}>
            {dialog.speaker}
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.65, color: '#2b180c' }}>
            {dialog.text}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
            {dialog.choices && dialog.choices.length > 0 ? (
              dialog.choices.map((c, idx) => (
                <button
                  key={idx}
                  className={`sv-btn ${idx === 0 ? 'sv-btn-primary' : ''}`}
                  onClick={c.action}
                >
                  {c.label}
                </button>
              ))
            ) : (
              <button className="sv-btn sv-btn-primary" onClick={closeDialog}>
                知道了 [Esc]
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
