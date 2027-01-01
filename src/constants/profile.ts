import { t } from '../i18n';

export const MAX_NICKNAME = 12;

/** 프로필에 고를 수 있는 유산 그림. 그림은 components/profile/HeritagePicture에 있다. */
export const PROFILE_PICTURES = [
  { id: 'cheomseongdae', label: t('첨성대') },
  { id: 'pagoda', label: t('석탑') },
  { id: 'gate', label: t('성문') },
  { id: 'bell', label: t('범종') },
  { id: 'celadon', label: t('청자') },
  { id: 'smile', label: t('얼굴무늬 수막새') },
  { id: 'moon-jar', label: t('달항아리') },
  { id: 'dabotap', label: t('다보탑') },
  { id: 'book', label: t('훈민정음') },
  { id: 'woodblock', label: t('팔만대장경') },
] as const;
export type PictureId = (typeof PROFILE_PICTURES)[number]['id'];
export const DEFAULT_PICTURE: PictureId = 'cheomseongdae';

/** 다녀온 곳(방문 도장) 수에 따른 칭호 */
export const HONORS = [
  { min: 0, title: t('설레는 여행자') },
  { min: 1, title: t('첫발을 뗀 여행자') },
  { min: 5, title: t('동네 답사꾼') },
  { min: 15, title: t('유산 탐험가') },
  { min: 30, title: t('유산 길잡이') },
  { min: 60, title: t('유산 박사') },
  { min: 100, title: t('유산 지킴이') },
];

/** 지금 칭호와 다음 칭호. 마지막 칭호면 next가 없다. */
export const honorOf = (visits: number) => {
  const index = HONORS.filter((honor) => visits >= honor.min).length - 1;
  return { ...HONORS[index], next: HONORS[index + 1] };
};
