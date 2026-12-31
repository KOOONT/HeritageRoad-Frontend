import { HeritageItem } from '../types';
import { PROVINCES } from '../constants/regions';
import { isEnglish } from '.';

type EnglishData = {
  cities: Record<string, string>;
  /** [시도, 시군구, 시군구의 영어 이름] */
  regions: [string, string, string][];
  /** 종목-번호 → [시도 코드, regions에서의 순서, 영어 이름] */
  names: Record<string, [string, number, string]>;
};

/** 앱에 넣어 둔 영어 이름과 지역 표. scripts/english/build_names.py로 만든다. */
const data: EnglishData | null = isEnglish ? require('../data/english.json') : null;
const districts = new Map(data?.regions.map(([city, district, name]) => [`${city}|${district}`, name]));

type Place = { kdcd: string; asno: string; name: string };

/** 보여줄 이름. 기록과 계산에는 늘 한국어 이름(item.name)을 쓴다. */
export const heritageName = ({ kdcd, asno, name }: Place) => data?.names[`${kdcd}-${asno}`]?.[2] ?? name;

/** 검색·추천 목록 항목의 이름 */
export const itemName = (item: Pick<HeritageItem, 'ccbaKdcd' | 'ccbaAsno' | 'ccbaMnm1'>) =>
  heritageName({ kdcd: item.ccbaKdcd, asno: item.ccbaAsno, name: item.ccbaMnm1 });

/** 자료에 따라 '경상북도', '전남광주통합특별시'처럼 긴 이름이 온다. */
const shortCity = (city: string) =>
  PROVINCES.find(({ name, aliases }) => city.startsWith(name) || (aliases as readonly string[]).includes(city))?.name ??
  city;

/** 시도 이름. '경북' → 'Gyeongbuk'. 자료에는 광주와 전남이 합쳐져 있어서, 구가 있으면 광주로 쓴다. */
export const cityName = (city: string, district?: string) =>
  data && shortCity(city) === '전남광주' && district?.endsWith('구')
    ? 'Gwangju'
    : (data?.cities[shortCity(city)] ?? city);

/** 시군구 이름. '경북', '경주시' → 'Gyeongju'. 구체적인 곳이 정해지지 않았으면 빈 글이다. */
export const districtName = (city: string, district: string) =>
  data ? (districts.get(`${shortCity(city)}|${district}`) ?? district) : district;

const KIND_NAMES: Record<string, string> = {
  '11': '국보',
  '12': '보물',
  '13': '사적',
  '15': '명승',
  '16': '천연기념물',
};

/** 영어로 찾을 때 쓰는 전체 목록. 좌표가 없는 국가유산도 들어 있다. 사진 주소는 비어 있다. */
export const englishItems = (): HeritageItem[] =>
  Object.entries(data?.names ?? {}).map(([key, [ctcd, region, name]]) => {
    const [kdcd, asno] = key.split('-');
    const [city, district] = data!.regions[region];
    return {
      ccbaKdcd: kdcd,
      ccbaAsno: asno,
      ccbaCtcd: ctcd,
      ccbaMnm1: name,
      ccmaName: KIND_NAMES[kdcd],
      ccbaCtcdNm: city,
      ccsiName: district,
      imageUrl: '',
    };
  });
