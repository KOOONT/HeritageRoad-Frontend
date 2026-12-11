import * as Location from 'expo-location';

import { distanceMeters, LatLng } from './geo';

/** 도장을 찍을 수 있는 종목: 국보, 보물, 사적 */
export const VISIT_KINDS = ['11', '12', '13'];

/** 궁궐·산성 같은 사적은 넓은데 좌표는 한 점뿐이라서 더 멀리서도 인정한다. */
export const visitRadiusMeters = (kdcd: string) => (kdcd === '13' ? 500 : 200);

const MAX_ACCURACY_ALLOWANCE_M = 100;
const LOCATE_TIMEOUT_MS = 15000;

/** 반경 안에 있는지. 건물 사이에서는 GPS가 튀므로, 휴대폰이 알려준 오차만큼(최대 100m) 봐준다. */
export const isWithin = (distance: number, accuracy: number | null | undefined, radius: number) =>
  distance <= radius + Math.min(accuracy ?? 0, MAX_ACCURACY_ALLOWANCE_M);

export type VisitCheck =
  | { result: 'arrived' }
  | { result: 'far'; distance: number }
  | { result: 'denied'; canAskAgain: boolean }
  | { result: 'unavailable' };

const currentPosition = () => {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('location timeout')), LOCATE_TIMEOUT_MS);
  });
  return Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), timeout]).finally(() =>
    clearTimeout(timer),
  );
};

/**
 * 지금 그 국가유산 근처에 있는지 확인한다. 예전 위치로 도장이 찍히지 않게 현재 위치를 새로 받는다.
 * 위치는 거리 계산에만 쓰고 저장하거나 서버로 보내지 않는다.
 */
export const checkVisit = async (target: LatLng, kdcd: string): Promise<VisitCheck> => {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== Location.PermissionStatus.GRANTED) {
      return { result: 'denied', canAskAgain: permission.canAskAgain };
    }
    const { coords } = await currentPosition();
    const distance = distanceMeters({ latitude: coords.latitude, longitude: coords.longitude }, target);
    return isWithin(distance, coords.accuracy, visitRadiusMeters(kdcd))
      ? { result: 'arrived' }
      : { result: 'far', distance };
  } catch {
    return { result: 'unavailable' };
  }
};

/** 1765411200000 → "2025.12.11" */
export const formatVisitDate = (time: number) => {
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
};
