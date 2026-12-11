import { useCallback, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { RootState } from '../../redux/store';
import { setVisits } from '../../redux/slices/visitsSlice';
import { Visit } from '../../types';
import { heritageKey } from '../nearby/useThumbnails';

const STORAGE_KEY = 'visits:v1';

type HeritageId = { kdcd: string; asno: string; ctcd: string };

// 항상 마지막으로 저장한 목록을 가리킨다. 다 불러오기 전에 도장을 찍어도 예전 기록을 덮어쓰지 않는다.
let loadPromise: Promise<Visit[]> | null = null;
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

  const removeVisit = useCallback(
    (item: HeritageId) => update((current) => current.filter((visit) => heritageKey(visit) !== heritageKey(item))),
    [update],
  );

  const getVisit = useCallback((item: HeritageId) => byKey.get(heritageKey(item)), [byKey]);
  const isVisited = useCallback((item: HeritageId) => byKey.has(heritageKey(item)), [byKey]);

  return { items, loaded, addVisit, removeVisit, getVisit, isVisited };
};
