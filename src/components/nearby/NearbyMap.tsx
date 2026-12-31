import React, { useCallback, useRef, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, ViewToken } from 'react-native';
import MapView, { Circle, Region } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS, openHeritageDetail } from '../common/HeritageRow';
import SaveButton from '../details/SaveButton';
import { Cluster, floatingShadow, PhotoPin, regionForPoints, Spot, useClusters, useSpots } from '../map/photoPins';
import { heritageKey, useThumbnailMap, withImageWidth } from '../../hooks/nearby/useThumbnails';
import { useVisits } from '../../hooks/visits/useVisits';
import { HeritageLocation } from '../../types';
import { formatDistance, LatLng, regionForRadius } from '../../utils/geo';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

export type NearbyItem = HeritageLocation & { distance: number };

type Props = {
  items: NearbyItem[];
  center: LatLng;
  radiusKm: number;
  showsUserLocation: boolean;
};

/** 내 주변 국가유산 지도. 사진 핀을 누르면 아래 카드에서 자세히 보거나 저장할 수 있다. */
const NearbyMap = ({ items, center, radiusKm, showsUserLocation }: Props) => {
  const { theme } = useTheme();
  const router = useRouter();
  const { isVisited } = useVisits();
  const mapRef = useRef<MapView>(null);
  const [initialRegion] = useState<Region>(() => regionForRadius(center, radiusKm * 1000));
  const [region, setRegion] = useState<Region>(initialRegion);
  const [activeItems, setActiveItems] = useState<NearbyItem[] | null>(null);

  // 코드로 지도를 옮길 때는 지도가 바뀐 지역을 알려 주지 않는 경우가 있어서, 옮긴 지역을 직접 기억한다.
  const moveTo = useCallback((next: Region) => {
    mapRef.current?.animateToRegion(next, 400);
    setRegion(next);
  }, []);

  const spots = useSpots(items);
  const { singles, clusters } = useClusters(spots, region);

  const [visibleListKeys, setVisibleListKeys] = useState<string[]>([]);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setVisibleListKeys(viewableItems.map((token) => heritageKey(token.item as NearbyItem)));
  }).current;

  const thumbnailOf = useThumbnailMap([
    ...singles.map((spot) => heritageKey(spot.items[0])),
    ...clusters.map((cluster) => heritageKey(cluster.lead)),
    ...(activeItems?.length === 1 ? [heritageKey(activeItems[0])] : visibleListKeys),
  ]);

  const activeKey = activeItems ? heritageKey(activeItems[0]) : null;
  const open = (item: NearbyItem) => openHeritageDetail(router, item);

  const renderThumb = (item: NearbyItem, style: object) => {
    const url = thumbnailOf(heritageKey(item));
    return url ? (
      <Image source={{ uri: withImageWidth(url, 240) }} style={style} />
    ) : (
      <View style={[style, styles.thumbEmpty, { backgroundColor: theme.colors.grey4 }]}>
        <Icon name="image-outline" size={20} color={theme.colors.grey3} />
      </View>
    );
  };

  const kindBadge = (item: NearbyItem) => {
    const color = KIND_COLORS[item.kdcd] ?? theme.colors.primary;
    return (
      <View style={[styles.kindBadge, { borderColor: color }]}>
        <Text style={[styles.kindText, { color }]}>{translate(item.kind)}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        onRegionChangeComplete={(next) => setRegion(next)}
        onPress={(event) => {
          // iOS에서는 핀을 눌러도 지도 onPress가 함께 온다.
          if (event.nativeEvent.action !== 'marker-press') setActiveItems(null);
        }}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        showsPointsOfInterest={false}
        loadingEnabled
        loadingIndicatorColor={theme.colors.primary}
      >
        <Circle
          center={center}
          radius={radiusKm * 1000}
          strokeWidth={1.5}
          strokeColor="rgba(1,146,159,0.5)"
          fillColor="rgba(1,146,159,0.06)"
        />
        {clusters.map((cluster: Cluster<NearbyItem>) => {
          const imageUrl = thumbnailOf(heritageKey(cluster.lead));
          return (
            <PhotoPin
              key={`c:${cluster.key}:${heritageKey(cluster.lead)}:${cluster.count}:${imageUrl ? 1 : 0}`}
              latitude={cluster.lat}
              longitude={cluster.lng}
              lead={cluster.lead}
              imageUrl={imageUrl}
              count={cluster.count}
              stacked
              ringColor="#FFFFFF"
              primary={theme.colors.primary}
              label={t('국가유산 {count}곳, 눌러서 확대', { count: cluster.count })}
              onPress={() => {
                setActiveItems(null);
                moveTo(regionForPoints(cluster.spots, 0.004));
              }}
            />
          );
        })}
        {singles.map((spot: Spot<NearbyItem>) => {
          const lead = spot.items[0];
          const imageUrl = thumbnailOf(heritageKey(lead));
          const visited = spot.items.every(isVisited);
          const active = activeKey !== null && spot.items.some((item) => heritageKey(item) === activeKey);
          return (
            <PhotoPin
              key={`s:${spot.key}:${spot.items.length}:${imageUrl ? 1 : 0}:${active ? 1 : 0}:${visited ? 1 : 0}`}
              latitude={spot.lat}
              longitude={spot.lng}
              lead={lead}
              imageUrl={imageUrl}
              count={spot.items.length}
              stacked={false}
              visited={visited}
              ringColor={active ? theme.colors.primary : '#FFFFFF'}
              primary={theme.colors.primary}
              label={
                spot.items.length > 1
                  ? t('{name} 외 {count}곳', { name: heritageName(lead), count: spot.items.length - 1 })
                  : heritageName(lead)
              }
              onPress={() => setActiveItems(spot.items)}
            />
          );
        })}
      </MapView>

      <View pointerEvents="box-none" style={styles.topBar}>
        <View style={[styles.countPill, floatingShadow, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.countText, { color: theme.colors.black }]}>
            {t('반경 {km}km · {count}곳', { km: radiusKm, count: items.length.toLocaleString() })}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('기준 위치로 돌아가기')}
          activeOpacity={0.8}
          onPress={() => moveTo(regionForRadius(center, radiusKm * 1000))}
          style={[styles.roundButton, floatingShadow, { backgroundColor: theme.colors.background }]}
        >
          <Icon name="locate" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {activeItems?.length === 1 && (
        <View style={[styles.card, floatingShadow, { backgroundColor: theme.colors.background }]}>
          <TouchableOpacity
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={t('{name} 자세히 보기', { name: heritageName(activeItems[0]) })}
            onPress={() => open(activeItems[0])}
            style={styles.singleRow}
          >
            {renderThumb(activeItems[0], styles.cardImage)}
            <View style={styles.cardBody}>
              <Text numberOfLines={2} style={[styles.cardName, { color: theme.colors.black }]}>
                {heritageName(activeItems[0])}
              </Text>
              <View style={styles.metaRow}>
                {kindBadge(activeItems[0])}
                <Text numberOfLines={1} style={[styles.region, { color: theme.colors.grey0 }]}>
                  {formatRegion(activeItems[0].city, activeItems[0].district)}
                </Text>
              </View>
              <View style={styles.distanceRow}>
                <Icon name="walk-outline" size={14} color={theme.colors.primary} />
                <Text style={[styles.distance, { color: theme.colors.primary }]}>
                  {formatDistance(activeItems[0].distance)}
                </Text>
              </View>
            </View>
            <SaveButton
              item={{ ...activeItems[0], imageUrl: thumbnailOf(heritageKey(activeItems[0])) }}
              circle={false}
              size={22}
            />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            onPress={() => open(activeItems[0])}
            style={[styles.detailButton, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={styles.detailText}>{t('자세히 보기')}</Text>
            <Icon name="chevron-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      {activeItems && activeItems.length > 1 && (
        <View style={[styles.card, styles.listCard, floatingShadow, { backgroundColor: theme.colors.background }]}>
          <View style={styles.listHeader}>
            <View style={styles.listHeaderText}>
              <Text style={[styles.listTitle, { color: theme.colors.black }]}>
                {t('이 자리의 국가유산 {count}곳', { count: activeItems.length })}
              </Text>
              <Text style={[styles.listSub, { color: theme.colors.primary }]}>
                {formatDistance(activeItems[0].distance)}
              </Text>
            </View>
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
            keyExtractor={heritageKey}
            onViewableItemsChanged={onViewableItemsChanged}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`${heritageName(item)}, ${translate(item.kind)}`}
                onPress={() => open(item)}
                style={[styles.listRow, { borderColor: theme.colors.grey4 }]}
              >
                {renderThumb(item, styles.listImage)}
                <View style={styles.cardBody}>
                  <Text numberOfLines={1} style={[styles.listName, { color: theme.colors.black }]}>
                    {heritageName(item)}
                  </Text>
                  <View style={styles.metaRow}>{kindBadge(item)}</View>
                </View>
                <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
              </TouchableOpacity>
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
  topBar: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countPill: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
  },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 24,
    borderRadius: 16,
    padding: 12,
  },
  singleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardImage: {
    width: 84,
    height: 84,
    borderRadius: 12,
  },
  thumbEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  cardName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  kindBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginRight: 6,
  },
  kindText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  region: {
    flex: 1,
    fontSize: 12,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  distance: {
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 3,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingVertical: 11,
    marginTop: 12,
  },
  detailText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginRight: 2,
  },
  listCard: {
    maxHeight: 340,
    paddingHorizontal: 0,
    paddingBottom: 4,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  listHeaderText: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  listTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  listSub: {
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 6,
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

export default NearbyMap;
