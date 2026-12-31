import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../../components/common/NetworkImage';
import { findPalace, PALACE_GUIDE_URL } from '../../constants/palaces';
import { STAMP_COLOR } from '../../constants/ui';
import { usePalaces } from '../../hooks/palaces/usePalaces';
import { t } from '../../i18n';

/** 궁궐 한 곳: 소개, 관람 안내, 걷는 순서대로 이은 장소 */
const PalaceScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { found } = usePalaces();
  const palace = findPalace(id);

  if (!palace) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Text style={[styles.message, { color: theme.colors.black }]}>{t('궁궐을 찾을 수 없어요.')}</Text>
        <Button type="clear" onPress={() => router.navigate('/')}>
          {t('홈으로')}
        </Button>
      </View>
    );
  }

  const { spots } = palace;
  const foundSpots = found[palace.id] ?? [];
  const next = spots.find((spot) => !foundSpots.includes(spot.id));
  const started = foundSpots.length > 0;
  const walk = (spot: string) => router.push({ pathname: '/palaces/walk', params: { id: palace.id, spot } });

  return (
    <ScrollView style={{ backgroundColor: theme.colors.grey5 }} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: palace.name }} />
      <NetworkImage uri={palace.cover} proxyWidth={900} style={styles.cover} />

      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text accessibilityRole="header" style={[styles.name, { color: theme.colors.black }]}>
          {palace.name}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.intro, { color: theme.colors.black }]}>
          {palace.intro}
        </Text>
        <View style={styles.visit}>
          <Icon name="calendar-outline" size={17} color={theme.colors.grey0} />
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.visitText, { color: theme.colors.grey0 }]}>
            {palace.visit}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="link"
          activeOpacity={0.7}
          onPress={() => Linking.openURL(PALACE_GUIDE_URL).catch(() => {})}
          style={styles.guide}
        >
          <Text style={[styles.guideText, { color: theme.colors.primary }]}>{t('관람 시간과 예약 확인하기')}</Text>
          <Icon name="open-outline" size={15} color={theme.colors.primary} />
        </TouchableOpacity>
        <Button
          onPress={() => walk((next ?? spots[0]).id)}
          containerStyle={styles.start}
          buttonStyle={styles.startBody}
          titleStyle={styles.startText}
        >
          {!next ? t('다시 걷기') : started ? t('이어서 걷기') : t('산책 시작하기')}
        </Button>
      </View>

      <View style={styles.heading}>
        <Text accessibilityRole="header" style={[styles.headingText, { color: theme.colors.black }]}>
          {t('걷는 순서')}
        </Text>
        <Text style={[styles.count, { color: next ? theme.colors.grey0 : STAMP_COLOR }]}>
          {!next
            ? t('모두 찾았어요!')
            : started
              ? t('{total}곳 중 {count}곳에서 찾았어요', { total: spots.length, count: foundSpots.length })
              : t('{count}곳', { count: spots.length })}
        </Text>
      </View>

      <View style={[styles.list, { backgroundColor: theme.colors.background }]}>
        {spots.map((spot, index) => {
          const isFound = foundSpots.includes(spot.id);
          return (
            <TouchableOpacity
              key={spot.id}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}. ${spot.name}${isFound ? `, ${t('찾았어요')}` : ''}`}
              activeOpacity={0.7}
              onPress={() => walk(spot.id)}
              style={styles.row}
            >
              <NetworkImage uri={spot.photo} style={styles.thumbnail} />
              <Text lineBreakStrategyIOS="hangul-word" style={[styles.spot, { color: theme.colors.black }]}>
                {`${index + 1}. ${spot.name}`}
              </Text>
              <Icon
                name={isFound ? 'checkmark-circle' : 'chevron-forward'}
                size={isFound ? 24 : 18}
                color={isFound ? STAMP_COLOR : theme.colors.grey3}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <Text lineBreakStrategyIOS="hangul-word" style={[styles.source, { color: theme.colors.grey0 }]}>
        {t(
          '국가유산청의 궁궐 해설을 바탕으로 쉽게 풀어 썼어요. 사진도 국가유산청 자료예요. 공사나 행사로 볼 수 없는 곳이 있을 수 있어요.',
        )}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 16,
    marginBottom: 8,
  },
  cover: {
    width: '100%',
    aspectRatio: 1.7,
  },
  card: {
    padding: 20,
  },
  name: {
    fontSize: 25,
    fontWeight: '800',
  },
  intro: {
    fontSize: 16,
    lineHeight: 25,
    marginTop: 8,
  },
  visit: {
    flexDirection: 'row',
    marginTop: 14,
  },
  visitText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 6,
  },
  guide: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: 40,
    marginLeft: 23,
  },
  guideText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    marginRight: 4,
  },
  start: {
    borderRadius: 10,
    marginTop: 8,
  },
  startBody: {
    minHeight: 50,
  },
  startText: {
    fontSize: 16,
    fontWeight: '700',
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 10,
  },
  headingText: {
    fontSize: 18,
    fontWeight: '800',
    marginRight: 12,
  },
  count: {
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    marginHorizontal: 16,
    borderRadius: 14,
    paddingVertical: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  thumbnail: {
    width: 68,
    height: 52,
    borderRadius: 8,
  },
  spot: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    marginHorizontal: 14,
  },
  source: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 18,
    marginHorizontal: 24,
  },
});

export default PalaceScreen;
