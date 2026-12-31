import * as Location from 'expo-location';

import { HERITAGE_KINDS } from '../constants/regions';
import { Visit } from '../types';
import { distanceMeters, LatLng } from './geo';
import { isEnglish } from '../i18n';

const NATURAL_MONUMENT = '16';
const VISIT_KINDS = HERITAGE_KINDS.map((kind) => kind.code);
/** 천연기념물 중 동물이나 동물이 사는 곳. 사람이 찾아가면 방해가 되고, 막혀 있는 곳도 많다. */
const WILDLIFE = /번식지|서식지|산양$|어름치$|오계$|제주마$|삽살개$/;

export const isWildlife = (item: { kdcd: string; name: string }) =>
  item.kdcd === NATURAL_MONUMENT && WILDLIFE.test(item.name);

/** 도장을 찍거나 코스에 담을 수 있는 곳 */
export const isVisitPlace = (item: { kdcd: string; name: string }) =>
  VISIT_KINDS.includes(item.kdcd) && !isWildlife(item);

/** 궁궐·산성·계곡·숲은 넓은데 좌표는 한 점뿐이라서 더 멀리서도 인정한다. */
const WIDE_RADIUS_M: Record<string, number> = { '13': 500, '15': 1000, '16': 500 };
export const visitRadiusMeters = (kdcd: string) => WIDE_RADIUS_M[kdcd] ?? 200;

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
  if (isEnglish) return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
};

/** 1765411200000 → "2025년 12월" */
export const formatVisitMonth = (time: number) => {
  const date = new Date(time);
  if (isEnglish) return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
};

export const MAX_DIARY_NOTE = 200;

/** 방문 일기를 남긴 도장인지 */
export const hasDiary = (visit: Pick<Visit, 'note' | 'photo'>) => Boolean(visit.note || visit.photo);
