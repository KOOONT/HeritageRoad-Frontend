import React, { useMemo } from 'react';
import { ActivityIndicator, Share, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import RoadView from '../components/roads/RoadView';
import { DEFAULT_ROAD_TITLE, MAX_ROAD_STOPS, MAX_ROAD_TITLE, useRoads } from '../hooks/roads/useRoads';
import { useHeritageLocations } from '../hooks/nearby/useHeritageLocations';
import { resolveStops, roadShareMessage } from '../utils/road';
import { t } from '../i18n';

/**
 * 공유받은 코스. 공유 링크(https://api.heritageload.store/road?t=..&ids=..)나
 * heritage-road://road?t=..&ids=.. 로 열린다. 장소 정보는 좌표 목록에서 찾는다.
 */
const SharedRoad = () => {
  const { t: sharedTitle, ids } = useLocalSearchParams<{ t?: string; ids?: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { saveRoad } = useRoads();
  const { data: locations, isPending, isError, refetch } = useHeritageLocations();

  const title = (sharedTitle ?? '').trim().slice(0, MAX_ROAD_TITLE) || DEFAULT_ROAD_TITLE;
  const requested = (ids ?? '').split(',').filter((id) => id.trim()).length;
  const stops = useMemo(() => resolveStops(ids, locations?.items).slice(0, MAX_ROAD_STOPS), [ids, locations]);

  let body: React.ReactNode;
  if (isPending) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  } else if (stops.length === 0) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>
          {isError ? t('코스를 불러오지 못했어요.') : t('코스에 들어 있는 장소를 찾을 수 없어요.')}
        </Text>
        {isError && (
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
      const saved = saveRoad({ title, stops });
      router.replace({ pathname: '/roads/[id]', params: { id: saved.id } });
    };
    body = (
      <RoadView
        label={t('공유받은 국보로드')}
        title={title}
        stops={stops}
        actions={[
          { icon: 'download-outline', label: t('내 코스로 저장'), onPress: saveAsMine },
          {
            icon: 'share-outline',
            label: t('공유'),
            onPress: () => Share.share({ message: roadShareMessage(title, stops) }).catch(() => {}),
          },
        ]}
        footer={
          requested > stops.length ? (
            <Text style={[styles.note, { color: theme.colors.grey0 }]}>
              {t('{count}곳은 지금 정보를 찾을 수 없어 빠졌어요.', { count: requested - stops.length })}
            </Text>
          ) : null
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
    textAlign: 'center',
    marginTop: 16,
  },
});

export default SharedRoad;
