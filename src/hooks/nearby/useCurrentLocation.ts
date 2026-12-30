import { useCallback, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';

import { LatLng } from '../../utils/geo';

export type LocationStatus =
  | 'checking' // 권한 확인 중
  | 'locating' // 위치 가져오는 중
  | 'ready' // 위치 있음
  | 'denied' // 권한 거부 (설정에서 바꿔야 함)
  | 'undetermined' // 아직 묻지 않음
  | 'unavailable'; // 권한은 있는데 위치를 못 가져옴 (위치 서비스 꺼짐 등)

/** 화면에 다시 들어왔을 때 위치를 새로 가져오는 간격 */
const REFRESH_MS = 60 * 1000;

/**
 * 현재 위치. 위치는 이 기기 안에서만 쓰고 서버로 보내지 않는다.
 * 화면에 들어오면 이미 허용된 경우에만 바로 위치를 가져오고, 처음이면 사용자가 버튼을 눌렀을 때 권한을 묻는다.
 */
export const useCurrentLocation = () => {
  const [status, setStatus] = useState<LocationStatus>('checking');
  const [coords, setCoords] = useState<LatLng | null>(null);

  const locatedAt = useRef(0);

  const locate = useCallback(async () => {
    locatedAt.current = Date.now();
    setStatus('locating');
    try {
      // 마지막으로 알려진 위치를 먼저 보여주고, 정확한 위치로 바꾼다.
      const last = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 });
      if (last) {
        setCoords({ latitude: last.coords.latitude, longitude: last.coords.longitude });
        setStatus('ready');
      }
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ latitude: current.coords.latitude, longitude: current.coords.longitude });
      setStatus('ready');
    } catch {
      setStatus((prev) => (prev === 'ready' ? prev : 'unavailable'));
    }
  }, []);

  const requestPermission = useCallback(async () => {
    const { status: permission, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    if (permission === Location.PermissionStatus.GRANTED) {
      await locate();
    } else {
      setStatus(canAskAgain ? 'undetermined' : 'denied');
    }
  }, [locate]);

  // 탭 화면은 한 번 열면 계속 살아 있어서, 들어올 때마다 권한과 위치를 다시 확인한다.
  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { status: permission, canAskAgain } = await Location.getForegroundPermissionsAsync();
        if (permission === Location.PermissionStatus.GRANTED) {
          if (Date.now() - locatedAt.current > REFRESH_MS) await locate();
        } else if (permission === Location.PermissionStatus.DENIED && !canAskAgain) {
          setStatus('denied');
        } else {
          setStatus('undetermined');
        }
      })();
    }, [locate]),
  );

  return { status, coords, requestPermission, refresh: locate };
};
