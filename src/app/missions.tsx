import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import HeritageRow, { openHeritageDetail } from '../components/common/HeritageRow';
import SaveButton from '../components/details/SaveButton';
import MissionCard from '../components/missions/MissionCard';
import QuestStamp from '../components/quests/QuestStamp';
import { matchesTheme, STAMP_MISSIONS } from '../constants/missions';
import { useMissions } from '../hooks/missions/useMissions';
import { useHeritageLocations } from '../hooks/nearby/useHeritageLocations';
import { heritageKey, useThumbnailMap } from '../hooks/nearby/useThumbnails';
import { useSaved } from '../hooks/saved/useSaved';
import { useVisits } from '../hooks/visits/useVisits';
import { HeritageLocation } from '../types';
import { firstDayOfWeek, formatWeek, missionStampName, isInWeek, shuffleForWeek } from '../utils/missions';
import { isVisitPlace } from '../utils/visit';
import { t, translate } from '../i18n';

const PAGE = 5;

type PlacesProps = {
  items: HeritageLocation[];
  right: (item: HeritageLocation, imageUrl?: string) => React.ReactNode;
};

/** 미션을 할 수 있는 곳. 처음에는 몇 곳만 보여준다. */
const Places = ({ items, right }: PlacesProps) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { isVisited } = useVisits();
  const [shown, setShown] = useState(PAGE);
  const visible = items.slice(0, shown);
  const thumbnailOf = useThumbnailMap(visible.map(heritageKey));

  return (
    <>
      {visible.map((item) => (
        <HeritageRow
          key={heritageKey(item)}
          item={item}
          imageUrl={thumbnailOf(heritageKey(item))}
          visited={isVisited(item)}
          right={right(item, thumbnailOf(heritageKey(item)))}
          onPress={() => openHeritageDetail(router, item)}
        />
      ))}
      {items.length > shown && (
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.7}
          onPress={() => setShown(shown + PAGE)}
          style={styles.more}
        >
          <Text style={[styles.moreText, { color: theme.colors.primary }]}>{t('다른 곳 더 보기')}</Text>
          <Icon name="chevron-down" size={16} color={theme.colors.primary} />
        </TouchableOpacity>
      )}
    </>
  );
};

/** 이번 주 미션: 매주 월요일에 바뀌는 미션 세 개 */
const Missions = () => {
  const router = useRouter();
  const { theme: colors } = useTheme();
  const { day, week, theme, province, name, missions, doneCount, hasStamp, loaded, viewed, isInProvince } =
    useMissions();
  const { items: saved } = useSaved();
  const { data, isPending, isError, refetch } = useHeritageLocations();

  // 이 화면에서 도장을 받으면 맨 위로 올라가 보여준다. 그대로 두면 도장이 생기면서 보던 목록이 밀린다.
  const scroll = useRef<ScrollView>(null);
  const hadStamp = useRef<boolean | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (hasStamp && hadStamp.current === false) scroll.current?.scrollTo({ y: 0, animated: true });
    hadStamp.current = hasStamp;
  }, [loaded, hasStamp]);

  const themePlaces = useMemo(
    () => shuffleForWeek((data?.items ?? []).filter((item) => matchesTheme(theme, item)), week),
    [data, theme, week],
  );
  // 전에 저장해 둔 곳은 이번 주 미션에 들어가지 않으므로 보여주지 않는다.
  const provincePlaces = useMemo(() => {
    const before = new Set(saved.filter((item) => !isInWeek(item.savedAt, week)).map(heritageKey));
    return shuffleForWeek(
      (data?.items ?? []).filter((item) => isInProvince(item) && isVisitPlace(item) && !before.has(heritageKey(item))),
      week,
    );
  }, [data, saved, isInProvince, week]);

  if (!loaded || isPending) {
    return (
      <View style={[styles.center, { backgroundColor: colors.colors.grey5 }]}>
        <ActivityIndicator color={colors.colors.primary} />
      </View>
    );
  }

  const [look, save, stamp] = missions;
  const daysLeft = firstDayOfWeek(week + 1) - day;
  const left = STAMP_MISSIONS - doneCount;
  const status =
    doneCount === missions.length
      ? t('미션을 모두 마쳤어요. 다음 주에 새 미션으로 만나요.')
      : hasStamp
        ? t('이번 주 도장을 받았어요. 남은 미션도 해 보세요.')
        : doneCount > 0
          ? t('{count}개만 더 마치면 이번 주 도장을 받아요.', { count: left })
          : t('{count}개만 마치면 이번 주 도장을 받아요.', { count: left });

  const retry = isError && (
    <View style={styles.retry}>
      <Text style={[styles.retryText, { color: colors.colors.grey0 }]}>{t('장소를 불러오지 못했어요.')}</Text>
      <Button size="sm" onPress={() => refetch()}>
        {t('다시 시도')}
      </Button>
    </View>
  );

  return (
    <ScrollView
      ref={scroll}
      style={{ backgroundColor: colors.colors.grey5 }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.summary, { backgroundColor: colors.colors.background }]}>
        <Text style={[styles.week, { color: colors.colors.primary }]}>
          {`${formatWeek(week)} · ${daysLeft === 1 ? t('오늘까지') : t('{count}일 남았어요', { count: daysLeft })}`}
        </Text>
        {hasStamp && (
          <View style={styles.stamp}>
            <QuestStamp title={formatWeek(week)} name={missionStampName(name)} size={150} />
          </View>
        )}
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.status, { color: colors.colors.black }]}>
          {status}
        </Text>
        <View accessible accessibilityLabel={t('{count}개 중 {doneCount}개 완료', { count: missions.length, doneCount })} style={styles.bar}>
          {missions.map((mission, index) => (
            <View
              key={mission.id}
              style={[
                styles.segment,
                { backgroundColor: index < doneCount ? colors.colors.primary : colors.colors.grey4 },
              ]}
            />
          ))}
        </View>
        {hasStamp && (
          <TouchableOpacity accessibilityRole="button" hitSlop={8} onPress={() => router.push('/stamps')}>
            <Text style={[styles.link, { color: colors.colors.primary }]}>{t('도장첩 보기')}</Text>
          </TouchableOpacity>
        )}
      </View>

      <MissionCard {...look} title={theme.title} text={`${theme.about} ${theme.look}`}>
        {retry || (
          <Places
            key={theme.id}
            items={themePlaces}
            right={(item) =>
              viewed.includes(heritageKey(item)) && (
                <Icon
                  accessibilityLabel={t('살펴봤어요')}
                  name="checkmark-circle"
                  size={24}
                  color={colors.colors.primary}
                  style={styles.check}
                />
              )
            }
          />
        )}
      </MissionCard>

      <MissionCard
        {...save}
        title={t('{name}에서 가 보고 싶은 곳 고르기', { name: translate(province.name) })}
        text={t('마음에 드는 곳 3곳을 ♡로 저장해 보세요. 이번 주에 새로 저장한 곳만 세요.')}
      >
        {retry || (
          <Places
            key={province.code}
            items={provincePlaces}
            right={({ kdcd, asno, ctcd, name: placeName, kind, city, district }, imageUrl) => (
              <SaveButton item={{ kdcd, asno, ctcd, name: placeName, kind, city, district, imageUrl }} />
            )}
          />
        )}
      </MissionCard>

      <MissionCard
        {...stamp}
        title={t('밖에서 방문 도장 찍기')}
        text={t('어디든 좋아요. 국가유산 가까이에서 상세 화면의 ‘도장 찍기’를 눌러 보세요.')}
      >
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.7}
          onPress={() => router.navigate('/nearby')}
          style={styles.more}
        >
          <Icon name="navigate" size={16} color={colors.colors.primary} />
          <Text style={[styles.moreText, styles.nearbyText, { color: colors.colors.primary }]}>
            {t('내 주변 국가유산 보기')}
          </Text>
        </TouchableOpacity>
      </MissionCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingTop: 8,
    paddingBottom: 40,
  },
  summary: {
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  week: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '700',
  },
  stamp: {
    marginTop: 16,
    marginBottom: 4,
  },
  status: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  bar: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginTop: 14,
  },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
  },
  link: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 14,
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  moreText: {
    fontSize: 15,
    fontWeight: '600',
    marginRight: 4,
  },
  nearbyText: {
    marginLeft: 6,
  },
  check: {
    marginRight: 4,
  },
  retry: {
    alignItems: 'center',
    padding: 16,
  },
  retryText: {
    fontSize: 14,
    marginBottom: 10,
  },
});

export default Missions;
