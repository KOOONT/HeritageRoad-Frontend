import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { RootState } from '../../redux/store';
import { setGuide } from '../../redux/slices/guideSlice';
import { RoadGuide, RoadStop } from '../../types';
import { roadIds } from '../../utils/road';

const STORAGE_KEY = 'roadGuide:v1';

let loadPromise: Promise<RoadGuide | null> | null = null;
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as RoadGuide) : null))
      .catch(() => null);
  }
  return loadPromise;
};

/** 따라가는 중인 코스와 지금 순서. 앱을 껐다 켜도 이어서 갈 수 있게 이 휴대폰에 저장한다. */
export const useRoadGuide = () => {
  const dispatch = useDispatch();
  const active = useSelector((state: RootState) => state.guide.active);
  const loaded = useSelector((state: RootState) => state.guide.loaded);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setGuide(stored)));
    }
  }, [loaded, dispatch]);

  const update = useCallback(
    (next: RoadGuide | null) => {
      loadPromise = Promise.resolve(next);
      dispatch(setGuide(next));
      const saving = next
        ? AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        : AsyncStorage.removeItem(STORAGE_KEY);
      saving.catch(() => {});
    },
    [dispatch],
  );

  const start = useCallback(
    (title: string, stops: RoadStop[], index: number) => update({ title, stops, index }),
    [update],
  );
  const goTo = useCallback(
    (index: number) => {
      if (active) update({ ...active, index: Math.max(0, Math.min(index, active.stops.length)) });
    },
    [active, update],
  );
  const finish = useCallback(() => update(null), [update]);

  /** 이 코스를 따라가는 중이면 지금 순서, 아니면 null. 마친 코스는 따라가는 중이 아니다. */
  const progressOf = (stops: RoadStop[]) =>
    active && active.index < active.stops.length && roadIds(active.stops) === roadIds(stops) ? active.index : null;

  return { active, loaded, start, goTo, finish, progressOf };
};
