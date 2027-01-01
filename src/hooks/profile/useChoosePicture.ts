import { Alert } from 'react-native';

import { PictureId } from '../../constants/profile';
import { t } from '../../i18n';
import { useProfile } from './useProfile';

/** 프로필 그림을 유산 그림으로 바꾼다. 내 사진을 쓰고 있으면 사진이 지워지므로 먼저 물어본다. */
export const useChoosePicture = () => {
  const { profile, updateProfile } = useProfile();

  return (picture: PictureId) => {
    if (!profile.photo) {
      updateProfile({ picture });
      return;
    }
    Alert.alert(t('유산 그림으로 바꿀까요?'), t('지금 쓰는 사진은 앱에서 지워져요. 앨범의 원본은 그대로 있어요.'), [
      { text: t('취소'), style: 'cancel' },
      { text: t('바꾸기'), onPress: () => updateProfile({ picture, photo: undefined }) },
    ]);
  };
};
