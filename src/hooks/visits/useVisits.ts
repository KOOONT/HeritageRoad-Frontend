import { useCallback, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { RootState } from '../../redux/store';
import { setVisits } from '../../redux/slices/visitsSlice';
import { Visit } from '../../types';
import { onRestore } from '../../utils/restore';
import { deletePhoto } from '../../utils/photos';
import { heritageKey } from '../nearby/useThumbnails';

const STORAGE_KEY = STORAGE_KEYS.visits;

type HeritageId = { kdcd: string; asno: string; ctcd: string };

// 항상 마지막으로 저장한 목록을 가리킨다. 다 불러오기 전에 도장을 찍어도 예전 기록을 덮어쓰지 않는다.
let loadPromise: Promise<Visit[]> | null = null;
onRestore(() => {
  loadPromise = null;
});
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Visit[]) : []))
      .catch(() => []);
  }
  return loadPromise;
};

/** 방문 도장. 로그인 없이 이 휴대폰에만 저장한다. 최근에 찍은 것이 앞에 온다. */
export const useVisits = () => {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.visits.items);
  const loaded = useSelector((state: RootState) => state.visits.loaded);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setVisits(stored)));
    }
  }, [loaded, dispatch]);

  const byKey = useMemo(() => new Map(items.map((visit) => [heritageKey(visit), visit])), [items]);

  const update = useCallback(
    async (change: (current: Visit[]) => Visit[]) => {
      const next = change(await loadFromStorage());
      loadPromise = Promise.resolve(next);
      dispatch(setVisits(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  const addVisit = useCallback(
    (item: Omit<Visit, 'visitedAt'>) =>
      update((current) =>
        current.some((visit) => heritageKey(visit) === heritageKey(item))
          ? current
          : [{ ...item, visitedAt: Date.now() }, ...current],
      ),
    [update],
  );

  /** 도장을 지운다. 도장에 남긴 일기와 사진도 함께 지워진다. */
  const removeVisit = useCallback(
    (item: HeritageId) =>
      update((current) => {
        deletePhoto(current.find((visit) => heritageKey(visit) === heritageKey(item))?.photo);
        return current.filter((visit) => heritageKey(visit) !== heritageKey(item));
      }),
    [update],
  );

  /** 방문 일기를 고친다. 바꾼 항목만 넘긴다. 더 쓰지 않는 사진은 지운다. */
  const saveDiary = useCallback(
    (item: HeritageId, change: Partial<Pick<Visit, 'note' | 'photo'>>) =>
      update((current) =>
        current.map((visit) => {
          if (heritageKey(visit) !== heritageKey(item)) return visit;
          const next = { ...visit, ...change };
          if (visit.photo !== next.photo) deletePhoto(visit.photo);
          return { ...next, note: next.note?.trim() || undefined };
        }),
      ),
    [update],
  );

  const getVisit = useCallback((item: HeritageId) => byKey.get(heritageKey(item)), [byKey]);
  const isVisited = useCallback((item: HeritageId) => byKey.has(heritageKey(item)), [byKey]);

  return { items, loaded, addVisit, removeVisit, saveDiary, getVisit, isVisited };
};
