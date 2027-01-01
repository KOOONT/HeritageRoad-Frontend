import { RefObject } from 'react';
import { Alert, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import { t } from '../i18n';

/** 화면의 한 부분을 이미지로 만들어 공유 창을 연다. 보낼 곳은 사용자가 고른다. */
export const shareImage = async (ref: RefObject<View>, fileName: string, dialogTitle: string) => {
  try {
    const uri = await captureRef(ref, { format: 'png', quality: 1, fileName });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle });
  } catch {
    Alert.alert(t('공유하지 못했어요'), t('잠시 뒤에 다시 시도해 주세요.'));
  }
};
