import React, { useMemo } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS, openHeritageDetail } from '../components/common/HeritageRow';
import NetworkImage from '../components/common/NetworkImage';
import QuestStamp from '../components/quests/QuestStamp';
import { QUESTS } from '../constants/quests';
import { HERITAGE_KINDS, provinceOfCode } from '../constants/regions';
import { MISSION_IDS, STAMP_MISSIONS } from '../constants/missions';
import { STAMP_COLOR } from '../constants/ui';
import { useHeritageLocations } from '../hooks/nearby/useHeritageLocations';
import { heritageKey } from '../hooks/nearby/useThumbnails';
import { useMissionRecords } from '../hooks/missions/useMissionRecords';
import { useQuests } from '../hooks/quests/useQuests';
import { useVisits } from '../hooks/visits/useVisits';
import { Visit } from '../types';
import { formatWeek, missionStampName, yearOfWeek } from '../utils/missions';
import { formatVisitDate, isVisitPlace } from '../utils/visit';
import { pick, t, tParts, translate } from '../i18n';
import { heritageName } from '../i18n/heritage';

const COLUMNS = 3;

/** 국보 도장첩: 방문 도장과 종류별·지역별 진행률 */
const Stamps = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { items, loaded } = useVisits();
  const { done, loaded: questsLoaded } = useQuests();
  const { weeks, loaded: missionsLoaded } = useMissionRecords();
  const { data: locations } = useHeritageLocations();
  const finished = QUESTS.filter((quest) => done[quest.id]);
  const missionWeeks = Object.entries(weeks)
    .filter(([, record]) => record.done.length >= STAMP_MISSIONS)
    .sort(([a], [b]) => Number(b) - Number(a));

  // 전체 수는 도장을 찍을 수 있는 곳(좌표가 있는 국가유산)만 센다.
  const kinds = useMemo(
    () =>
      HERITAGE_KINDS.map((kind) => ({
        ...kind,
        visited: items.filter((visit) => visit.kdcd === kind.code).length,
        total: locations?.items.filter((item) => item.kdcd === kind.code && isVisitPlace(item)).length ?? 0,
      })),
    [items, locations],
  );

  const regions = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((visit) => {
      const name = provinceOfCode(visit.ctcd)?.name ?? visit.city;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  let body: React.ReactNode;
  if (!loaded || !questsLoaded || !missionsLoaded) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  } else if (items.length === 0 && finished.length === 0 && missionWeeks.length === 0) {
    body = (
      <View style={styles.center}>
        <View style={[styles.emptyStamp, { borderColor: theme.colors.grey3 }]}>
          <Icon name="footsteps-outline" size={34} color={theme.colors.grey3} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.colors.black }]}>{t('첫 도장을 찍어 보세요')}</Text>
        <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          {t('국가유산 가까이에서 상세 화면의\n\'도장 찍기\'를 누르면 여기에 모여요.')}
        </Text>
        <Button containerStyle={styles.button} onPress={() => router.navigate('/nearby')}>
          {t('내 주변 국가유산 보기')}
        </Button>
      </View>
    );
  } else {
    const header = (
      <>
        <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.total, { color: theme.colors.black }]}>
            {tParts('지금까지 <b>{count}곳</b>을 다녀왔어요', { count: items.length }).map(({ text, bold }) => (
              <Text key={text} style={bold && { color: STAMP_COLOR }}>
                {text}
              </Text>
            ))}
          </Text>
          {kinds.map((kind) => (
            <View
              key={kind.code}
              accessible
              accessibilityLabel={t('{label} {total}곳 중 {visited}곳 방문', { label: kind.label, total: kind.total, visited: kind.visited })}
              style={styles.kindRow}
            >
              <Text style={[styles.kindLabel, { color: KIND_COLORS[kind.code] }]}>{kind.label}</Text>
              <View style={[styles.track, { backgroundColor: theme.colors.grey4 }]}>
                {kind.visited > 0 && kind.total > 0 && (
                  <View
                    style={[
                      styles.fill,
                      {
                        backgroundColor: KIND_COLORS[kind.code],
                        width: `${Math.min(100, (kind.visited / kind.total) * 100)}%`,
                      },
                    ]}
                  />
                )}
              </View>
              <Text style={[styles.kindCount, { color: theme.colors.grey0 }]}>
                <Text style={[styles.kindVisited, { color: theme.colors.black }]}>{kind.visited}</Text>
                {kind.total > 0 ? ` / ${kind.total.toLocaleString()}` : ''}
              </Text>
            </View>
          ))}
          {regions.length > 0 && (
            <View style={[styles.regions, { borderColor: theme.colors.grey4 }]}>
              {regions.map(([name, count]) => (
                <View key={name} style={[styles.region, { backgroundColor: theme.colors.grey5 }]}>
                  <Text style={[styles.regionText, { color: theme.colors.black }]}>{`${translate(name)} ${count}`}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        {finished.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('이야기 기념 도장')}</Text>
            <View style={[styles.card, styles.quests, { backgroundColor: theme.colors.background }]}>
              {finished.map((quest) => (
                <TouchableOpacity
                  key={quest.id}
                  accessibilityRole="button"
                  activeOpacity={0.8}
                  onPress={() => router.push({ pathname: '/quests/[id]', params: { id: quest.id } })}
                  style={styles.quest}
                >
                  <QuestStamp title={quest.title} name={translate(done[quest.id].name)} size={130} />
                  <Text style={[styles.date, styles.questDate, { color: theme.colors.grey0 }]}>
                    {formatVisitDate(done[quest.id].completedAt)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
        {missionWeeks.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('주간 미션 도장')}</Text>
            <View style={[styles.card, styles.quests, { backgroundColor: theme.colors.background }]}>
              {missionWeeks.map(([week, record]) => (
                <View key={week} style={styles.quest}>
                  <QuestStamp title={formatWeek(Number(week))} name={missionStampName(record.name)} size={130} />
                  <Text style={[styles.date, styles.questDate, { color: theme.colors.grey0 }]}>
                    {[
                      t('{year}년', { year: yearOfWeek(Number(week)) }),
                      record.done.length >= MISSION_IDS.length
                        ? t('모두 완료')
                        : t('{count}개 완료', { count: record.done.length }),
                    ].join(' · ')}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
        {items.length > 0 && (
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('모은 도장')}</Text>
            <TouchableOpacity accessibilityRole="button" hitSlop={8} onPress={() => router.push('/diary')}>
              <Text style={[styles.sectionLink, { color: theme.colors.primary }]}>{t('일기로 보기')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </>
    );

    body = (
      <FlatList
        data={items}
        numColumns={COLUMNS}
        keyExtractor={heritageKey}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        renderItem={({ item }: { item: Visit }) => (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('{name}, {kind}, {date} 방문', { name: heritageName(item), kind: translate(item.kind), date: formatVisitDate(item.visitedAt) })}
            activeOpacity={0.8}
            onPress={() => openHeritageDetail(router, item)}
            style={styles.cell}
          >
            <View style={[styles.ring, { borderColor: KIND_COLORS[item.kdcd] ?? STAMP_COLOR }]}>
              <NetworkImage uri={item.imageUrl} style={styles.photo} proxyWidth={240} />
            </View>
            <Text numberOfLines={2} style={[styles.name, { color: theme.colors.black }]}>
              {heritageName(item)}
            </Text>
            <Text style={[styles.date, { color: theme.colors.grey0 }]}>{formatVisitDate(item.visitedAt)}</Text>
          </TouchableOpacity>
        )}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <Stack.Screen options={{ title: t('국보 도장첩') }} />
      {body}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyStamp: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginTop: 18,
    borderRadius: 8,
  },
  list: {
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  card: {
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  total: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 10,
  },
  // 글자를 아주 크게 하면 숫자가 다음 줄로 내려간다.
  kindRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingVertical: 6,
  },
  // 가장 긴 '천연기념물', 'Natural Monuments'가 들어가는 너비로 막대 시작 위치를 맞춘다.
  kindLabel: {
    minWidth: pick(70, 140),
    fontSize: 14,
    fontWeight: 'bold',
  },
  track: {
    flexGrow: 1,
    flexBasis: 40,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    minWidth: 8,
    borderRadius: 4,
  },
  kindCount: {
    minWidth: 76,
    fontSize: 13,
    textAlign: 'right',
  },
  kindVisited: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  regions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  region: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 6,
    marginBottom: 6,
  },
  regionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 22,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionLink: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  quests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 0,
  },
  quest: {
    alignItems: 'center',
    marginHorizontal: 10,
    marginVertical: 8,
  },
  questDate: {
    marginTop: 10,
  },
  cell: {
    width: `${100 / COLUMNS}%`,
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  ring: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    padding: 3,
  },
  photo: {
    flex: 1,
    borderRadius: 40,
  },
  name: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  date: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default Stamps;
