import { MISSION_PROVINCES, themeOfWeek } from '../constants/missions';
import { PROVINCES } from '../constants/regions';
import { heritageKey } from '../hooks/nearby/useThumbnails';
import { HeritageLocation } from '../types';
import { dateOfDay, hash } from './todayHeritage';
import { isEnglish, translate } from '../i18n';

/** 날짜 번호가 들어 있는 주. 월요일에 바뀐다. (날짜 번호 0은 1970년 1월 1일 목요일) */
export const weekOfDay = (day: number) => Math.floor((day + 3) / 7);

/** 그 주 월요일의 날짜 번호 */
export const firstDayOfWeek = (week: number) => week * 7 - 3;

/** 시각(ms)이 그 주에 들어 있는지 */
export const isInWeek = (time: number, week: number) =>
  time >= dateOfDay(firstDayOfWeek(week)).getTime() && time < dateOfDay(firstDayOfWeek(week + 1)).getTime();

const shortDate = (day: number) => {
  const date = dateOfDay(day);
  if (isEnglish) return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${date.getMonth() + 1}.${date.getDate()}`;
};

/** "12.21 ~ 12.27" */
export const formatWeek = (week: number) =>
  `${shortDate(firstDayOfWeek(week))} ${isEnglish ? '–' : '~'} ${shortDate(firstDayOfWeek(week) + 6)}`;

/** 그 주가 시작한 해 */
export const yearOfWeek = (week: number) => dateOfDay(firstDayOfWeek(week)).getFullYear();

/** 도장에 새긴 이름을 보여줄 언어로 바꾼다. 기록에는 '돌탑 · 경북'처럼 한국어로 남아 있다. */
export const missionStampName = (name: string) => name.split(' · ').map(translate).join(' · ');

/** 그 주의 주제와 지역. 모든 휴대폰에서 같다. */
export const missionsOfWeek = (week: number) => {
  const code = MISSION_PROVINCES[week % MISSION_PROVINCES.length];
  return {
    theme: themeOfWeek(week),
    province: PROVINCES.find((province) => province.code === code)!,
  };
};

/** 매주 다른 곳이 먼저 보이게 섞는다. 같은 주에는 순서가 바뀌지 않는다. */
export const shuffleForWeek = (items: HeritageLocation[], week: number) =>
  items
    .map((item) => ({ item, order: hash(`${week}:${heritageKey(item)}`) }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
