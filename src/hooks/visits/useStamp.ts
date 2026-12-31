import { useState } from 'react';
import { Alert, Linking } from 'react-native';

import { Visit } from '../../types';
import { formatDistance, LatLng } from '../../utils/geo';
import { checkVisit, visitRadiusMeters } from '../../utils/visit';
import { useVisits } from './useVisits';
import { t } from '../../i18n';

/** 도장 찍기. 가까이 있으면 도장을 남기고 true, 아니면 이유를 알려주고 false를 돌려준다. */
export const useStamp = (item: Omit<Visit, 'visitedAt'>, location: LatLng) => {
  const { addVisit } = useVisits();
  const [checking, setChecking] = useState(false);

  const stamp = async () => {
    if (checking) return false;
    setChecking(true);
    const check = await checkVisit(location, item.kdcd);
    if (check.result === 'arrived') await addVisit(item);
    setChecking(false);

    if (check.result === 'far') {
      Alert.alert(
        t('아직 조금 멀어요'),
        t('지금 위치에서 약 {distance} 떨어져 있어요. {radius} 안으로 가면 도장을 찍을 수 있어요.', {
          distance: formatDistance(check.distance),
          radius: formatDistance(visitRadiusMeters(item.kdcd)),
        }),
        [{ text: t('확인') }],
      );
    } else if (check.result === 'denied') {
      Alert.alert(
        t('위치 권한이 필요해요'),
        t('가까이 있는지 확인할 때만 위치를 쓰고, 저장하거나 서버로 보내지 않아요.'),
        [
          { text: t('닫기'), style: 'cancel' },
          ...(check.canAskAgain ? [] : [{ text: t('설정 열기'), onPress: () => Linking.openSettings() }]),
        ],
      );
    } else if (check.result === 'unavailable') {
      Alert.alert(t('현재 위치를 확인하지 못했어요'), t('위치 서비스가 켜져 있는지 확인하고 다시 시도해 주세요.'), [
        { text: t('확인') },
      ]);
    }
    return check.result === 'arrived';
  };

  return { checking, stamp };
};
