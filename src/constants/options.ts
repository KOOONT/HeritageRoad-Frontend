import { pick } from '../i18n';

export const LATITUDE_DELTA = 0.02;
export const LONGITUDE_DELTA = 0.02;

export const RECOMMEND = pick(
  ['창덕궁', '해인사', '경주', '경복궁', '불국사', '석굴암', '덕수궁', '종묘', '화성', '서원', '하회', '제주', '고창'],
  ['Changdeokgung', 'Haeinsa', 'Gyeongju', 'Gyeongbokgung', 'Bulguksa', 'Seokguram', 'Jongmyo', 'Hwaseong', 'Pagoda', 'Seowon', 'Hahoe', 'Jeju'],
);
export const TYPES_NAME: { [key: string]: string } = {
  '12': '관광지', 
  '32': '숙박',
  '39': '음식점'
};