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

export const NEARBY_KINDS = [
  { code: 'all', label: '전체' },
  { code: '11', label: '국보' },
  { code: '12', label: '보물' },
  { code: '13', label: '사적' },
];
