import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, ViewToken } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS } from '../common/HeritageRow';
import { useCurrentLocation } from '../../hooks/nearby/useCurrentLocation';
import { useThumbnailMap, withImageWidth } from '../../hooks/nearby/useThumbnails';
import { RoadStop } from '../../types';
import { isInKorea } from '../../utils/geo';
import { stopKey } from '../../utils/road';

type Props = {
  /** 검색어에 맞는 장소 (검색어가 없으면 전체) */
  candidates: RoadStop[];
  /** 검색어. 바뀌면 찾은 곳들이 다 보이도록 지도를 옮긴다. */
  query: string;
  /** 코스에 넣은 장소 (순서대로) */
  selected: RoadStop[];
  onToggle: (stop: RoadStop) => void;
};

/** 같은 자리(약 10m 안)에 있는 국가유산 묶음. 박물관 소장품처럼 한 곳에 여러 점이 있는 경우가 많다. */
type Spot = { key: string; lat: number; lng: number; items: RoadStop[] };
/** 지도를 멀리서 볼 때 가까운 자리를 묶어 숫자로 보여주는 덩어리 */
type Cluster = { key: string; lat: number; lng: number; spots: Spot[]; count: number; lead: RoadStop };

const GRID_ROWS = 6; // 화면을 이만큼 칸으로 나눠, 한 칸에 핀 하나만 그린다.
const GRID_COLS = 4;
const PIN_SIZE = 48;
const PIN_IMAGE_WIDTH = 160;
const KOREA: Region = { latitude: 36.3, longitude: 127.8, latitudeDelta: 5.6, longitudeDelta: 5.0 };
const KIND_ORDER: Record<string, number> = { '11': 0, '12': 1, '13': 2 };

const regionAround = (latitude: number, longitude: number, delta = 0.08): Region => ({
  latitude,
  longitude,
  latitudeDelta: delta,
  longitudeDelta: delta,
});

/** 좌표들이 모두 들어오는 지역. 아래 카드에 가리지 않게 위아래 여유를 넉넉히 둔다. */
const regionForPoints = (points: { lat: number; lng: number }[], minDelta = 0.02): Region => {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latDelta = Math.max((maxLat - minLat) * 1.6, minDelta);
  return {
    latitude: (minLat + maxLat) / 2 - latDelta * 0.08,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: latDelta,
    longitudeDelta: Math.max((maxLng - minLng) * 1.4, minDelta),
  };
};

const byKind = (a: RoadStop, b: RoadStop) => (KIND_ORDER[a.kdcd] ?? 9) - (KIND_ORDER[b.kdcd] ?? 9);

type PhotoPinProps = {
  latitude: number;
  longitude: number;
  lead: RoadStop;
  imageUrl?: string | null;
  count: number;
  /** 여러 자리를 묶은 핀이면 true. 뒤에 한 장 더 겹쳐 보이게 하고, 누르면 확대한다. */
  stacked: boolean;
  ringColor: string;
  primary: string;
  label: string;
  onPress: () => void;
};

/** 국가유산 사진이 들어간 동그란 핀. 여러 곳이 모여 있으면 개수를 붙인다. */
const PhotoPin = ({
  latitude,
  longitude,
  lead,
  imageUrl,
  count,
  stacked,
  ringColor,
  primary,
  label,
  onPress,
}: PhotoPinProps) => {
  // 사진을 다 그린 뒤에는 지도에 다시 그리지 않게 해서 가볍게 만든다.
  const [settled, setSettled] = useState(!imageUrl);
  const [failed, setFailed] = useState(false);

  return (
    <Marker
      coordinate={{ latitude, longitude }}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={!settled}
      onPress={onPress}
      accessibilityLabel={label}
    >
      <View style={styles.pinWrap}>
        {stacked && <View style={[styles.pin, styles.pinBehind, { borderColor: ringColor }]} />}
        <View style={[styles.pin, { borderColor: ringColor, backgroundColor: KIND_COLORS[lead.kdcd] ?? primary }]}>
          {imageUrl && !failed ? (
            <Image
              source={{ uri: withImageWidth(imageUrl, PIN_IMAGE_WIDTH) }}
              style={styles.pinImage}
              onLoad={() => setSettled(true)}
              onError={() => {
                setFailed(true);
                setSettled(true);
              }}
            />
          ) : (
            <Icon name="business-outline" size={20} color="#FFFFFF" />
          )}
        </View>
        <View style={[styles.pinTail, { borderTopColor: ringColor }]} />
        {count > 1 && (
          <View style={[styles.countBadge, { backgroundColor: stacked ? primary : '#242424' }]}>
            <Text style={styles.badgeText}>{count > 999 ? '999+' : count}</Text>
          </View>
        )}
      </View>
    </Marker>
  );
};

/** 코스에 넣은 곳. 묶음과 상관없이 항상 번호로 보여준다. */
const OrderPin = memo(
  ({ stop, order, primary, onPress }: { stop: RoadStop; order: number; primary: string; onPress: () => void }) => (
    <Marker
      coordinate={{ latitude: stop.lat, longitude: stop.lng }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={false}
      zIndex={1000}
      onPress={onPress}
      accessibilityLabel={`코스 ${order}번째 ${stop.name}`}
    >
      <View style={[styles.order, { backgroundColor: primary }]}>
        <Text style={styles.orderText}>{order}</Text>
      </View>
    </Marker>
  ),
);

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

  // 같은 자리끼리 묶는다. 대표 사진은 국보 → 보물 → 사적 순으로 고른다.
  const spots = useMemo(() => {
    const map = new Map<string, Spot>();
    candidates.forEach((stop) => {
      const key = `${stop.lat.toFixed(4)},${stop.lng.toFixed(4)}`;
      const spot = map.get(key);
      if (spot) spot.items.push(stop);
      else map.set(key, { key, lat: stop.lat, lng: stop.lng, items: [stop] });
    });
    map.forEach((spot) => spot.items.sort(byKind));
    return [...map.values()];
  }, [candidates]);

  // 화면을 칸으로 나눠, 한 칸에 자리가 하나면 사진 핀, 여럿이면 숫자 핀으로 그린다.
  const { singles, clusters, visibleCount } = useMemo(() => {
    const top = region.latitude + region.latitudeDelta / 2;
    const left = region.longitude - region.longitudeDelta / 2;
    const cellLat = region.latitudeDelta / GRID_ROWS;
    const cellLng = region.longitudeDelta / GRID_COLS;
    const cells = new Map<string, Spot[]>();
    let count = 0;
    spots.forEach((spot) => {
      const row = Math.floor((top - spot.lat) / cellLat);
      const col = Math.floor((spot.lng - left) / cellLng);
      if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return;
      count += spot.items.length;
      const key = `${row}:${col}`;
      const cell = cells.get(key);
      if (cell) cell.push(spot);
      else cells.set(key, [spot]);
    });
    const singleSpots: Spot[] = [];
    const clusterList: Cluster[] = [];
    cells.forEach((cellSpots, key) => {
      if (cellSpots.length === 1) {
        singleSpots.push(cellSpots[0]);
        return;
      }
      const total = cellSpots.reduce((sum, spot) => sum + spot.items.length, 0);
      clusterList.push({
        key,
        lat: cellSpots.reduce((sum, spot) => sum + spot.lat * spot.items.length, 0) / total,
        lng: cellSpots.reduce((sum, spot) => sum + spot.lng * spot.items.length, 0) / total,
        spots: cellSpots,
        count: total,
        // 대표 사진: 가장 많이 모인 자리에서, 국보 → 보물 → 사적 순
        lead: [...cellSpots].sort((a, b) => b.items.length - a.items.length || byKind(a.items[0], b.items[0]))[0]
          .items[0],
      });
    });
    return { singles: singleSpots, clusters: clusterList, visibleCount: count };
  }, [spots, region]);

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

  const openSpot = useCallback((spot: Spot) => setActiveItems(spot.items), []);
  const zoomCluster = useCallback(
    (cluster: Cluster) => {
      setActiveItems(null);
      moveTo(regionForPoints(cluster.spots, 0.004));
    },
    [moveTo],
  );

  let hint: string | null = null;
  if (query && candidates.length === 0) hint = '찾는 국가유산이 없어요';
  else if (visibleCount === 0) hint = '이 근처에는 넣을 수 있는 국가유산이 없어요';
  else if (!activeItems) hint = '사진을 눌러 고르세요 · 겹친 사진은 누르면 확대돼요';

  const renderToggle = (stop: RoadStop, compact = false) => {
    const order = orderByKey.get(stopKey(stop)) ?? 0;
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={order > 0 ? `${stop.name} 코스에서 빼기` : `${stop.name} 코스에 넣기`}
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
          {order > 0 ? (compact ? `${order}번째` : `코스 ${order}번째 · 빼기`) : compact ? '넣기' : '코스에 넣기'}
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
      <Text style={{ color: KIND_COLORS[stop.kdcd] ?? theme.colors.primary }}>{stop.kind}</Text>
      {`  ${[stop.city, stop.district].filter(Boolean).join(' ')}`}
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
              label={`국가유산 ${cluster.count}곳, 눌러서 확대`}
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
              label={spot.items.length > 1 ? `${lead.name} 외 ${spot.items.length - 1}곳` : lead.name}
              onPress={() => openSpot(spot)}
            />
          );
        })}
        {selected.map((stop, index) => (
          <OrderPin
            key={`o:${stopKey(stop)}:${index}`}
            stop={stop}
            order={index + 1}
            primary={theme.colors.primary}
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
              {activeItems[0].name}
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
              {`이 자리의 국가유산 ${activeItems.length}곳`}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="닫기"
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
                    {item.name}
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
  pinWrap: {
    alignItems: 'center',
    paddingTop: 7,
    paddingHorizontal: 9,
  },
  pin: {
    width: PIN_SIZE,
    height: PIN_SIZE,
    borderRadius: PIN_SIZE / 2,
    borderWidth: 3,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinBehind: {
    position: 'absolute',
    top: 3,
    left: 15,
    backgroundColor: '#D8D8D8',
  },
  pinImage: {
    width: '100%',
    height: '100%',
  },
  pinTail: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  countBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  order: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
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
