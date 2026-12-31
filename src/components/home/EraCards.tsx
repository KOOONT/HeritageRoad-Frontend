import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';

import { ERAS } from '../../constants/eras';

const CARD_WIDTH = 112;
/** 카드 폭이 정해져 있어서, 글자는 이만큼까지만 키운다. */
const CARD_TEXT_SCALE = 1.4;

/** 둘러보기의 시대별 둘러보기: 선사시대부터 근대까지 시대 순으로 놓은 카드 */
const EraCards = () => {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {ERAS.map((era, index) => (
        <TouchableOpacity
          key={era.id}
          accessibilityRole="button"
          accessibilityLabel={`${era.name}, ${era.years}`}
          activeOpacity={0.85}
          onPress={() => router.push({ pathname: '/eras', params: { era: era.id } })}
          style={[
            styles.card,
            { backgroundColor: theme.colors.background },
            index === ERAS.length - 1 && styles.lastCard,
          ]}
        >
          <View style={[styles.band, { backgroundColor: era.color }]} />
          <Text maxFontSizeMultiplier={CARD_TEXT_SCALE} style={[styles.order, { color: theme.colors.grey0 }]}>{String(index + 1).padStart(2, '0')}</Text>
          <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={[styles.name, { color: theme.colors.black }]}>
            {era.short}
          </Text>
          <Text
            numberOfLines={2}
            lineBreakStrategyIOS="hangul-word"
            maxFontSizeMultiplier={CARD_TEXT_SCALE}
            style={[styles.years, { color: theme.colors.grey0 }]}
          >
            {era.years}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 20,
  },
  card: {
    width: CARD_WIDTH,
    marginRight: 10,
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 12,
  },
  lastCard: {
    marginRight: 0,
  },
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  order: {
    fontSize: 12,
    fontWeight: '700',
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 4,
  },
  years: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
    minHeight: 32,
  },
});

export default EraCards;
