import { useEffect } from 'react';

import { useMissions } from '../../hooks/missions/useMissions';

/** 어느 화면에서든 미션을 마치면 기록해 둔다. 나중에 저장을 취소하거나 도장을 지워도 마친 것은 남는다. */
const MissionTracker = () => {
  const { loaded, missions, recordedDone, saveDone } = useMissions();
  const missing = missions.filter((mission) => mission.done && !recordedDone.includes(mission.id)).map(({ id }) => id);
  const key = missing.join(',');

  useEffect(() => {
    if (loaded && missing.length > 0) saveDone(missing);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, key, saveDone]);

  return null;
};

export default MissionTracker;
