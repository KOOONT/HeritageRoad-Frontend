import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { openHeritageDetail } from '../common/HeritageRow';
import NetworkImage from '../common/NetworkImage';
import { StoryBasis, StoryScene } from '../../constants/stories';
import { RoadStop } from '../../types';

const BASIS: Record<StoryBasis, { label: string; icon: string; color: string; darkColor: string }> = {
  record: { label: '기록에 남은 이야기', icon: 'document-text-outline', color: '#2E7D32', darkColor: '#66BB6A' },
  legend: { label: '전해 오는 이야기', icon: 'chatbubble-ellipses-outline', color: '#B7791F', darkColor: '#E0A84A' },
};

type Props = {
  scene: StoryScene;
  /** 장면의 국가유산. 좌표 목록을 아직 못 받았으면 없다. */
  place?: RoadStop;
  textScale: number;
};

/** 이야기의 한 장면: 사진, 글, 가서 볼 것 */
const StoryScenePage = ({ scene, place, textScale }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { height } = useWindowDimensions();
  const basis = BASIS[scene.basis];
  const basisColor = theme.mode === 'dark' ? basis.darkColor : basis.color;
  const size = 18 * textScale;

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <NetworkImage
        uri={scene.photo}
        proxyWidth={900}
        resizeMode={scene.contain ? 'contain' : 'cover'}
        style={[{ height: Math.round(height * 0.33) }, scene.contain && styles.contain]}
      />
      <View style={styles.body}>
        {place && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${place.name} 자세히 보기`}
            activeOpacity={0.7}
            hitSlop={8}
            onPress={() => openHeritageDetail(router, place)}
            style={styles.place}
          >
            <Icon name="location-sharp" size={15} color={theme.colors.primary} />
            <Text style={[styles.placeText, { color: theme.colors.primary }]}>{place.name}</Text>
            <Icon name="chevron-forward" size={14} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.black, fontSize: 24 * textScale, lineHeight: 32 * textScale }]}
        >
          {scene.title}
        </Text>
        {scene.text.map((paragraph) => (
          <Text
            key={paragraph}
            lineBreakStrategyIOS="hangul-word"
            style={[
              styles.paragraph,
              { color: theme.colors.black, fontSize: size, lineHeight: Math.round(size * 1.65) },
            ]}
          >
            {paragraph}
          </Text>
        ))}
        <View style={styles.basis}>
          <Icon name={basis.icon} size={15} color={basisColor} />
          <Text style={[styles.basisText, { color: basisColor }]}>{basis.label}</Text>
        </View>
        {scene.look && (
          <View style={[styles.look, { backgroundColor: theme.colors.grey5 }]}>
            <Text style={[styles.lookTitle, { color: theme.colors.black }]}>눈여겨보세요</Text>
            <Text
              lineBreakStrategyIOS="hangul-word"
              style={{ color: theme.colors.black, fontSize: 15 * textScale, lineHeight: 23 * textScale }}
            >
              {scene.look}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  contain: {
    backgroundColor: '#E9E4DA',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  placeText: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 3,
    marginRight: 2,
    flexShrink: 1,
  },
  title: {
    fontWeight: '800',
    marginTop: 8,
  },
  paragraph: {
    marginTop: 12,
  },
  basis: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  basisText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 5,
  },
  look: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  lookTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
});

export default StoryScenePage;
