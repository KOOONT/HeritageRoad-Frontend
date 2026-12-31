import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { setProfile } from '../../redux/slices/profileSlice';
import { RootState } from '../../redux/store';
import { Profile } from '../../types';
import { deletePhoto } from '../../utils/photos';
import { onRestore } from '../../utils/restore';

const STORAGE_KEY = STORAGE_KEYS.profile;

// 항상 마지막으로 저장한 내용을 가리킨다.
let loadPromise: Promise<Profile> | null = null;
onRestore(() => {
  loadPromise = null;
});
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Profile) : {}))
      .catch(() => ({}));
  }
  return loadPromise;
};

/** 내 프로필. 로그인 없이 이 휴대폰에만 저장한다. */
export const useProfile = () => {
  const dispatch = useDispatch();
  const { profile, loaded } = useSelector((state: RootState) => state.profile);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setProfile(stored)));
    }
  }, [loaded, dispatch]);

  /** 바꾼 항목만 넘긴다. 더 쓰지 않는 사진은 지운다. */
  const updateProfile = useCallback(
    async (change: Partial<Profile>) => {
      const current = await loadFromStorage();
      const next = { ...current, ...change };
      if (current.photo !== next.photo) deletePhoto(current.photo);
      loadPromise = Promise.resolve(next);
      dispatch(setProfile(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  return { profile, loaded, updateProfile };
};
