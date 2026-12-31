import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { setPalaceFound } from '../../redux/slices/palacesSlice';
import { RootState } from '../../redux/store';
import { PalacesState } from '../../types';
import { onRestore } from '../../utils/restore';

const STORAGE_KEY = STORAGE_KEYS.palaces;

type Found = PalacesState['found'];

// 항상 마지막으로 저장한 내용을 가리킨다. 바꿀 때는 뒤에 이어 붙인다.
let latest: Promise<Found> | null = null;
onRestore(() => {
  latest = null;
});
const loadFromStorage = () => {
  if (!latest) {
    latest = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Found) : {}))
      .catch(() => ({}));
  }
  return latest;
};

/** 궁궐 산책에서 찾은 것. 로그인 없이 이 휴대폰에만 저장한다. */
export const usePalaces = () => {
  const dispatch = useDispatch();
  const { found, loaded } = useSelector((state: RootState) => state.palaces);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setPalaceFound(stored)));
    }
  }, [loaded, dispatch]);

  /** 찾았다고 표시하거나, 잘못 눌렀으면 지운다. */
  const toggleFound = useCallback(
    async (palaceId: string, spotId: string) => {
      latest = loadFromStorage().then((stored) => {
        const spots = stored[palaceId] ?? [];
        const next = spots.includes(spotId) ? spots.filter((id) => id !== spotId) : [...spots, spotId];
        return { ...stored, [palaceId]: next };
      });
      const next = await latest;
      dispatch(setPalaceFound(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  return { found, loaded, toggleFound };
};
