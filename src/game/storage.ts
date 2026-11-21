import AsyncStorage from '@react-native-async-storage/async-storage';
import { LevelId, PermanentProgress } from './types';

export const PROGRESS_KEY = 'evicted-raccoon-progress-v1';

export const EMPTY_PROGRESS: PermanentProgress = {
  completions: {},
  bestTimes: {},
  rewards: [],
};

export async function loadProgress(): Promise<PermanentProgress> {
  const raw = await AsyncStorage.getItem(PROGRESS_KEY);
  if (!raw) return EMPTY_PROGRESS;
  const parsed = JSON.parse(raw);
  if (
    typeof parsed !== 'object' ||
    !parsed.completions ||
    !parsed.bestTimes ||
    !Array.isArray(parsed.rewards)
  ) {
    throw new Error('Unreadable saved data');
  }
  return parsed as PermanentProgress;
}

export async function saveProgress(progress: PermanentProgress): Promise<void> {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export async function clearProgress(): Promise<void> {
  await AsyncStorage.removeItem(PROGRESS_KEY);
}

export function isUnlocked(levelId: LevelId, progress: PermanentProgress): boolean {
  if (levelId === 'dorm') return true;
  if (levelId === 'library') return progress.completions.dorm != null;
  return progress.completions.library != null;
}
