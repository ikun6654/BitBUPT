import React, { useEffect, useRef } from 'react';
import { createBitBuptGame } from './game/createGame';
import { useGameStore } from './store/gameStore';
import { HUD } from './ui/HUD';
import { CatCodexModal } from './ui/CatCodexModal';
import { ShopModal } from './ui/ShopModal';
import { MapModal } from './ui/MapModal';
import { DialogBox } from './ui/DialogBox';
import { DaySummaryModal } from './ui/DaySummaryModal';
import { TitleScreen } from './ui/TitleScreen';

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const game = createBitBuptGame(containerRef.current);
    return () => {
      game.destroy(true);
    };
  }, []);

  // 全局快捷键：1-6 快捷栏，C 猫谱，M 地标，Esc 关闭弹窗
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const store = useGameStore.getState();
      if (e.key === 'Escape') {
        if (store.dialog) store.closeDialog();
        else if (store.activePanel !== 'none') store.setActivePanel('none');
      } else if (e.key >= '1' && e.key <= '6') {
        store.selectSlot(Number(e.key) - 1);
      } else if (e.key.toLowerCase() === 'c' && !store.dialog && !store.daySummary) {
        store.setActivePanel(store.activePanel === 'cats' ? 'none' : 'cats');
      } else if (e.key.toLowerCase() === 'm' && !store.dialog && !store.daySummary) {
        store.setActivePanel(store.activePanel === 'map' ? 'none' : 'map');
      } else if (e.key.toLowerCase() === 'p' && store.started && !store.dialog && !store.daySummary) {
        store.togglePhotoMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="game-shell">
      <div ref={containerRef} className="phaser-container" />
      <HUD />
      <DialogBox />
      <CatCodexModal />
      <ShopModal />
      <MapModal />
      <DaySummaryModal />
      <TitleScreen />
    </div>
  );
};

export default App;
