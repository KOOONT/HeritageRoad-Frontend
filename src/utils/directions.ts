import { Alert, Linking, Platform } from 'react-native';
import { isEnglish, t } from '../i18n';

/**
 * 길찾기를 연다. 한국어는 카카오맵(앱이 없으면 웹), 영어는 카카오맵에 영어 안내가 적어서 휴대폰의 기본 지도를 쓴다.
 */
export const openDirections = (title: string | undefined, latitude: string | number, longitude: string | number) => {
  const url = isEnglish
    ? Platform.OS === 'ios'
      ? `https://maps.apple.com/?daddr=${latitude},${longitude}`
      : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
    : title
      ? `https://map.kakao.com/link/to/${encodeURIComponent(title)},${latitude},${longitude}`
      : `https://map.kakao.com/link/to/${latitude},${longitude}`;

  Linking.openURL(url).catch(() => Alert.alert(t('길찾기'), t('카카오맵을 열 수 없어요.')));
};
