import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';

import { LatLng } from '../../utils/geo';

export type WatchedPosition = LatLng & { accuracy: number | null };
export type WatchStatus = 'locating' | 'ready' | 'denied' | 'unavailable';

/**
 * 걷는 동안 현재 위치를 계속 받는다. 다른 화면으로 가면 멈추고, 백그라운드에서는 받지 않는다.
 * 위치는 거리 계산에만 쓰고 저장하거나 서버로 보내지 않는다.
 */
export const useWatchLocation = () => {
  const [status, setStatus] = useState<WatchStatus>('locating');
  const [position, setPosition] = useState<WatchedPosition | null>(null);
  const [attempt, setAttempt] = useState(0);

  const watch = useCallback(() => {
    let cancelled = false;
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (permission.status !== Location.PermissionStatus.GRANTED) {
          setStatus('denied');
          return;
        }
        const started = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 3000 },
          ({ coords }) => {
            if (cancelled) return;
            setPosition({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
            setStatus('ready');
          },
        );
        // 시작을 기다리는 사이에 화면을 나갔으면 바로 멈춘다.
        if (cancelled) started.remove();
        else subscription = started;
      } catch {
        if (!cancelled) setStatus('unavailable');
      }
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
    // attempt가 바뀌면 처음부터 다시 시작한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);
  useFocusEffect(watch);

  // 설정에서 권한이나 위치 서비스를 켜고 돌아오면 다시 시작한다.
  useEffect(() => {
    if (status !== 'denied' && status !== 'unavailable') return undefined;
    const listener = AppState.addEventListener('change', async (state) => {
      if (state !== 'active') return;
      const permission = await Location.getForegroundPermissionsAsync();
      if (permission.status === Location.PermissionStatus.GRANTED) {
        setStatus('locating');
        setAttempt((current) => current + 1);
      }
    });
    return () => listener.remove();
  }, [status]);

  return { status, position };
};
