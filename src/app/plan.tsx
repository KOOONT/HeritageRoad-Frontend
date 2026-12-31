import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import PlanOptions from '../components/plan/PlanOptions';
import RoadView from '../components/roads/RoadView';
import Chip from '../components/common/Chip';
import { NEARBY_REGIONS } from '../constants/regions';
import { useCurrentLocation } from '../hooks/nearby/useCurrentLocation';
import { useHeritageLocations } from '../hooks/nearby/useHeritageLocations';
import { useRoads } from '../hooks/roads/useRoads';
import { useVisits } from '../hooks/visits/useVisits';
import {
  formatMinutes,
  MIN_PLAN_STOPS,
  planCourse,
  planTitle,
  PlanTime,
  PlanTravel,
  suggestTravel,
} from '../utils/coursePlan';
import { distanceMeters, isInKorea, LatLng } from '../utils/geo';
import { roadShareMessage, stopKey } from '../utils/road';
import { t, translate } from '../i18n';

/** 위치가 이만큼 달라졌을 때만 출발지를 옮긴다. 보고 있던 코스가 자꾸 바뀌지 않게 한다. */
const MOVED_M = 500;

/**
 * 시간에 맞춘 코스. 내 주변에서 고른 지역(params.region)이나 현재 위치에서 출발한다.
 * 위치와 코스 계산은 휴대폰 안에서만 하고 서버로 보내지 않는다.
 */
const Plan = () => {
  const params = useLocalSearchParams<{ region?: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { saveRoad } = useRoads();
  const { items: visits, loaded: visitsLoaded } = useVisits();
  const location = useCurrentLocation();
  const { data: locations, isPending, isError, refetch } = useHeritageLocations();

  const [region, setRegion] = useState(() => NEARBY_REGIONS.find((item) => item.name === params.region) ?? null);
  const [here, setHere] = useState<LatLng | null>(null);
  const [time, setTime] = useState<PlanTime>('half');
  const [chosenTravel, setChosenTravel] = useState<PlanTravel | null>(null);
  const [avoid, setAvoid] = useState<ReadonlySet<string>>(new Set());

  const coords = location.coords;
  useEffect(() => {
    if (!coords || !isInKorea(coords)) return;
    setHere((current) => (current && distanceMeters(current, coords) < MOVED_M ? current : coords));
  }, [coords]);

  const start: LatLng | null = region ?? here;
  const options = useMemo(() => {
    if (!start || !locations || !visitsLoaded) return null;
    const visited = new Set(visits.map(stopKey));
    return { start, time, locations: locations.items, isVisited: (item: Parameters<typeof stopKey>[0]) => visited.has(stopKey(item)) };
  }, [start, time, locations, visits, visitsLoaded]);

  const travel = useMemo(
    () => chosenTravel ?? (options ? suggestTravel(options) : 'walk'),
    [chosenTravel, options],
  );
  const plan = useMemo(() => (options ? planCourse({ ...options, travel, avoid }) : null), [options, travel, avoid]);

  // 시간이나 이동 방법을 바꾸면 처음 추천부터 다시 보여준다.
  const restart = () => setAvoid(new Set());
  const changeTime = (next: PlanTime) => {
    setTime(next);
    restart();
  };
  const changeTravel = (next: PlanTravel) => {
    setChosenTravel(next);
    restart();
  };

  /** 지금까지 보여준 곳을 피해서 다시 만든다. 새로 보여줄 것이 없으면 처음 코스로 돌아간다. */
  const showAnother = () => {
    if (!options || !plan) return;
    const next = new Set([...avoid, ...plan.stops.map(stopKey)]);
    const another = planCourse({ ...options, travel, avoid: next }).stops;
    const fresh = another.filter((stop) => !next.has(stopKey(stop))).length;
    setAvoid(another.length >= MIN_PLAN_STOPS && fresh >= MIN_PLAN_STOPS ? next : new Set());
  };

  const optionBar = (
    <PlanOptions
      from={region ? translate(region.name) : t('현재 위치')}
      time={time}
      travel={travel}
      onChangeTime={changeTime}
      onChangeTravel={changeTravel}
    />
  );

  let body: React.ReactNode;
  if (!start) {
    const waiting = !coords && (location.status === 'checking' || location.status === 'locating');
    body = waiting ? (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
        <Text style={[styles.message, { color: theme.colors.grey0 }]}>{t('현재 위치를 확인하고 있어요')}</Text>
      </View>
    ) : (
      <ScrollView contentContainerStyle={styles.regions}>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.message, { color: theme.colors.black }]}>
          {t('어디에서 출발할까요?')}
        </Text>
        <View style={styles.chips}>
          {NEARBY_REGIONS.map((item) => (
            <Chip key={item.name} label={translate(item.name)} onPress={() => setRegion(item)} />
          ))}
        </View>
      </ScrollView>
    );
  } else if (isError) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>{t('국가유산 위치를 불러오지 못했어요.')}</Text>
        <Button type="clear" onPress={() => refetch()}>
          {t('다시 시도')}
        </Button>
      </View>
    );
  } else if (isPending || !plan) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  } else if (plan.stops.length < MIN_PLAN_STOPS) {
    body = (
      <ScrollView>
        {optionBar}
        <View style={styles.center}>
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.message, { color: theme.colors.black }]}>
            {travel === 'walk'
              ? t('걸어서 이어 볼 만한 곳이 가까이에 없어요.')
              : t('이 시간 안에 이어 볼 만한 곳을 찾지 못했어요.')}
          </Text>
          {travel === 'walk' ? (
            <Button type="outline" containerStyle={styles.button} onPress={() => changeTravel('car')}>
              {t('차로 바꿔 보기')}
            </Button>
          ) : (
            time !== 'day' && (
              <Button type="outline" containerStyle={styles.button} onPress={() => changeTime('day')}>
                {t('하루로 늘려 보기')}
              </Button>
            )
          )}
        </View>
      </ScrollView>
    );
  } else {
    const { stops } = plan;
    const title = planTitle(stops, time, region ? translate(region.name) : undefined);
    const saveAsMine = () => {
      const saved = saveRoad({ title, stops });
      router.replace({ pathname: '/roads/[id]', params: { id: saved.id } });
    };
    body = (
      <RoadView
        header={optionBar}
        label={travel === 'walk' ? t('걸어서 둘러보는 코스') : t('차로 둘러보는 코스')}
        title={title}
        meta={t('{count}곳 · {minutes} (이동 {minutes2})', { count: stops.length, minutes: formatMinutes(plan.minutes), minutes2: formatMinutes(plan.travelMinutes) })}
        stops={stops}
        actions={[
          { icon: 'shuffle', label: t('다른 코스'), onPress: showAnother },
          { icon: 'download-outline', label: t('내 코스로 저장'), onPress: saveAsMine },
          {
            icon: 'share-outline',
            label: t('공유'),
            onPress: () => Share.share({ message: roadShareMessage(title, stops) }).catch(() => {}),
          },
        ]}
        footer={
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.note, { color: theme.colors.grey0 }]}>
            {
              t('시간은 직선거리로 어림한 값이라 실제와 다를 수 있고, 돌아오는 시간은 들어 있지 않아요. 쉬는 날과 관람 시간은 가기 전에 확인해 주세요.')
            }
          </Text>
        }
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <Stack.Screen options={{ title: t('시간에 맞춘 코스') }} />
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
    minHeight: 200,
  },
  message: {
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 10,
  },
  button: {
    marginTop: 16,
    minWidth: 180,
    borderRadius: 8,
  },
  regions: {
    padding: 24,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 18,
  },
  note: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 16,
    marginHorizontal: 24,
  },
});

export default Plan;
