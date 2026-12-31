import { t, isEnglish } from '../i18n';
import { cityName, districtName } from '../i18n/heritage';

/** 지역을 보여주는 글. 사는 곳이 정해지지 않은 동물 등은 원본에 '기타'와 '.'으로 들어 있어 '전국'으로 바꾼다. */
export const formatRegion = (city?: string | null, district?: string | null) => {
  if (isEnglish) {
    if (city?.trim() === '기타') return t('전국');
    const names = [
      districtName(city?.trim() ?? '', district?.trim() ?? ''),
      cityName(city?.trim() ?? '', district?.trim()),
    ];
    return names.filter(Boolean).join(', ');
  }
  const parts = [city, district].map((part) => (part ?? '').trim()).filter((part) => part && part !== '.');
  const text = parts.join(' ');
  return text === '기타' ? t('전국') : text;
};
