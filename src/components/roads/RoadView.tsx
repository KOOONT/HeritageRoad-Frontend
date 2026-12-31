import React, { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import RoadMap from './RoadMap';
import RoadStopList from './RoadStopList';
import { openHeritageDetail } from '../common/HeritageRow';
import { STAMP_COLOR } from '../../constants/ui';
import { useRoadGuide } from '../../hooks/guide/useRoadGuide';
import { useVisits } from '../../hooks/visits/useVisits';
import { RoadStop } from '../../types';
import { formatDistance } from '../../utils/geo';
import { totalDistanceMeters } from '../../utils/road';
import { t } from '../../i18n';

export type RoadAction = { icon: string; label: string; onPress: () => void; destructive?: boolean };

type Props = {
  label: string;
  title: string;
  /** 제목 아래 한 줄 소개 (추천 코스) */
  description?: string;
  /** 장소 수와 거리 대신 보여줄 말 (시간에 맞춘 코스) */
  meta?: string;
  stops: RoadStop[];
  /** 지도 위에 놓는 것 */
  header?: ReactNode;
  actions: RoadAction[];
  footer?: ReactNode;
};

/** 코스 한 개를 지도, 이름, 버튼, 장소 순서로 보여준다. 내 코스와 공유받은 코스가 같이 쓴다. */
const RoadView = ({ label, title, description, meta, stops, header, actions, footer }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { isVisited } = useVisits();
  const total = totalDistanceMeters(stops);
  const { loaded: guideLoaded, start, progressOf } = useRoadGuide();
  const visitedCount = stops.filter(isVisited).length;
  const progress = progressOf(stops);
  const openStop = (stop: RoadStop) => openHeritageDetail(router, stop);

  const openGuide = () => {
    if (progress === null) {
      // 이미 다녀온 곳은 건너뛰고 시작한다. 모두 다녀왔으면 처음부터.
      start(
        title,
        stops,
        Math.max(
          0,
          stops.findIndex((stop) => !isVisited(stop)),
        ),
      );
    }
    router.push('/roads/guide');
  };

  return (
    <ScrollView style={{ backgroundColor: theme.colors.grey5 }} contentContainerStyle={styles.content}>
      {header}
      <RoadMap stops={stops} onPressStop={openStop} />

      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.label, { color: theme.colors.primary }]}>{label}</Text>
        <Text style={[styles.title, { color: theme.colors.black }]} lineBreakStrategyIOS="hangul-word">
          {title}
        </Text>
        {Boolean(description) && (
          <Text style={[styles.description, { color: theme.colors.black }]} lineBreakStrategyIOS="hangul-word">
            {description}
          </Text>
        )}
        <Text style={[styles.meta, { color: theme.colors.grey0 }]}>
          {meta ??
            (stops.length > 1
              ? t('{count}곳 · 순서대로 이은 직선거리 {distance}', {
                  count: stops.length,
                  distance: formatDistance(total),
                })
              : t('{count}곳', { count: stops.length }))}
        </Text>
        {visitedCount > 0 && (
          <Text style={styles.visited}>
            {visitedCount === stops.length
              ? t('{count}곳을 모두 다녀왔어요!', { count: stops.length })
              : t('{count}곳 중 {visitedCount}곳 방문', { count: stops.length, visitedCount })}
          </Text>
        )}
        {stops.length > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            disabled={!guideLoaded}
            onPress={openGuide}
            style={[styles.guide, { backgroundColor: theme.colors.primary }]}
          >
            <Icon name="walk" size={20} color="#FFFFFF" />
            <Text style={styles.guideText}>
              {progress === null
                ? t('코스 따라가기')
                : t('이어서 따라가기 ({progress}/{count})', { progress: progress + 1, count: stops.length })}
            </Text>
          </TouchableOpacity>
        )}
        {actions.length > 0 && (
          <View style={[styles.actions, { borderColor: theme.colors.grey4 }]}>
            {actions.map((action) => {
              const color = action.destructive ? '#E5484D' : theme.colors.primary;
              return (
                <TouchableOpacity
                  key={action.label}
                  accessibilityRole="button"
                  activeOpacity={0.7}
                  onPress={action.onPress}
                  style={styles.action}
                >
                  <View style={[styles.actionIcon, { backgroundColor: theme.colors.grey5 }]}>
                    <Icon name={action.icon} size={22} color={color} />
                  </View>
                  <Text
                    lineBreakStrategyIOS="hangul-word"
                    maxFontSizeMultiplier={1.5}
                    style={[styles.actionLabel, { color: theme.colors.black }]}
                  >
                    {action.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('코스 순서')}</Text>
        <RoadStopList stops={stops} onPressStop={openStop} />
      </View>

      {footer}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  meta: {
    fontSize: 14,
    marginTop: 6,
  },
  visited: {
    color: STAMP_COLOR,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 6,
  },
  guide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 16,
  },
  guideText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  action: {
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
    minWidth: 64,
    flexShrink: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});

export default RoadView;
