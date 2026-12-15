import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { dayNumberOf, treasureOrder } from '../../utils/todayHeritage';
import { useHeritageLocations } from '../nearby/useHeritageLocations';

/** 오늘 날짜 번호. 앱을 켜 둔 채 날이 바뀌면 다시 돌아왔을 때 새 날짜로 바뀐다. */
export const useDayNumber = () => {
  const [day, setDay] = useState(() => dayNumberOf(new Date()));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setDay(dayNumberOf(new Date()));
    });
    return () => subscription.remove();
  }, []);

  return day;
};

/** 하루에 하나씩 보여 줄 국보 순서와 오늘 날짜 */
export const useToday = () => {
  const day = useDayNumber();
  const { data, isPending, isError, refetch } = useHeritageLocations();
  const order = useMemo(() => treasureOrder(data?.items ?? []), [data]);

  return { day, order, isPending, isError, refetch };
};
