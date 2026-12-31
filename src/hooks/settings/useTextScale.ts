import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { RootState } from '../../redux/store';
import { setTextScale } from '../../redux/slices/settingsSlice';
import { t } from '../../i18n';

const STORAGE_KEY = 'textScale:v1';

/** 고를 수 있는 글자 크기. 휴대폰 설정의 글자 크기 위에 한 번 더 곱해진다. */
export const TEXT_SCALES = [
  { value: 0.9, label: t('작게') },
  { value: 1, label: t('보통') },
  { value: 1.15, label: t('크게') },
  { value: 1.3, label: t('아주 크게') },
];

let loadPromise: Promise<number> | null = null;
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const value = raw ? Number(raw) : 1;
        return TEXT_SCALES.some((scale) => scale.value === value) ? value : 1;
      })
      .catch(() => 1);
  }
  return loadPromise;
};

/** 상세 화면 글자 크기. 이 휴대폰에만 저장한다. */
export const useTextScale = () => {
  const dispatch = useDispatch();
  const textScale = useSelector((state: RootState) => state.settings.textScale);
  const loaded = useSelector((state: RootState) => state.settings.loaded);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setTextScale(stored)));
    }
  }, [loaded, dispatch]);

  const changeTextScale = useCallback(
    (value: number) => {
      dispatch(setTextScale(value));
      loadPromise = Promise.resolve(value);
      AsyncStorage.setItem(STORAGE_KEY, String(value)).catch(() => {});
    },
    [dispatch],
  );

  return { textScale, changeTextScale };
};
