import { Alert, Linking } from 'react-native';

/** 카카오맵 길찾기를 연다. 앱이 없으면 웹으로 열린다. */
export const openKakaoDirections = (title: string | undefined, latitude: string | number, longitude: string | number) => {
  const url = title
    ? `https://map.kakao.com/link/to/${encodeURIComponent(title)},${latitude},${longitude}`
    : `https://map.kakao.com/link/to/${latitude},${longitude}`;

  Linking.openURL(url).catch(() => Alert.alert('길찾기', '카카오맵을 열 수 없어요.'));
};
