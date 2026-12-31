import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import NetworkImage from '../common/NetworkImage';
import { PALACES } from '../../constants/palaces';
import { usePalaces } from '../../hooks/palaces/usePalaces';
import { t } from '../../i18n';

const CARD_WIDTH = 212;
const CARD_HEIGHT = 176;
const CARD_GAP = 12;
/** 카드 크기가 정해져 있어서, 글자는 이만큼까지만 키운다. */
const CARD_TEXT_SCALE = 1.3;

/** 둘러보기에서 가로로 넘겨 보는 궁궐 카드 */
const PalaceCards = () => {
  const router = useRouter();
  const { found } = usePalaces();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={CARD_WIDTH + CARD_GAP}
      snapToAlignment="start"
      contentContainerStyle={styles.content}
    >
      {PALACES.map((palace, index) => {
        const count = found[palace.id]?.length ?? 0;
        const progress =
          count > 0
            ? t('{total}곳 중 {count}곳에서 찾았어요', { total: palace.spots.length, count })
            : t('{count}곳', { count: palace.spots.length });
        return (
          <TouchableOpacity
            key={palace.id}
            accessibilityRole="button"
            accessibilityLabel={`${palace.name}, ${progress}, ${palace.summary}`}
            activeOpacity={0.85}
            onPress={() => router.push({ pathname: '/palaces/[id]', params: { id: palace.id } })}
            style={index < PALACES.length - 1 && styles.gap}
          >
            <NetworkImage uri={palace.cover} style={styles.card}>
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.85)']}
                locations={[0.1, 0.45, 1]}
                style={styles.shade}
              />
              <View style={styles.body}>
                <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={styles.progress}>
                  {progress}
                </Text>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  numberOfLines={1}
                  maxFontSizeMultiplier={CARD_TEXT_SCALE}
                  style={styles.name}
                >
                  {palace.name}
                </Text>
                <Text
                  numberOfLines={2}
                  lineBreakStrategyIOS="hangul-word"
                  maxFontSizeMultiplier={CARD_TEXT_SCALE}
                  style={styles.summary}
                >
                  {palace.summary}
                </Text>
              </View>
            </NetworkImage>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
  },
  gap: {
    marginRight: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 14,
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
  },
  body: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
  },
  progress: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
  },
  summary: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
});

export default PalaceCards;
