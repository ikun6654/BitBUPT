import { create } from 'zustand';
import { ITEMS, SHAHE_CATS, LANDMARKS } from '../data/gameData';
import { soundEngine } from '../game/audio/soundEffects';
import { eventBus } from '../game/eventBus';

export interface InventorySlot {
  itemId: string;
  count: number;
}

export interface CatProgress {
  discovered: boolean;
  affection: number; // 0 - 100
  pettedToday: boolean;
  fedToday: boolean;
}

export interface DialogChoice {
  label: string;
  action: () => void;
}

export interface DialogState {
  speaker: string;
  avatarEmoji?: string;
  text: string;
  choices?: DialogChoice[];
}

export interface DaySummary {
  day: number;
  catsPetted: number;
  studyGained: number;
  moneyEarned: number;
  passedOut: boolean;
}

export interface ToastItem {
  id: number;
  text: string;
  tone?: 'info' | 'good' | 'warn';
}

export type ActivePanel = 'none' | 'cats' | 'shop' | 'map' | 'help';
export type SceneKey = 'CampusScene' | 'DormScene' | 'LibraryScene' | 'CanteenScene';
export type WeatherMode = 'autumn' | 'spring' | 'rain' | 'snow';

interface PersistedState {
  day: number;
  hour: number;
  minute: number;
  energy: number;
  maxEnergy: number;
  money: number;
  studyXp: number;
  scene: SceneKey;
  inventory: InventorySlot[];
  selectedSlot: number;
  cats: Record<string, CatProgress>;
  discoveredLandmarks: string[];
  parcelClaimedToday: boolean;
  ranToday: boolean;
  dailyCatsPetted: number;
  dailyStudyGained: number;
  dailyMoneyEarned: number;
}

interface GameStore extends PersistedState {
  activePanel: ActivePanel;
  dialog: DialogState | null;
  daySummary: DaySummary | null;
  toasts: ToastItem[];
  muted: boolean;
  interactPrompt: string | null;
  playerTile: { x: number; y: number };
  ridingBike: boolean;
  started: boolean;
  weather: WeatherMode;
  photoMode: boolean;

  // Actions
  startGame: () => void;
  cycleWeather: () => void;
  cycleTimeOfDay: () => void;
  togglePhotoMode: () => void;
  tickMinutes: (delta: number) => void;
  setScene: (scene: SceneKey) => void;
  setPlayerTile: (x: number, y: number) => void;
  toggleBike: () => void;
  setActivePanel: (panel: ActivePanel) => void;
  openDialog: (dialog: DialogState) => void;
  closeDialog: () => void;
  setInteractPrompt: (prompt: string | null) => void;
  addToast: (text: string, tone?: 'info' | 'good' | 'warn') => void;
  toggleMute: () => void;

  selectSlot: (index: number) => void;
  addItem: (itemId: string, count?: number) => void;
  removeItem: (itemId: string, count?: number) => boolean;
  useSelectedItem: () => void;
  buyItem: (itemId: string) => void;

  petCat: (catId: string) => void;
  feedCat: (catId: string, itemId?: string) => boolean;
  discoverLandmark: (landmarkId: string) => void;

  doStudy: (locationName: string, energyCost: number, xpGain: number, stipend: number) => void;
  doRun: () => void;
  claimDailyParcel: () => void;
  sleepToNextDay: (passedOut?: boolean) => void;
  closeDaySummary: () => void;

  saveGame: () => void;
  resetGame: () => void;
}

const SAVE_KEY = 'bitbupt_shahe_1to1_v2';

function createInitialCats(): Record<string, CatProgress> {
  const map: Record<string, CatProgress> = {};
  for (const cat of SHAHE_CATS) {
    map[cat.id] = {
      discovered: false,
      affection: 0,
      pettedToday: false,
      fedToday: false,
    };
  }
  return map;
}

function createInitialState(): PersistedState {
  return {
    day: 1,
    hour: 8,
    minute: 0,
    energy: 100,
    maxEnergy: 100,
    money: 80,
    studyXp: 0,
    scene: 'CampusScene',
    inventory: [
      { itemId: 'cat_strip', count: 3 },
      { itemId: 'iced_americano', count: 1 },
    ],
    selectedSlot: 0,
    cats: createInitialCats(),
    discoveredLandmarks: ['yanbei'],
    parcelClaimedToday: false,
    ranToday: false,
    dailyCatsPetted: 0,
    dailyStudyGained: 0,
    dailyMoneyEarned: 0,
  };
}

function loadSavedState(): PersistedState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      cats: { ...base.cats, ...(parsed.cats ?? {}) },
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : base.inventory,
      discoveredLandmarks: Array.isArray(parsed.discoveredLandmarks)
        ? parsed.discoveredLandmarks
        : base.discoveredLandmarks,
    };
  } catch {
    return createInitialState();
  }
}

let toastIdSeq = 1;

export const useGameStore = create<GameStore>((set, get) => ({
  ...loadSavedState(),
  activePanel: 'none',
  dialog: null,
  daySummary: null,
  toasts: [],
  muted: false,
  interactPrompt: null,
  playerTile: { x: 100, y: 115 },
  ridingBike: false,
  started: false,
  weather: 'autumn',
  photoMode: false,

  startGame: () => {
    soundEngine.startBgm();
    soundEngine.playChime();
    set({ started: true });
  },

  cycleWeather: () => {
    const order: WeatherMode[] = ['autumn', 'spring', 'rain', 'snow'];
    const labels: Record<WeatherMode, string> = {
      autumn: '🍂 秋日银杏季（金色落叶）',
      spring: '🌸 春日樱花季（粉色花瓣）',
      rain: '🌧️ 沙河细雨（微风细雨）',
      snow: '❄️ 冬日初雪（银装素裹）',
    };
    const next = order[(order.indexOf(get().weather) + 1) % order.length];
    soundEngine.playInteract();
    set({ weather: next });
    get().addToast(`天气切换：${labels[next]}`, 'info');
  },

  cycleTimeOfDay: () => {
    const h = get().hour;
    let nextHour = 8;
    let label = '☀️ 清晨 08:00';
    if (h < 12) {
      nextHour = 13;
      label = '🌤️ 午后 13:00';
    } else if (h < 17) {
      nextHour = 17;
      label = '🌇 绝美日落黄昏 17:45';
    } else if (h < 20) {
      nextHour = 21;
      label = '🌙 沙河星夜路灯 21:00';
    }
    soundEngine.playInteract();
    set({ hour: nextHour, minute: nextHour === 17 ? 45 : 0 });
    get().addToast(`时段切换：${label}`, 'info');
  },

  togglePhotoMode: () => {
    const next = !get().photoMode;
    soundEngine.playShutter();
    set({ photoMode: next, activePanel: 'none', dialog: null });
  },

  tickMinutes: (delta) => {
    const state = get();
    if (!state.started || state.activePanel !== 'none' || state.dialog !== null || state.daySummary !== null) {
      return;
    }
    let totalMinutes = state.hour * 60 + state.minute + delta;
    // 凌晨 02:00 (26:00) 强制晕倒回宿舍
    if (totalMinutes >= 26 * 60) {
      get().sleepToNextDay(true);
      return;
    }
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    set({ hour, minute });
  },

  setScene: (scene) => set({ scene, interactPrompt: null }),

  setPlayerTile: (x, y) => {
    const prev = get().playerTile;
    if (prev.x !== x || prev.y !== y) {
      set({ playerTile: { x, y } });
    }
  },

  toggleBike: () => {
    const s = get();
    if (s.scene !== 'CampusScene') {
      s.addToast('宿舍楼里不能骑共享单车哦，出门去沙河校园再扫码吧！', 'warn');
      return;
    }
    const next = !s.ridingBike;
    soundEngine.playInteract();
    set({ ridingBike: next });
    s.addToast(next ? '🚲 已扫码骑上校园共享单车！速度提升！' : '🚶 已停好共享单车，改为步行。', 'info');
  },

  setActivePanel: (panel) => {
    soundEngine.playInteract();
    set({ activePanel: panel, dialog: null });
  },

  openDialog: (dialog) => {
    soundEngine.playInteract();
    set({ dialog, activePanel: 'none' });
  },

  closeDialog: () => set({ dialog: null }),

  setInteractPrompt: (prompt) => {
    if (get().interactPrompt !== prompt) {
      set({ interactPrompt: prompt });
    }
  },

  addToast: (text, tone = 'info') => {
    const id = toastIdSeq++;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, tone }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3200);
  },

  toggleMute: () => {
    const next = !get().muted;
    soundEngine.muted = next;
    set({ muted: next });
  },

  selectSlot: (index) => set({ selectedSlot: index }),

  addItem: (itemId, count = 1) => {
    set((s) => {
      const inv = [...s.inventory];
      const existing = inv.find((slot) => slot.itemId === itemId);
      if (existing) {
        existing.count += count;
      } else {
        inv.push({ itemId, count });
      }
      return { inventory: inv };
    });
    get().saveGame();
  },

  removeItem: (itemId, count = 1) => {
    const inv = [...get().inventory];
    const idx = inv.findIndex((slot) => slot.itemId === itemId);
    if (idx === -1 || inv[idx].count < count) return false;
    inv[idx] = { ...inv[idx], count: inv[idx].count - count };
    if (inv[idx].count <= 0) {
      inv.splice(idx, 1);
    }
    set({ inventory: inv });
    get().saveGame();
    return true;
  },

  useSelectedItem: () => {
    const s = get();
    const slot = s.inventory[s.selectedSlot];
    if (!slot) return;
    const item = ITEMS[slot.itemId];
    if (!item) return;

    if (item.category === 'food' && item.energyRestore) {
      if (s.energy >= s.maxEnergy) {
        s.addToast('你现在精力满满，先留着待会儿再吃吧！', 'info');
        return;
      }
      s.removeItem(item.id, 1);
      const nextEnergy = Math.min(s.maxEnergy, s.energy + item.energyRestore);
      soundEngine.playChime();
      set({ energy: nextEnergy });
      s.addToast(`享用了 ${item.icon} ${item.name}，精力 +${item.energyRestore}`, 'good');
      s.saveGame();
    } else if (item.category === 'cat_treat') {
      s.addToast(`靠近沙河校猫后按 [F] 或 [E] 即可投喂 ${item.name}！`, 'info');
    } else {
      s.addToast(`${item.icon} ${item.name}：${item.description}`, 'info');
    }
  },

  buyItem: (itemId) => {
    const item = ITEMS[itemId];
    if (!item) return;
    const s = get();
    if (s.money < item.price) {
      s.addToast('校园卡余额不足！去教学楼自习/做助教赚点补助吧。', 'warn');
      return;
    }
    soundEngine.playCoin();
    set({ money: s.money - item.price });
    s.addItem(itemId, 1);
    s.addToast(`购买了 ${item.icon} ${item.name} (-¥${item.price})`, 'good');
    s.saveGame();
  },

  petCat: (catId) => {
    const s = get();
    const catDef = SHAHE_CATS.find((c) => c.id === catId);
    const prev = s.cats[catId];
    if (!catDef || !prev) return;

    soundEngine.playMeow();
    const firstMeet = !prev.discovered;
    const gain = prev.pettedToday ? 2 : 12;
    const nextAffection = Math.min(100, prev.affection + gain);

    set({
      cats: {
        ...s.cats,
        [catId]: {
          ...prev,
          discovered: true,
          affection: nextAffection,
          pettedToday: true,
        },
      },
      dailyCatsPetted: prev.pettedToday ? s.dailyCatsPetted : s.dailyCatsPetted + 1,
    });

    if (firstMeet) {
      soundEngine.playChime();
      s.addToast(`✨ 录入《沙河猫谱》：遇见了「${catDef.name}」(${catDef.breed})！`, 'good');
    } else if (!prev.pettedToday) {
      s.addToast(`♥ 摸了摸「${catDef.name}」，它舒服地打起了呼噜 (好感 +${gain})`, 'good');
    } else {
      s.addToast(`「${catDef.name}」蹭了蹭你的裤脚，喵~`, 'info');
    }
    s.saveGame();
  },

  feedCat: (catId, preferredItemId) => {
    const s = get();
    const catDef = SHAHE_CATS.find((c) => c.id === catId);
    const prev = s.cats[catId];
    if (!catDef || !prev) return false;

    let treatId = preferredItemId;
    if (!treatId) {
      const selected = s.inventory[s.selectedSlot];
      if (selected && ITEMS[selected.itemId]?.category === 'cat_treat') {
        treatId = selected.itemId;
      } else {
        const anyTreat = s.inventory.find((slot) => ITEMS[slot.itemId]?.category === 'cat_treat');
        treatId = anyTreat?.itemId;
      }
    }

    if (!treatId) {
      s.addToast('背包里没有猫条/冻干了，去沙河食堂小卖部买一点吧！', 'warn');
      return false;
    }

    const item = ITEMS[treatId];
    if (!s.removeItem(treatId, 1)) return false;

    soundEngine.playMeow();
    soundEngine.playChime();
    const gain = item.catAffection ?? 20;
    const nextAffection = Math.min(100, prev.affection + gain);

    set({
      cats: {
        ...s.cats,
        [catId]: {
          ...prev,
          discovered: true,
          affection: nextAffection,
          fedToday: true,
        },
      },
    });
    s.addToast(`🐟 投喂「${catDef.name}」${item.name}，它开心极了！(好感 +${gain})`, 'good');
    s.saveGame();
    return true;
  },

  discoverLandmark: (landmarkId) => {
    const s = get();
    if (s.discoveredLandmarks.includes(landmarkId)) return;
    const def = LANDMARKS.find((l) => l.id === landmarkId);
    if (!def) return;
    soundEngine.playChime();
    set({ discoveredLandmarks: [...s.discoveredLandmarks, landmarkId] });
    s.addToast(`📍 发现沙河地标：${def.name}！`, 'good');
    s.saveGame();
  },

  doStudy: (locationName, energyCost, xpGain, stipend) => {
    const s = get();
    if (s.energy < energyCost) {
      s.addToast('精力不足啦！去食堂吃点东西或回雁北园宿舍休息吧。', 'warn');
      return;
    }
    soundEngine.playChime();
    // 消耗精力，推进 90 分钟
    const nextEnergy = Math.max(0, s.energy - energyCost);
    set({
      energy: nextEnergy,
      studyXp: s.studyXp + xpGain,
      money: s.money + stipend,
      dailyStudyGained: s.dailyStudyGained + xpGain,
      dailyMoneyEarned: s.dailyMoneyEarned + stipend,
    });
    get().tickMinutes(90);
    s.addToast(`📚 在${locationName}专注学习 1.5 小时：学术 +${xpGain}，补助 +¥${stipend}`, 'good');
    s.saveGame();
  },

  doRun: () => {
    const s = get();
    if (s.ranToday) {
      s.addToast('今天已经在沙河操场跑过步啦，明天再来锻炼吧！', 'info');
      return;
    }
    if (s.energy < 20) {
      s.addToast('精力不足 20，先吃饱再来夜跑吧！', 'warn');
      return;
    }
    soundEngine.playChime();
    set({
      energy: s.energy - 20,
      maxEnergy: Math.min(160, s.maxEnergy + 5),
      ranToday: true,
    });
    get().tickMinutes(45);
    s.addToast('🏃 在沙河体育场完成校园跑！精力上限永久 +5！', 'good');
    s.saveGame();
  },

  claimDailyParcel: () => {
    const s = get();
    if (s.parcelClaimedToday) {
      s.addToast('今天的快递盲盒已经领过啦，明天再来菜鸟驿站看看吧！', 'info');
      return;
    }
    soundEngine.playCoin();
    const pool = ['cat_strip', 'iced_americano', 'ginkgo_bookmark', 'bupt_badge', 'freeze_dried'];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const item = ITEMS[picked];
    set({ parcelClaimedToday: true });
    s.addItem(picked, 1);
    s.addToast(`📦 菜鸟驿站拆快递：获得了 ${item.icon} ${item.name}！`, 'good');
    s.saveGame();
  },

  sleepToNextDay: (passedOut = false) => {
    const s = get();
    soundEngine.playSleep();
    const summary: DaySummary = {
      day: s.day,
      catsPetted: s.dailyCatsPetted,
      studyGained: s.dailyStudyGained,
      moneyEarned: s.dailyMoneyEarned,
      passedOut,
    };

    const resetCats: Record<string, CatProgress> = {};
    for (const [id, c] of Object.entries(s.cats)) {
      resetCats[id] = { ...c, pettedToday: false, fedToday: false };
    }

    const nextEnergy = passedOut ? Math.floor(s.maxEnergy * 0.75) : s.maxEnergy;

    set({
      day: s.day + 1,
      hour: 7,
      minute: 30,
      energy: nextEnergy,
      cats: resetCats,
      parcelClaimedToday: false,
      ranToday: false,
      dailyCatsPetted: 0,
      dailyStudyGained: 0,
      dailyMoneyEarned: 0,
      dialog: null,
      activePanel: 'none',
      daySummary: summary,
      scene: 'DormScene',
    });
    get().saveGame();
    eventBus.emit('force-scene', { scene: 'DormScene', x: 7, y: 6 });
  },

  closeDaySummary: () => set({ daySummary: null }),

  saveGame: () => {
    const s = get();
    const payload: PersistedState = {
      day: s.day,
      hour: s.hour,
      minute: s.minute,
      energy: s.energy,
      maxEnergy: s.maxEnergy,
      money: s.money,
      studyXp: s.studyXp,
      scene: s.scene,
      inventory: s.inventory,
      selectedSlot: s.selectedSlot,
      cats: s.cats,
      discoveredLandmarks: s.discoveredLandmarks,
      parcelClaimedToday: s.parcelClaimedToday,
      ranToday: s.ranToday,
      dailyCatsPetted: s.dailyCatsPetted,
      dailyStudyGained: s.dailyStudyGained,
      dailyMoneyEarned: s.dailyMoneyEarned,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  },

  resetGame: () => {
    localStorage.removeItem(SAVE_KEY);
    const fresh = createInitialState();
    set({
      ...fresh,
      activePanel: 'none',
      dialog: null,
      daySummary: null,
      interactPrompt: null,
    });
    eventBus.emit('force-scene', { scene: 'DormScene', x: 7, y: 6 });
    get().addToast('已重置存档，欢迎重新开启沙河校园物语！', 'info');
  },
}));
