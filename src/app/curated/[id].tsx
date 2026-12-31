import React, { useMemo } from 'react';
import { ActivityIndicator, Share, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import RoadView from '../../components/roads/RoadView';
import { findCuratedRoad } from '../../constants/curatedRoads';
import { useRoads } from '../../hooks/roads/useRoads';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { resolveStops, roadShareMessage } from '../../utils/road';
import { t } from '../../i18n';

/** 추천 국보로드 한 개. 내 코스로 저장하면 이름과 순서를 바꿀 수 있다. */
const CuratedRoadScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { saveRoad } = useRoads();
  const { data: locations, isPending, isError, refetch } = useHeritageLocations();

  const road = findCuratedRoad(id);
  const stops = useMemo(() => resolveStops(road?.stops.join(','), locations?.items), [road, locations]);

  let body: React.ReactNode;
  if (road && isPending) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  } else if (!road || stops.length === 0) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>
          {road && isError ? t('코스를 불러오지 못했어요.') : t('코스를 찾을 수 없어요.')}
        </Text>
        {road && isError && (
          <Button type="clear" onPress={() => refetch()}>
            {t('다시 시도')}
          </Button>
        )}
        <Button type="clear" onPress={() => router.navigate('/')}>
          {t('홈으로')}
        </Button>
      </View>
    );
  } else {
    const saveAsMine = () => {
      const saved = saveRoad({ title: road.title, stops });
      router.replace({ pathname: '/roads/[id]', params: { id: saved.id } });
    };
    body = (
      <RoadView
        label={t('추천 국보로드 · {region}', { region: road.region })}
        title={road.title}
        description={road.summary}
        stops={stops}
        actions={[
          { icon: 'download-outline', label: t('내 코스로 저장'), onPress: saveAsMine },
          {
            icon: 'share-outline',
            label: t('공유'),
            onPress: () => Share.share({ message: roadShareMessage(road.title, stops) }).catch(() => {}),
          },
        ]}
        footer={
          <Text style={[styles.note, { color: theme.colors.grey0 }]}>
            {road.travel === 'walk'
              ? t('걸어서 둘러보기 좋은 코스예요. 거리는 장소 사이 직선거리라 실제 길은 조금 더 멀어요.')
              : t(
                  '장소 사이가 멀어서 차로 다니기 좋은 코스예요. 장소를 누르면 상세 화면에서 카카오맵 길찾기를 쓸 수 있어요.',
                )}
          </Text>
        }
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <Stack.Screen options={{ title: '' }} />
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
  message: {
    fontSize: 16,
    marginBottom: 8,
  },
  note: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 16,
    marginHorizontal: 24,
  },
});

export default CuratedRoadScreen;
