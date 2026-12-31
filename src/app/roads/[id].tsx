import React from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';

import RoadView from '../../components/roads/RoadView';
import { useRoads } from '../../hooks/roads/useRoads';
import { roadShareMessage } from '../../utils/road';
import { pick, t } from '../../i18n';

/** 내 코스 보기 */
const RoadDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { loaded, getRoad, removeRoad } = useRoads();
  const road = getRoad(id);

  if (!road) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Stack.Screen options={{ title: '' }} />
        {loaded && <Text style={{ color: theme.colors.grey0 }}>{t('코스를 찾을 수 없어요.')}</Text>}
      </View>
    );
  }

  const share = () => {
    Share.share({ message: roadShareMessage(road.title, road.stops) }).catch(() => {});
  };

  const confirmRemove = () => {
    Alert.alert(t('코스 삭제'), t("'{title}' 코스를 삭제할까요?", { title: road.title }), [
      { text: t('취소'), style: 'cancel' },
      {
        text: t('삭제'),
        style: 'destructive',
        onPress: () => {
          removeRoad(road.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <RoadView
        label={pick('나만의 국보로드', 'My Heritage Route')}
        title={road.title}
        stops={road.stops}
        actions={[
          { icon: 'share-outline', label: t('공유'), onPress: share },
          {
            icon: 'create-outline',
            label: t('편집'),
            onPress: () => router.push({ pathname: '/roads/edit', params: { id: road.id } }),
          },
          { icon: 'trash-outline', label: t('삭제'), onPress: confirmRemove, destructive: true },
        ]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default RoadDetail;
