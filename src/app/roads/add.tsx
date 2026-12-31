import React from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { MAX_ROAD_STOPS, useRoads } from '../../hooks/roads/useRoads';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { Road } from '../../types';
import { resolveStops, stopKey } from '../../utils/road';
import { t } from '../../i18n';

/** 상세 화면의 "코스에 담기": 어느 코스에 넣을지 고른다. params.key = kdcd-asno-ctcd */
const AddToRoad = () => {
  const { key, name } = useLocalSearchParams<{ key: string; name?: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { items, saveRoad } = useRoads();
  const { data: locations, isPending } = useHeritageLocations();
  const stop = resolveStops(key, locations?.items)[0];

  const addTo = (road: Road) => {
    if (!stop) return;
    if (road.stops.some((item) => stopKey(item) === key)) {
      Alert.alert(t('이미 들어 있어요'), t("'{title}' 코스에 이미 있는 곳이에요.", { title: road.title }));
      return;
    }
    if (road.stops.length >= MAX_ROAD_STOPS) {
      Alert.alert(t('더 넣을 수 없어요'), t('코스에는 최대 {max}곳까지 넣을 수 있어요.', { max: MAX_ROAD_STOPS }));
      return;
    }
    saveRoad({ ...road, stops: [...road.stops, stop] });
    router.back();
    Alert.alert(
      t('코스에 담았어요'),
      t("'{title}' 코스 {index}번째로 넣었어요.", { title: road.title, index: road.stops.length + 1 }),
    );
  };

  const createWith = () => router.replace({ pathname: '/roads/edit', params: { add: key } });

  if (!isPending && !stop) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          {t('{name}은(는) 위치 정보가 없어 코스에 넣을 수 없어요.', { name: name ?? t('이 국가유산') })}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <>
          {Boolean(name) && (
            <Text style={[styles.subtitle, { color: theme.colors.grey0 }]}>
              {t("'{name}'을(를) 넣을 코스를 골라 주세요.", { name: name ?? '' })}
            </Text>
          )}
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            disabled={!stop}
            onPress={createWith}
            style={[styles.row, { backgroundColor: theme.colors.background }]}
          >
            <View style={[styles.icon, { backgroundColor: theme.colors.primary }]}>
              <Icon name="add" size={22} color="#FFFFFF" />
            </View>
            <Text style={[styles.rowTitle, { color: theme.colors.primary }]}>{t('새 코스 만들기')}</Text>
          </TouchableOpacity>
        </>
      }
      renderItem={({ item }) => {
        const included = item.stops.some((s) => stopKey(s) === key);
        return (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            disabled={!stop}
            onPress={() => addTo(item)}
            style={[styles.row, { backgroundColor: theme.colors.background }]}
          >
            <View style={[styles.icon, { backgroundColor: theme.colors.grey5 }]}>
              <Icon name="trail-sign" size={18} color={theme.colors.primary} />
            </View>
            <View style={styles.rowBody}>
              <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.colors.black }]}>
                {item.title}
              </Text>
              <Text style={[styles.rowMeta, { color: theme.colors.grey0 }]}>
                {included
                  ? t('{count}곳 · 이미 들어 있음', { count: item.stops.length })
                  : t('{count}곳', { count: item.stops.length })}
              </Text>
            </View>
            {included && <Icon name="checkmark-circle" size={22} color={theme.colors.primary} />}
          </TouchableOpacity>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  list: {
    padding: 12,
  },
  subtitle: {
    fontSize: 14,
    marginHorizontal: 4,
    marginTop: 4,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowBody: {
    flex: 1,
    marginRight: 8,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  rowMeta: {
    fontSize: 13,
    marginTop: 2,
  },
});

export default AddToRoad;
