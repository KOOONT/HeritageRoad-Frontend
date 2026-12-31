import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import { STAMP_COLOR } from '../../constants/ui';
import { t } from '../../i18n';

type Props = {
  title: string;
  name: string;
  size?: number;
};

/** 이야기를 마치면 받는 기념 도장 */
const QuestStamp = ({ title, name, size = 190 }: Props) => {
  const scale = size / 190;

  return (
    <View
      accessible
      accessibilityLabel={t('기념 도장, {title}, {name}', { title, name })}
      style={[styles.outer, { width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(2, 4 * scale) }]}
    >
      <View style={[styles.inner, { borderRadius: size / 2, margin: 5 * scale }]}>
        <Icon name="star" size={22 * scale} color={STAMP_COLOR} />
        <Text
          allowFontScaling={false}
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[styles.title, { fontSize: 24 * scale, marginTop: 6 * scale }]}
        >
          {title}
        </Text>
        <Text
          allowFontScaling={false}
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[styles.name, { fontSize: 14 * scale, marginTop: 4 * scale }]}
        >
          {name}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    borderColor: STAMP_COLOR,
    transform: [{ rotate: '-6deg' }],
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: STAMP_COLOR,
    paddingHorizontal: 10,
  },
  title: {
    color: STAMP_COLOR,
    fontWeight: '800',
  },
  name: {
    color: STAMP_COLOR,
    fontWeight: '600',
  },
});

export default QuestStamp;
