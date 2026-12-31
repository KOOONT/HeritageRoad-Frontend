import React, { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import FindCard from './FindCard';
import { openHeritageDetail } from '../common/HeritageRow';
import NetworkImage from '../common/NetworkImage';
import { PalaceSpot } from '../../constants/palaces';
import { RoadStop } from '../../types';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

type Props = {
  spot: PalaceSpot;
  index: number;
  total: number;
  /** 이곳의 국가유산. 좌표 목록을 아직 못 받았으면 없다. */
  place?: RoadStop;
  found: boolean;
  textScale: number;
  /** 지금 읽어 주는 문단. 듣고 있지 않으면 없다. */
  reading?: number;
  narration: ReactNode;
  onToggleFound: () => void;
};

/** 궁궐 산책의 한 곳: 사진, 오는 길, 해설, 찾아보세요 */
const SpotPage = ({ spot, index, total, place, found, textScale, reading, narration, onToggleFound }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { height } = useWindowDimensions();
  const size = 18 * textScale;

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <NetworkImage uri={spot.photo} proxyWidth={900} style={{ height: Math.round(height * 0.27) }} />
      <View style={styles.body}>
        <Text style={[styles.order, { color: theme.colors.primary }]}>
          {t('{total}곳 중 {index}번째', { total, index: index + 1 })}
        </Text>
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.name, { color: theme.colors.black, fontSize: 25 * textScale, lineHeight: 33 * textScale }]}
        >
          {spot.name}
        </Text>
        {spot.way && (
          <View style={styles.way}>
            <Icon name="footsteps-outline" size={17} color={theme.colors.grey0} />
            <Text
              lineBreakStrategyIOS="hangul-word"
              style={[
                styles.wayText,
                { color: theme.colors.grey0, fontSize: 15 * textScale, lineHeight: 22 * textScale },
              ]}
            >
              {spot.way}
            </Text>
          </View>
        )}
        <View style={styles.narration}>{narration}</View>
        {spot.text.map((paragraph, at) => (
          <Text
            key={paragraph}
            lineBreakStrategyIOS="hangul-word"
            style={[
              styles.paragraph,
              { color: theme.colors.black, fontSize: size, lineHeight: Math.round(size * 1.65) },
              reading === at && styles.reading,
            ]}
          >
            {paragraph}
          </Text>
        ))}
        <FindCard spot={spot} found={found} textScale={textScale} onToggle={onToggleFound} />
        {place && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('{name} 자세히 보기', { name: heritageName(place) })}
            activeOpacity={0.7}
            onPress={() => openHeritageDetail(router, place)}
            style={styles.place}
          >
            <Text style={[styles.placeText, { color: theme.colors.primary }]}>
              {t('{name} 자세히 보기', { name: heritageName(place) })}
            </Text>
            <Icon name="chevron-forward" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 28,
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  order: {
    fontSize: 14,
    fontWeight: '700',
  },
  name: {
    fontWeight: '800',
    marginTop: 4,
  },
  way: {
    flexDirection: 'row',
    marginTop: 8,
  },
  wayText: {
    flex: 1,
    marginLeft: 6,
  },
  narration: {
    marginTop: 18,
  },
  paragraph: {
    marginBottom: 12,
  },
  reading: {
    backgroundColor: 'rgba(2, 203, 221, 0.28)',
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 12,
  },
  placeText: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
    marginRight: 4,
  },
});

export default SpotPage;
