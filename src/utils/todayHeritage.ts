import { HeritageLocation } from '../types';
import { heritageKey } from '../hooks/nearby/useThumbnails';
import { isEnglish } from '../i18n';

const DAY_MS = 24 * 60 * 60 * 1000;
const NATIONAL_TREASURE = '11';
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 휴대폰 날짜를 하루에 1씩 늘어나는 번호로 바꾼다. 같은 날이면 시각과 상관없이 같은 값이다. */
export const dayNumberOf = (date: Date) =>
  Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);

/** 날짜 번호가 가리키는 날의 hour시(휴대폰 시간대) */
export const dateOfDay = (dayNumber: number, hour = 0) => {
  const utc = new Date(dayNumber * DAY_MS);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), hour);
};

/** 20437 → "12월 15일 화요일" */
export const formatDay = (dayNumber: number) => {
  const date = dateOfDay(dayNumber);
  if (isEnglish) return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEKDAYS[date.getDay()]}요일`;
};

// FNV-1a. 지역·번호 순서대로 나오지 않게 국보를 섞는 데 쓴다.
export const hash = (value: string) => {
  let result = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    result ^= value.charCodeAt(i);
    result = Math.imul(result, 0x01000193);
  }
  return result >>> 0;
};

/**
 * 하루에 하나씩 보여 줄 국보의 순서. 모든 휴대폰에서 같고, 한 바퀴를 다 돌 때까지 겹치지 않는다.
 * 좌표 목록에 있는 국보(약 290건)만 쓴다.
 */
export const treasureOrder = (locations: HeritageLocation[]) =>
  locations
    .filter((item) => item.kdcd === NATIONAL_TREASURE)
    .map((item) => ({ item, order: hash(heritageKey(item)) }))
    .sort((a, b) => a.order - b.order || heritageKey(a.item).localeCompare(heritageKey(b.item)))
    .map(({ item }) => item);

export const treasureOfDay = (order: HeritageLocation[], dayNumber: number): HeritageLocation | undefined =>
  order[dayNumber % order.length];
