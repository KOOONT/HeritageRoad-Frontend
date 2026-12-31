import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, ViewToken } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS } from '../common/HeritageRow';
import {
  Cluster,
  floatingShadow,
  KOREA,
  NumberPin,
  PhotoPin,
  regionAround,
  regionForPoints,
  Spot,
  useClusters,
  useSpots,
} from '../map/photoPins';
import { useCurrentLocation } from '../../hooks/nearby/useCurrentLocation';
import { useThumbnailMap, withImageWidth } from '../../hooks/nearby/useThumbnails';
import { RoadStop } from '../../types';
import { isInKorea } from '../../utils/geo';
import { stopKey } from '../../utils/road';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

type Props = {
  /** 검색어에 맞는 장소 (검색어가 없으면 전체) */
  candidates: RoadStop[];
  /** 검색어. 바뀌면 찾은 곳들이 다 보이도록 지도를 옮긴다. */
  query: string;
  /** 코스에 넣은 장소 (순서대로) */
  selected: RoadStop[];
  onToggle: (stop: RoadStop) => void;
};

/** 지도에서 코스에 넣을 장소를 고른다. 사진 핀을 누르면 아래 카드에서 넣거나 뺄 수 있다. */
const StopPickerMap = ({ candidates, query, selected, onToggle }: Props) => {
  const { theme } = useTheme();
  const mapRef = useRef<MapView>(null);
  const location = useCurrentLocation();
  const movedByUser = useRef(false);

  const initialRegion = useMemo<Region>(() => {
    if (selected.length > 0) return regionForPoints(selected, 0.05);
    if (location.coords && isInKorea(location.coords)) {
      return regionAround(location.coords.latitude, location.coords.longitude);
    }
    return KOREA;
    // 처음 그릴 때 한 번만 정한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [region, setRegion] = useState<Region>(initialRegion);
  const [activeItems, setActiveItems] = useState<RoadStop[] | null>(null);

  const orderByKey = useMemo(() => new Map(selected.map((stop, index) => [stopKey(stop), index + 1])), [selected]);

  // 코드로 지도를 옮길 때는 지도가 바뀐 지역을 알려 주지 않는 경우가 있어서, 옮긴 지역을 직접 기억한다.
  const moveTo = useCallback((next: Region) => {
    mapRef.current?.animateToRegion(next, 400);
    setRegion(next);
  }, []);

  // 현재 위치가 늦게 잡히면, 사용자가 아직 지도를 만지지 않았을 때만 그쪽으로 옮긴다.
  useEffect(() => {
    if (!location.coords || selected.length > 0 || movedByUser.current || !isInKorea(location.coords)) return;
    moveTo(regionAround(location.coords.latitude, location.coords.longitude));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.coords?.latitude, location.coords?.longitude]);

  // 검색어가 바뀌면 찾은 곳이 모두 보이도록 옮긴다. ('경주' → 경주 일대)
  useEffect(() => {
    if (!query || candidates.length === 0) return;
    setActiveItems(null);
    moveTo(regionForPoints(candidates, 0.03));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, candidates.length]);

  const spots = useSpots(candidates);
  const { singles, clusters, visibleCount } = useClusters(spots, region);

  // 카드 목록에서 화면에 보이는 줄의 사진만 받아 온다.
  const [visibleListKeys, setVisibleListKeys] = useState<string[]>([]);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setVisibleListKeys(viewableItems.map((token) => stopKey(token.item as RoadStop)));
  }).current;

  const thumbnailOf = useThumbnailMap([
    ...singles.map((spot) => stopKey(spot.items[0])),
    ...clusters.map((cluster) => stopKey(cluster.lead)),
    ...(activeItems?.length === 1 ? [stopKey(activeItems[0])] : visibleListKeys),
  ]);

  const openSpot = useCallback((spot: Spot<RoadStop>) => setActiveItems(spot.items), []);
  const zoomCluster = useCallback(
    (cluster: Cluster<RoadStop>) => {
      setActiveItems(null);
      moveTo(regionForPoints(cluster.spots, 0.004));
    },
    [moveTo],
  );

  let hint: string | null = null;
  if (query && candidates.length === 0) hint = t('찾는 국가유산이 없어요');
  else if (visibleCount === 0) hint = t('이 근처에는 넣을 수 있는 국가유산이 없어요');
  else if (!activeItems) hint = t('사진을 눌러 고르세요 · 겹친 사진은 누르면 확대돼요');

  const renderToggle = (stop: RoadStop, compact = false) => {
    const order = orderByKey.get(stopKey(stop)) ?? 0;
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={
          order > 0
            ? t('{name} 코스에서 빼기', { name: heritageName(stop) })
            : t('{name} 코스에 넣기', { name: heritageName(stop) })
        }
        activeOpacity={0.8}
        hitSlop={6}
        onPress={() => onToggle(stop)}
        style={[
          compact ? styles.toggleCompact : styles.toggle,
          order > 0 ? { borderColor: theme.colors.primary, borderWidth: 1 } : { backgroundColor: theme.colors.primary },
        ]}
      >
        <Icon name={order > 0 ? 'checkmark' : 'add'} size={16} color={order > 0 ? theme.colors.primary : '#FFFFFF'} />
        <Text style={[styles.toggleText, { color: order > 0 ? theme.colors.primary : '#FFFFFF' }]}>
          {order > 0
            ? compact
              ? t('{order}번째', { order })
              : t('코스 {order}번째 · 빼기', { order })
            : compact
              ? t('넣기')
              : t('코스에 넣기')}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderThumb = (stop: RoadStop, style: object) => {
    const url = thumbnailOf(stopKey(stop));
    return url ? (
      <Image source={{ uri: withImageWidth(url, 240) }} style={style} />
    ) : (
      <View style={[style, styles.thumbEmpty, { backgroundColor: theme.colors.grey4 }]}>
        <Icon name="image-outline" size={20} color={theme.colors.grey3} />
      </View>
    );
  };

  const meta = (stop: RoadStop) => (
    <Text numberOfLines={1} style={[styles.meta, { color: theme.colors.grey0 }]}>
      <Text style={{ color: KIND_COLORS[stop.kdcd] ?? theme.colors.primary }}>{translate(stop.kind)}</Text>
      {`  ${formatRegion(stop.city, stop.district)}`}
    </Text>
  );

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        onRegionChangeComplete={(next) => setRegion(next)}
        onPanDrag={() => {
          movedByUser.current = true;
        }}
        onPress={(event) => {
          // iOS에서는 핀을 눌러도 지도 onPress가 함께 온다.
          if (event.nativeEvent.action !== 'marker-press') setActiveItems(null);
        }}
        showsUserLocation={location.status === 'ready'}
        showsPointsOfInterest={false}
        loadingEnabled
        loadingIndicatorColor={theme.colors.primary}
      >
        {clusters.map((cluster) => {
          const imageUrl = thumbnailOf(stopKey(cluster.lead));
          return (
            <PhotoPin
              // 사진이 오면 핀을 새로 그린다. (그린 뒤에는 지도에 다시 그리지 않으므로)
              key={`c:${cluster.key}:${stopKey(cluster.lead)}:${cluster.count}:${imageUrl ? 1 : 0}`}
              latitude={cluster.lat}
              longitude={cluster.lng}
              lead={cluster.lead}
              imageUrl={imageUrl}
              count={cluster.count}
              stacked
              ringColor="#FFFFFF"
              primary={theme.colors.primary}
              label={t('국가유산 {count}곳, 눌러서 확대', { count: cluster.count })}
              onPress={() => zoomCluster(cluster)}
            />
          );
        })}
        {singles.map((spot) => {
          const lead = spot.items[0];
          const imageUrl = thumbnailOf(stopKey(lead));
          const hasSelected = spot.items.some((stop) => orderByKey.has(stopKey(stop)));
          return (
            <PhotoPin
              // 사진이 오거나 선택 표시가 바뀌면 핀을 새로 그린다.
              key={`s:${spot.key}:${spot.items.length}:${imageUrl ? 1 : 0}:${hasSelected ? 1 : 0}`}
              latitude={spot.lat}
              longitude={spot.lng}
              lead={lead}
              imageUrl={imageUrl}
              count={spot.items.length}
              stacked={false}
              ringColor={hasSelected ? theme.colors.primary : '#FFFFFF'}
              primary={theme.colors.primary}
              label={
                spot.items.length > 1
                  ? t('{name} 외 {count}곳', { name: heritageName(lead), count: spot.items.length - 1 })
                  : heritageName(lead)
              }
              onPress={() => openSpot(spot)}
            />
          );
        })}
        {selected.map((stop, index) => (
          <NumberPin
            key={`o:${stopKey(stop)}:${index}`}
            latitude={stop.lat}
            longitude={stop.lng}
            number={index + 1}
            color={theme.colors.primary}
            label={t('코스 {index}번째 {name}', { index: index + 1, name: heritageName(stop) })}
            onPress={() => setActiveItems([stop])}
          />
        ))}
      </MapView>

      {hint && (
        <View pointerEvents="none" style={[styles.hint, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.hintText, { color: theme.colors.grey0 }]}>{hint}</Text>
        </View>
      )}

      {activeItems?.length === 1 && (
        <View style={[styles.card, styles.singleCard, { backgroundColor: theme.colors.background }]}>
          {renderThumb(activeItems[0], styles.cardImage)}
          <View style={styles.cardBody}>
            <Text numberOfLines={2} style={[styles.cardName, { color: theme.colors.black }]}>
              {heritageName(activeItems[0])}
            </Text>
            {meta(activeItems[0])}
            {renderToggle(activeItems[0])}
          </View>
        </View>
      )}

      {activeItems && activeItems.length > 1 && (
        <View style={[styles.card, styles.listCard, { backgroundColor: theme.colors.background }]}>
          <View style={styles.listHeader}>
            <Text style={[styles.listTitle, { color: theme.colors.black }]}>
              {t('이 자리의 국가유산 {count}곳', { count: activeItems.length })}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t('닫기')}
              hitSlop={8}
              onPress={() => setActiveItems(null)}
            >
              <Icon name="close" size={20} color={theme.colors.grey0} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={activeItems}
            keyExtractor={stopKey}
            onViewableItemsChanged={onViewableItemsChanged}
            renderItem={({ item }) => (
              <View style={[styles.listRow, { borderColor: theme.colors.grey4 }]}>
                {renderThumb(item, styles.listImage)}
                <View style={styles.cardBody}>
                  <Text numberOfLines={1} style={[styles.listName, { color: theme.colors.black }]}>
                    {heritageName(item)}
                  </Text>
                  {meta(item)}
                </View>
                {renderToggle(item, true)}
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  hint: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  hintText: {
    fontSize: 12,
  },
  card: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 24,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  singleCard: {
    flexDirection: 'row',
    padding: 12,
  },
  listCard: {
    maxHeight: 320,
    paddingTop: 12,
    paddingBottom: 4,
  },
  cardImage: {
    width: 84,
    height: 84,
    borderRadius: 10,
  },
  thumbEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  meta: {
    fontSize: 13,
    marginTop: 3,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 8,
  },
  toggleCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginLeft: 8,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 3,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  listImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  listName: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default StopPickerMap;
