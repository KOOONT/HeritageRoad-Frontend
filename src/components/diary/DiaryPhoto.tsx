import React, { useState } from 'react';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { isPhotoName, photoUri } from '../../utils/photos';
import { t } from '../../i18n';

/** 방문 일기에 넣은 내 사진 */
const DiaryPhoto = ({ name, style }: { name: string; style: StyleProp<ViewStyle> }) => {
  const { theme } = useTheme();
  const [broken, setBroken] = useState(false);

  return (
    <View style={[styles.box, { backgroundColor: theme.colors.grey4 }, style]}>
      {isPhotoName(name) && !broken ? (
        <Image
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('내 사진')}
          source={{ uri: photoUri(name) }}
          style={styles.image}
          onError={() => setBroken(true)}
        />
      ) : (
        <Icon name="image-outline" size={28} color={theme.colors.grey3} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default DiaryPhoto;
