import { provinceOfCode } from '../constants/regions';
import { HeritageLocation } from '../types';

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

/** 검색어를 낱말로 나눈다. '  경주  석탑 ' → ['경주', '석탑'] */
export const searchWords = (query: string) => query.trim().split(/\s+/).filter(Boolean).map(normalize);

/**
 * 좌표 목록에서 이름·지역으로 찾는다. 낱말이 모두 이름, 시군구, 시도(별칭 포함) 중 어딘가에 들어 있어야 한다.
 * 예: '경주' → 경주시의 국가유산, '경북 석탑' → 경북에 있는 석탑, '종로구' → 종로구의 국가유산
 */
export const matchesHeritage = (item: HeritageLocation, words: string[]) => {
  if (words.length === 0) return true;
  const province = provinceOfCode(item.ctcd);
  const haystack = normalize(
    [item.name, item.city, item.district, ...(province ? (province.aliases as readonly string[]) : [])].join('|'),
  );
  return words.every((word) => haystack.includes(word));
};
