import { SaveState } from '../types/game';

const STORAGE_KEY = 'ekspedisi_budaya_nusantara_v1';

export function createInitialSave(): SaveState {
  return {
    version: 1,
    playerName: '',
    avatar: 'girl',
    lastScreen: 'title',
    activeRegionId: 'sumbar',
    visitedRegions: [],
    completedRegions: [],
    discoveredItems: [],
    regionQuizAnswered: [],
    completedMissions: [],
    coins: 0,
    stars: 0,
    hasBadge: false,
    hasChest: false,
    homeIntroSeen: false,
    quizAnswers: {},
    quizCompleted: false,
    quizScore: 0,
    quizCorrectCount: 0,
    huntProgress: 0,
    matchRoundCompleted: 0,
    mapChallengeProgress: 0,
  };
}

export function loadSave(): SaveState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.playerName) {
      return null;
    }
    return {
      ...createInitialSave(),
      ...parsed,
    };
  } catch {
    return null;
  }
}

export function persistSave(save: SaveState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasPlayableSave(): boolean {
  const s = loadSave();
  return Boolean(s && s.playerName && s.playerName.trim().length > 0);
}
