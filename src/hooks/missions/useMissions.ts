import { useCallback, useMemo } from 'react';

import { matchesTheme, MISSION_GOALS, MISSION_IDS, MissionId, STAMP_MISSIONS } from '../../constants/missions';
import { HeritageLocation } from '../../types';
import { isInWeek, missionsOfWeek, weekOfDay } from '../../utils/missions';
import { heritageKey } from '../nearby/useThumbnails';
import { useSaved } from '../saved/useSaved';
import { useDayNumber } from '../today/useToday';
import { useVisits } from '../visits/useVisits';
import { useMissionRecords } from './useMissionRecords';

type Place = Pick<HeritageLocation, 'kdcd' | 'asno' | 'ctcd' | 'name'>;

/** 이번 주 미션과 진행 상황. 저장(♡)과 방문 도장은 이미 있는 기록에서 센다. */
export const useMissions = () => {
  const day = useDayNumber();
  const week = weekOfDay(day);
  const { theme, province } = useMemo(() => missionsOfWeek(week), [week]);
  const { weeks, loaded: recordsLoaded, updateWeek } = useMissionRecords();
  const { items: saved, loaded: savedLoaded } = useSaved();
  const { items: visits, loaded: visitsLoaded } = useVisits();

  const record = weeks[week];
  const name = `${theme.name} · ${province.name}`;

  const isInProvince = useCallback(
    (item: { ctcd: string }) => (province.codes as readonly string[]).includes(item.ctcd),
    [province],
  );

  const missions = useMemo(() => {
    const counts: Record<MissionId, number> = {
      look: record?.viewed.length ?? 0,
      save: saved.filter((item) => isInProvince(item) && isInWeek(item.savedAt, week)).length,
      stamp: visits.filter((visit) => isInWeek(visit.visitedAt, week)).length,
    };
    return MISSION_IDS.map((id) => {
      const goal = MISSION_GOALS[id];
      const done = Boolean(record?.done.includes(id)) || counts[id] >= goal;
      return { id, goal, done, count: done ? goal : counts[id] };
    });
  }, [record, saved, visits, isInProvince, week]);

  const doneCount = missions.filter((mission) => mission.done).length;

  /** 이번 주 주제에 맞는 곳을 살펴봤을 때만 기록한다. */
  const markViewed = useCallback(
    (item: Place) => {
      if (!matchesTheme(theme, item)) return;
      const key = heritageKey(item);
      updateWeek(week, name, ({ viewed }) => (viewed.includes(key) ? {} : { viewed: [...viewed, key] }));
    },
    [theme, week, name, updateWeek],
  );

  const saveDone = useCallback(
    (ids: MissionId[]) => updateWeek(week, name, ({ done }) => ({ done: [...new Set([...done, ...ids])] })),
    [week, name, updateWeek],
  );

  return {
    day,
    week,
    theme,
    province,
    name,
    missions,
    doneCount,
    hasStamp: doneCount >= STAMP_MISSIONS,
    loaded: recordsLoaded && savedLoaded && visitsLoaded,
    viewed: record?.viewed ?? [],
    recordedDone: record?.done ?? [],
    isInProvince,
    markViewed,
    saveDone,
  };
};
