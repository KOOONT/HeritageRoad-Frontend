import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import NetworkImage from '../common/NetworkImage';
import { STORIES } from '../../constants/stories';
import { t } from '../../i18n';

const CARD_WIDTH = 196;
const CARD_HEIGHT = 256;
const CARD_GAP = 12;
/** 카드 크기가 정해져 있어서, 글자는 이만큼까지만 키운다. */
const CARD_TEXT_SCALE = 1.4;

/** 홈에서 가로로 넘겨 보는 숨은 이야기 카드 */
const StoryCards = () => {
  const router = useRouter();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={CARD_WIDTH + CARD_GAP}
      snapToAlignment="start"
      contentContainerStyle={styles.content}
    >
      {STORIES.map((story, index) => (
        <TouchableOpacity
          key={story.id}
          accessibilityRole="button"
          accessibilityLabel={t('숨은 이야기, {title}, {who}', { title: story.title, who: story.who })}
          activeOpacity={0.85}
          onPress={() => router.push({ pathname: '/stories/[id]', params: { id: story.id } })}
          style={index < STORIES.length - 1 && styles.gap}
        >
          <NetworkImage uri={story.cover} style={styles.card}>
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.85)']}
              locations={[0.2, 0.5, 1]}
              style={styles.shade}
            />
            <View style={styles.body}>
              <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={styles.who}>{story.who}</Text>
              <Text
                numberOfLines={3}
                lineBreakStrategyIOS="hangul-word"
                maxFontSizeMultiplier={CARD_TEXT_SCALE}
                style={styles.title}
              >
                {story.title}
              </Text>
            </View>
          </NetworkImage>
        </TouchableOpacity>
      ))}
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
  body: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
  },
  who: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '800',
    marginTop: 4,
  },
});

export default StoryCards;
