/** 위치 권한이 없거나 다른 곳을 보고 싶을 때 고를 수 있는 대표 지역 (국가유산이 많이 모인 곳 위주) */
export const NEARBY_REGIONS = [
  { name: '서울', latitude: 37.5665, longitude: 126.978 },
  { name: '수원', latitude: 37.2866, longitude: 127.0119 },
  { name: '강릉', latitude: 37.7519, longitude: 128.8761 },
  { name: '공주', latitude: 36.4466, longitude: 127.119 },
  { name: '부여', latitude: 36.2757, longitude: 126.9099 },
  { name: '전주', latitude: 35.8150, longitude: 127.1530 },
  { name: '광주', latitude: 35.1595, longitude: 126.8526 },
  { name: '안동', latitude: 36.5684, longitude: 128.7294 },
  { name: '경주', latitude: 35.8350, longitude: 129.2190 },
  { name: '부산', latitude: 35.1796, longitude: 129.0756 },
  { name: '제주', latitude: 33.4996, longitude: 126.5312 },
];

export const NEARBY_RADII_KM = [1, 5, 10, 30];

/** 좌표 목록에 있는 종목 (국가유산청 종목 코드) */
export const HERITAGE_KINDS = [
  { code: '11', label: '국보' },
  { code: '12', label: '보물' },
  { code: '13', label: '사적' },
  { code: '15', label: '명승' },
  { code: '16', label: '천연기념물' },
];

export const NEARBY_KINDS = [{ code: 'all', label: '전체' }, ...HERITAGE_KINDS];

/**
 * 시도. code는 국가유산청 검색에 쓰는 대표 코드이고, codes는 좌표 목록(ctcd)에 섞여 나오는 옛·새 코드다.
 * 광주와 전남은 국가유산청 자료에서 '전남광주'로 합쳐져 있다.
 */
export const PROVINCES = [
  { code: '11', codes: ['11'], name: '서울', aliases: ['서울', '서울시', '서울특별시'] },
  { code: '31', codes: ['31'], name: '경기', aliases: ['경기', '경기도'] },
  { code: '32', codes: ['32', '51'], name: '강원', aliases: ['강원', '강원도', '강원특별자치도'] },
  { code: '33', codes: ['33'], name: '충북', aliases: ['충북', '충청북도'] },
  { code: '34', codes: ['34'], name: '충남', aliases: ['충남', '충청남도'] },
  { code: '35', codes: ['35'], name: '전북', aliases: ['전북', '전라북도', '전북특별자치도'] },
  {
    code: '36',
    codes: ['24', '36', '52'],
    name: '전남광주',
    aliases: ['전남광주', '전남', '전라남도', '광주', '광주시', '광주광역시'],
  },
  { code: '37', codes: ['37'], name: '경북', aliases: ['경북', '경상북도'] },
  { code: '38', codes: ['38'], name: '경남', aliases: ['경남', '경상남도'] },
  { code: '50', codes: ['50'], name: '제주', aliases: ['제주', '제주도', '제주특별자치도'] },
  { code: '21', codes: ['21'], name: '부산', aliases: ['부산', '부산시', '부산광역시'] },
  { code: '22', codes: ['22'], name: '대구', aliases: ['대구', '대구시', '대구광역시'] },
  { code: '23', codes: ['23'], name: '인천', aliases: ['인천', '인천시', '인천광역시'] },
  { code: '25', codes: ['25'], name: '대전', aliases: ['대전', '대전시', '대전광역시'] },
  { code: '26', codes: ['26'], name: '울산', aliases: ['울산', '울산시', '울산광역시'] },
  { code: '45', codes: ['45'], name: '세종', aliases: ['세종', '세종시', '세종특별자치시'] },
] as const;

export type Province = (typeof PROVINCES)[number];

/** '경북', '경상북도' 같은 이름으로 시도를 찾는다. */
export const findProvince = (word: string): Province | undefined =>
  PROVINCES.find((province) => (province.aliases as readonly string[]).includes(word.trim()));

/** 좌표 목록의 ctcd(옛·새 코드 포함)로 시도를 찾는다. */
export const provinceOfCode = (ctcd: string): Province | undefined =>
  PROVINCES.find((province) => (province.codes as readonly string[]).includes(ctcd));

/**
 * 검색어에서 시도 이름을 떼어 낸다. '경북 석탑' → { province: 경북, keyword: '석탑' }
 * 시도 이름이 없으면 province는 undefined, keyword는 원래 검색어다.
 */
export const splitProvince = (text: string): { province?: Province; keyword: string } => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const index = words.findIndex((word) => findProvince(word));
  if (index < 0) return { keyword: words.join(' ') };
  const province = findProvince(words[index]);
  return { province, keyword: words.filter((_, i) => i !== index).join(' ') };
};
