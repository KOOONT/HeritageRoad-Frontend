import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { RootState } from '../../redux/store';
import { DailySettings, setDaily } from '../../redux/slices/dailySlice';
import { t } from '../../i18n';

const STORAGE_KEY = 'dailyHeritage:v1';

/** 고를 수 있는 알림 시각 */
export const DAILY_HOURS = [
  { value: 7, label: t('오전 7시') },
  { value: 9, label: t('오전 9시') },
  { value: 12, label: t('낮 12시') },
  { value: 19, label: t('오후 7시') },
];
const DEFAULT_SETTINGS: DailySettings = { enabled: false, hour: 9 };

let loadPromise: Promise<DailySettings> | null = null;
const loadFromStorage = () => {
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const stored = raw ? (JSON.parse(raw) as Partial<DailySettings>) : {};
        return {
          enabled: stored.enabled === true,
          hour: DAILY_HOURS.some(({ value }) => value === stored.hour) ? stored.hour! : DEFAULT_SETTINGS.hour,
        };
      })
      .catch(() => DEFAULT_SETTINGS);
  }
  return loadPromise;
};

/** 오늘의 국보 알림 설정. 이 휴대폰에만 저장한다. 예약은 DailyNotifications가 이 값을 보고 한다. */
export const useDailySettings = () => {
  const dispatch = useDispatch();
  const { enabled, hour, loaded } = useSelector((state: RootState) => state.daily);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setDaily(stored)));
    }
  }, [loaded, dispatch]);

  const change = useCallback(
    (next: DailySettings) => {
      loadPromise = Promise.resolve(next);
      dispatch(setDaily(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  return { enabled, hour, loaded, change };
};
