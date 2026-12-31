import { localize, pick } from '../i18n';

/**
 * 시대별 둘러보기. code는 국가유산청 시대 코드(ccbaPcd1)이고, 백엔드 /api/heritage-search?era= 로 넘긴다.
 * 한 시대에 코드가 여럿이면(예: 삼국시대 → 신라·백제·고구려·가야) 화면에서 나라를 골라 본다.
 */
export type EraPeriod = { code: string; label: string };

export type Era = {
  id: string;
  name: string;
  /** 홈 카드에 쓰는 짧은 이름 */
  short: string;
  years: string;
  summary: string;
  color: string;
  periods: EraPeriod[];
  /** 처음 보여줄 종목. 선사시대는 국보가 거의 없어 사적부터 보여준다. */
  defaultKind: string;
};

export const ERAS: Era[] = localize([
  {
    id: 'prehistory',
    name: '선사시대',
    short: '선사',
    years: '약 70만 년 전 ~ 기원 전후',
    summary: '돌과 청동, 철로 도구를 만들던 때예요. 집터와 고인돌, 조개무지가 남아 있어요.',
    color: '#8D6E63',
    periods: [
      { code: '01', label: '선사 전반' },
      { code: '03', label: '구석기' },
      { code: '05', label: '청동기' },
      { code: '07', label: '철기' },
    ],
    defaultKind: '13',
  },
  {
    id: 'three-kingdoms',
    name: '삼국시대',
    short: '삼국',
    years: '기원전 1세기 ~ 676',
    summary: '고구려·백제·신라와 가야가 함께 있던 때예요. 성과 왕릉, 절터가 많이 남았어요.',
    color: '#6A4C93',
    periods: [
      { code: '13', label: '신라' },
      { code: '12', label: '백제' },
      { code: '11', label: '고구려' },
      { code: '14', label: '가야' },
      { code: '10', label: '삼국 전반' },
    ],
    defaultKind: '11',
  },
  {
    id: 'unified-silla',
    name: '통일신라',
    short: '통일신라',
    years: '676 ~ 935',
    summary: '신라가 삼국을 하나로 모은 뒤의 시대예요. 불국사와 석굴암이 이때 지어졌어요.',
    color: '#B7791F',
    periods: [{ code: '20', label: '통일신라' }],
    defaultKind: '11',
  },
  {
    id: 'goryeo',
    name: '고려시대',
    short: '고려',
    years: '918 ~ 1392',
    summary: '불교 문화가 꽃피고 청자와 목판 인쇄가 빛난 시대예요.',
    color: '#2E7D6B',
    periods: [{ code: '30', label: '고려' }],
    defaultKind: '11',
  },
  {
    id: 'joseon',
    name: '조선시대',
    short: '조선',
    years: '1392 ~ 1897',
    summary: '한양을 도읍으로 500년 넘게 이어진 시대예요. 궁궐과 성곽, 서원이 많이 남았어요.',
    color: '#0B609D',
    periods: [{ code: '40', label: '조선' }],
    defaultKind: '11',
  },
  {
    id: 'modern',
    name: '근대',
    short: '근대',
    years: '1897 ~ 1945',
    summary: '대한제국과 일제강점기에 세워진 건물과 기념물이에요.',
    color: '#5C6B7A',
    periods: [
      { code: '45', label: '대한제국' },
      { code: '50', label: '일제강점기' },
    ],
    defaultKind: '13',
  },
]);

export const findEra = (id?: string) => ERAS.find((era) => era.id === id) ?? ERAS[0];

export const ERA_KINDS = [
  { code: '11', label: pick('국보', 'National Treasures') },
  { code: '12', label: pick('보물', 'Treasures') },
  { code: '13', label: pick('사적', 'Historic Sites') },
];
