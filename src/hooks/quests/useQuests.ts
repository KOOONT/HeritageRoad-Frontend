import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { RootState } from '../../redux/store';
import { setQuests } from '../../redux/slices/questsSlice';
import { QuestDone, QuestProgress, QuestRecords } from '../../types';
import { onRestore } from '../../utils/restore';

const STORAGE_KEY = STORAGE_KEYS.quests;

// 항상 마지막으로 저장한 내용을 가리킨다.
let loadPromise: Promise<QuestRecords> | null = null;
onRestore(() => {
  loadPromise = null;
});
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => ({ progress: {}, done: {}, ...(raw ? JSON.parse(raw) : null) }) as QuestRecords)
      .catch(() => ({ progress: {}, done: {} }));
  }
  return loadPromise;
};

const without = <T>(record: Record<string, T>, id: string) => {
  const { [id]: _removed, ...rest } = record;
  return rest;
};

/** 이야기 속으로의 진행 상황과 기념 도장. 로그인 없이 이 휴대폰에만 저장한다. */
export const useQuests = () => {
  const dispatch = useDispatch();
  const { progress, done, loaded } = useSelector((state: RootState) => state.quests);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setQuests(stored)));
    }
  }, [loaded, dispatch]);

  const update = useCallback(
    async (change: (current: QuestRecords) => QuestRecords) => {
      const next = change(await loadFromStorage());
      loadPromise = Promise.resolve(next);
      dispatch(setQuests(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  const saveProgress = useCallback(
    (id: string, next: QuestProgress) =>
      update((current) => ({ ...current, progress: { ...current.progress, [id]: next } })),
    [update],
  );

  /** 이야기를 마치고 기념 도장을 남긴다. 걸어서 마친 적이 있으면 집에서 다시 해도 그 표시는 남긴다. */
  const complete = useCallback(
    (id: string, result: Omit<QuestDone, 'completedAt'>) =>
      update((current) => ({
        progress: without(current.progress, id),
        done: {
          ...current.done,
          [id]: {
            ...result,
            mode: current.done[id]?.mode === 'walk' ? 'walk' : result.mode,
            completedAt: Date.now(),
          },
        },
      })),
    [update],
  );

  return { progress, done, loaded, saveProgress, complete };
};
