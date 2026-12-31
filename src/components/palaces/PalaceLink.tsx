import React from 'react';
import { StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { palaceOfPlace } from '../../constants/palaces';
import { t } from '../../i18n';

/** 상세 화면에서 궁궐 산책으로 들어가는 줄. 궁궐이 아니면 아무것도 보여주지 않는다. */
const PalaceLink = ({ placeId, style }: { placeId: string; style?: StyleProp<ViewStyle> }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const match = palaceOfPlace(placeId);
  if (!match) return null;
  const { palace, index } = match;

  const open = () =>
    index === undefined
      ? router.push({ pathname: '/palaces/[id]', params: { id: palace.id } })
      : router.push({ pathname: '/palaces/walk', params: { id: palace.id, spot: palace.spots[index].id } });

  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.8}
      onPress={open}
      style={[styles.card, { backgroundColor: theme.colors.background }, style]}
    >
      <Icon name="footsteps" size={22} color={theme.colors.primary} />
      <View style={styles.body}>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.title, { color: theme.colors.black }]}>
          {t('궁궐 산책 · {name}', { name: palace.name })}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
          {index === undefined
            ? t('해설을 들으며 {count}곳을 걸어 보세요', { count: palace.spots.length })
            : t('해설을 듣고, 숨은 것도 찾아보세요')}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  body: {
    flex: 1,
    marginHorizontal: 14,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },
});

export default PalaceLink;
