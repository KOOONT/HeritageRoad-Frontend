import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { RootState } from '../../redux/store';
import { setRoads } from '../../redux/slices/roadsSlice';
import { Road, RoadStop } from '../../types';
import { onRestore } from '../../utils/restore';
import { pick } from '../../i18n';

const STORAGE_KEY = STORAGE_KEYS.roads;
export const MAX_ROAD_STOPS = 20;
export const MAX_ROAD_TITLE = 40;
export const DEFAULT_ROAD_TITLE = pick('나만의 국보로드', 'My Heritage Route');

let loadPromise: Promise<Road[]> | null = null;
onRestore(() => {
  loadPromise = null;
});
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Road[]) : []))
      .catch(() => []);
  }
  return loadPromise;
};

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** 나만의 국보로드(코스) 목록. 로그인 없이 이 휴대폰에만 저장한다. 최근에 고친 코스가 앞에 온다. */
export const useRoads = () => {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.roads.items);
  const loaded = useSelector((state: RootState) => state.roads.loaded);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setRoads(stored)));
    }
  }, [loaded, dispatch]);

  const persist = useCallback(
    (next: Road[]) => {
      dispatch(setRoads(next));
      loadPromise = Promise.resolve(next);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  /** 새 코스면 id를 만들어 저장하고, 있던 코스면 고친다. 저장한 코스를 돌려준다. */
  const saveRoad = useCallback(
    (road: { id?: string; title: string; stops: RoadStop[] }) => {
      const now = Date.now();
      const existing = road.id ? items.find((item) => item.id === road.id) : undefined;
      const saved: Road = {
        id: existing?.id ?? newId(),
        title: road.title.trim().slice(0, MAX_ROAD_TITLE) || DEFAULT_ROAD_TITLE,
        stops: road.stops.slice(0, MAX_ROAD_STOPS),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      persist([saved, ...items.filter((item) => item.id !== saved.id)]);
      return saved;
    },
    [items, persist],
  );

  const removeRoad = useCallback((id: string) => persist(items.filter((item) => item.id !== id)), [items, persist]);

  const getRoad = useCallback((id?: string) => items.find((item) => item.id === id), [items]);

  return { items, loaded, saveRoad, removeRoad, getRoad };
};
