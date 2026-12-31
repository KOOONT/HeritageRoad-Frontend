import { provinceOfCode } from '../constants/regions';
import { isEnglish } from '../i18n';
import { districtName, englishItems, heritageName } from '../i18n/heritage';
import { HeritageItem, HeritageLocation } from '../types';

// 영어는 'Jongno-gu'를 'jongnogu'로 찾는 것처럼 붙임표나 쉼표를 빼고 비교한다.
const normalize = (value: string) => value.replace(isEnglish ? /[\s\-'’.,()]/g : /\s/g, '').toLowerCase();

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
    [
      item.name,
      item.city,
      item.district,
      ...(province ? (province.aliases as readonly string[]) : []),
      ...(isEnglish ? [heritageName(item), districtName(item.city, item.district), ...(province?.english ?? [])] : []),
    ].join('|'),
  );
  return words.every((word) => haystack.includes(word));
};

/** 서버는 한국어 이름으로만 찾는다. 한글이 없는 검색어는 앱에 넣어 둔 영어 이름에서 찾는다. */
export const searchesInApp = (keyword: string) => isEnglish && !/[가-힣]/.test(keyword);

/** 영어 이름과 시군구로 찾는다. 이름에 맞는 곳을 지역만 맞는 곳보다 먼저 보여준다. */
export const searchEnglish = (keyword: string, regionCodes?: readonly string[]): HeritageItem[] => {
  const words = searchWords(keyword);
  const byName: HeritageItem[] = [];
  const byRegion: HeritageItem[] = [];
  englishItems().forEach((item) => {
    if (regionCodes && !regionCodes.includes(item.ccbaCtcd)) return;
    const name = normalize(item.ccbaMnm1);
    if (words.every((word) => name.includes(word))) {
      byName.push(item);
      return;
    }
    const place = `${name}|${normalize(districtName(item.ccbaCtcdNm, item.ccsiName))}`;
    if (words.every((word) => place.includes(word))) byRegion.push(item);
  });
  return [...byName, ...byRegion];
};
