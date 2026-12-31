import { Alert, Linking } from 'react-native';

import { t } from '../i18n';
import { PhotoSource, pickPhoto } from './photos';

const pick = async (source: PhotoSource, square: boolean) => {
  try {
    const picked = await pickPhoto(source, { square });
    if (picked.result === 'picked') return picked.uri;
    if (picked.result === 'denied') {
      Alert.alert(t('카메라 권한이 필요해요'), t('설정에서 카메라를 켜거나 앨범에서 사진을 골라 주세요.'), [
        { text: t('닫기'), style: 'cancel' },
        { text: t('설정 열기'), onPress: () => Linking.openSettings() },
      ]);
    }
  } catch {
    Alert.alert(t('사진을 넣지 못했어요'), t('다른 사진을 고르거나 잠시 뒤에 다시 시도해 주세요.'));
  }
  return null;
};

/** 앨범과 카메라 중에서 고르게 한 뒤 사진 한 장을 받는다. 결과는 임시 파일 주소이고, 그만두면 null */
export const choosePhoto = ({ square = false } = {}) =>
  new Promise<string | null>((resolve) => {
    Alert.alert(
      t('사진 넣기'),
      t('사진은 이 휴대폰에만 저장돼요.'),
      [
        { text: t('앨범에서 고르기'), onPress: () => resolve(pick('library', square)) },
        { text: t('사진 찍기'), onPress: () => resolve(pick('camera', square)) },
        { text: t('취소'), style: 'cancel', onPress: () => resolve(null) },
      ],
      { cancelable: true, onDismiss: () => resolve(null) },
    );
  });
