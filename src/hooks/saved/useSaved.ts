import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { RootState } from '../../redux/store';
import { setSavedItems } from '../../redux/slices/savedSlice';
import { SavedHeritage } from '../../types';
import { onRestore } from '../../utils/restore';

const STORAGE_KEY = STORAGE_KEYS.saved;

export const savedKey = (item: { kdcd: string; asno: string; ctcd: string }) =>
  `${item.kdcd}-${item.asno}-${item.ctcd}`;

let loadPromise: Promise<SavedHeritage[]> | null = null;
onRestore(() => {
  loadPromise = null;
});
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as SavedHeritage[]) : []))
      .catch(() => []);
  }
  return loadPromise;
};

/** 저장(찜)한 국가유산. 로그인 없이 이 휴대폰에만 저장한다. 최근 저장한 것이 앞에 온다. */
export const useSaved = () => {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.saved.items);
  const loaded = useSelector((state: RootState) => state.saved.loaded);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setSavedItems(stored)));
    }
  }, [loaded, dispatch]);

  const persist = useCallback(
    (next: SavedHeritage[]) => {
      dispatch(setSavedItems(next));
      loadPromise = Promise.resolve(next);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  const isSaved = useCallback(
    (item: { kdcd: string; asno: string; ctcd: string }) => items.some((saved) => savedKey(saved) === savedKey(item)),
    [items],
  );

  const toggle = useCallback(
    (item: Omit<SavedHeritage, 'savedAt'>) => {
      const key = savedKey(item);
      if (items.some((saved) => savedKey(saved) === key)) {
        persist(items.filter((saved) => savedKey(saved) !== key));
        return false;
      }
      persist([{ ...item, savedAt: Date.now() }, ...items]);
      return true;
    },
    [items, persist],
  );

  const remove = useCallback(
    (item: { kdcd: string; asno: string; ctcd: string }) =>
      persist(items.filter((saved) => savedKey(saved) !== savedKey(item))),
    [items, persist],
  );

  return { items, loaded, isSaved, toggle, remove };
};
