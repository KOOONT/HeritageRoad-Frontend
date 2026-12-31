import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { STAMP_MISSIONS } from '../../constants/missions';
import { STORAGE_KEYS } from '../../constants/storageKeys';
import { setMissionWeeks } from '../../redux/slices/missionsSlice';
import { RootState } from '../../redux/store';
import { MissionsState, MissionWeek } from '../../types';
import { onRestore } from '../../utils/restore';

const STORAGE_KEY = STORAGE_KEYS.missions;

type Weeks = MissionsState['weeks'];

// 항상 마지막으로 저장한 내용을 가리킨다. 바꿀 때는 뒤에 이어 붙여서, 거의 동시에 두 번 바꿔도 하나가 사라지지 않는다.
let latest: Promise<Weeks> | null = null;
onRestore(() => {
  latest = null;
});
const loadFromStorage = () => {
  if (!latest) {
    latest = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Weeks) : {}))
      .catch(() => ({}));
  }
  return latest;
};

/** 지난주까지의 기록은 도장을 받은 주만 남기고, 살펴본 곳 목록은 지운다. */
const tidy = (weeks: Weeks, current: number): Weeks =>
  Object.fromEntries(
    Object.entries(weeks)
      .filter(([week, record]) => Number(week) >= current || record.done.length >= STAMP_MISSIONS)
      .map(([week, record]) => [week, Number(week) >= current ? record : { ...record, viewed: [] }]),
  );

/** 주간 미션 기록. 로그인 없이 이 휴대폰에만 저장한다. */
export const useMissionRecords = () => {
  const dispatch = useDispatch();
  const { weeks, loaded } = useSelector((state: RootState) => state.missions);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setMissionWeeks(stored)));
    }
  }, [loaded, dispatch]);

  const updateWeek = useCallback(
    async (week: number, name: string, change: (current: MissionWeek) => Partial<MissionWeek>) => {
      latest = loadFromStorage().then((stored) => {
        const current = stored[week] ?? { viewed: [], done: [], name };
        return tidy({ ...stored, [week]: { ...current, ...change(current) } }, week);
      });
      const next = await latest;
      dispatch(setMissionWeeks(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  return { weeks, loaded, updateWeek };
};
