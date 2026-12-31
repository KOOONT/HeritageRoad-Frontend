import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../common/NetworkImage';
import { CURATED_ROADS, TRAVEL_LABELS } from '../../constants/curatedRoads';
import { useThumbnailMap, withImageWidth } from '../../hooks/nearby/useThumbnails';
import { t } from '../../i18n';

const CARD_WIDTH = 248;
const CARD_GAP = 12;
/** 카드 크기가 정해져 있어서, 글자는 이만큼까지만 키운다. */
const CARD_TEXT_SCALE = 1.4;
const COVER_IDS = CURATED_ROADS.map((road) => road.cover);

/** 추천 국보로드 카드를 가로로 넘겨 본다. 홈과 나만의 국보로드 화면이 같이 쓴다. */
const CuratedRoadCards = ({ inset = 20 }: { inset?: number }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const thumbnail = useThumbnailMap(COVER_IDS);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={CARD_WIDTH + CARD_GAP}
      snapToAlignment="start"
      contentContainerStyle={{ paddingHorizontal: inset }}
    >
      {CURATED_ROADS.map((road, index) => {
        const imageUrl = thumbnail(road.cover);
        return (
          <TouchableOpacity
            key={road.id}
            accessibilityRole="button"
            accessibilityLabel={t('{title}, {region}, {count}곳', { title: road.title, region: road.region, count: road.stops.length })}
            activeOpacity={0.85}
            onPress={() => router.push({ pathname: '/curated/[id]', params: { id: road.id } })}
            style={[
              styles.card,
              { backgroundColor: theme.colors.background },
              index === CURATED_ROADS.length - 1 && styles.lastCard,
            ]}
          >
            <NetworkImage
              uri={imageUrl ? withImageWidth(imageUrl, 520) : null}
              style={[styles.cover, { backgroundColor: theme.colors.grey4 }]}
            >
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.55)']} style={styles.shade} />
              <View style={styles.region}>
                <Icon name="location" size={11} color="#FFFFFF" />
                <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={styles.regionText}>{road.region}</Text>
              </View>
              <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={styles.coverMeta}>{t('{count}곳 · {travel}', { count: road.stops.length, travel: TRAVEL_LABELS[road.travel] })}</Text>
            </NetworkImage>
            <View style={styles.body}>
              <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={[styles.title, { color: theme.colors.black }]}>
                {road.title}
              </Text>
              <Text
                numberOfLines={2}
                lineBreakStrategyIOS="hangul-word"
                maxFontSizeMultiplier={CARD_TEXT_SCALE}
                style={[styles.summary, { color: theme.colors.grey0 }]}
              >
                {road.summary}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    marginRight: CARD_GAP,
    borderRadius: 14,
    overflow: 'hidden',
  },
  lastCard: {
    marginRight: 0,
  },
  cover: {
    width: CARD_WIDTH,
    height: 140,
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
  },
  region: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  regionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 3,
  },
  coverMeta: {
    position: 'absolute',
    left: 12,
    bottom: 10,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  summary: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
    minHeight: 38,
  },
});

export default CuratedRoadCards;
