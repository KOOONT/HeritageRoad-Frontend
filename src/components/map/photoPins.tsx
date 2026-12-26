import React, { memo, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Marker, Region } from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS } from '../common/HeritageRow';
import { STAMP_COLOR } from '../../constants/ui';
import { withImageWidth } from '../../hooks/nearby/useThumbnails';
import { HeritageLocation } from '../../types';

/** 같은 자리(약 10m 안)에 있는 국가유산 묶음. 박물관 소장품처럼 한 곳에 여러 점이 있는 경우가 많다. */
export type Spot<T extends HeritageLocation> = { key: string; lat: number; lng: number; items: T[] };
/** 지도를 멀리서 볼 때 가까운 자리를 묶어 겹친 사진으로 보여주는 덩어리 */
export type Cluster<T extends HeritageLocation> = {
  key: string;
  lat: number;
  lng: number;
  spots: Spot<T>[];
  count: number;
  lead: T;
};

const GRID_ROWS = 6; // 화면을 이만큼 칸으로 나눠, 한 칸에 핀 하나만 그린다.
const GRID_COLS = 4;
const PIN_SIZE = 48;
const PIN_IMAGE_WIDTH = 160;
const KIND_ORDER: Record<string, number> = { '11': 0, '12': 1, '13': 2, '15': 3, '16': 4 };

export const KOREA: Region = { latitude: 36.3, longitude: 127.8, latitudeDelta: 5.6, longitudeDelta: 5.0 };

export const regionAround = (latitude: number, longitude: number, delta = 0.08): Region => ({
  latitude,
  longitude,
  latitudeDelta: delta,
  longitudeDelta: delta,
});

/** 좌표들이 모두 들어오는 지역. 아래 카드에 가리지 않게 위아래 여유를 넉넉히 둔다. */
export const regionForPoints = (points: { lat: number; lng: number }[], minDelta = 0.02): Region => {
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

export const byKind = (a: HeritageLocation, b: HeritageLocation) =>
  (KIND_ORDER[a.kdcd] ?? 9) - (KIND_ORDER[b.kdcd] ?? 9);

/** 같은 자리끼리 묶는다. 대표 사진은 국보 → 보물 → 사적 → 명승 → 천연기념물 순으로 고른다. */
export const useSpots = <T extends HeritageLocation>(items: T[]) =>
  useMemo(() => {
    const map = new Map<string, Spot<T>>();
    items.forEach((item) => {
      const key = `${item.lat.toFixed(4)},${item.lng.toFixed(4)}`;
      const spot = map.get(key);
      if (spot) spot.items.push(item);
      else map.set(key, { key, lat: item.lat, lng: item.lng, items: [item] });
    });
    map.forEach((spot) => spot.items.sort(byKind));
    return [...map.values()];
  }, [items]);

/** 화면을 칸으로 나눠, 한 칸에 자리가 하나면 사진 핀, 여럿이면 겹친 사진 핀으로 그린다. */
export const useClusters = <T extends HeritageLocation>(spots: Spot<T>[], region: Region) =>
  useMemo(() => {
    const top = region.latitude + region.latitudeDelta / 2;
    const left = region.longitude - region.longitudeDelta / 2;
    const cellLat = region.latitudeDelta / GRID_ROWS;
    const cellLng = region.longitudeDelta / GRID_COLS;
    const cells = new Map<string, Spot<T>[]>();
    let visibleCount = 0;
    spots.forEach((spot) => {
      const row = Math.floor((top - spot.lat) / cellLat);
      const col = Math.floor((spot.lng - left) / cellLng);
      if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return;
      visibleCount += spot.items.length;
      const key = `${row}:${col}`;
      const cell = cells.get(key);
      if (cell) cell.push(spot);
      else cells.set(key, [spot]);
    });
    const singles: Spot<T>[] = [];
    const clusters: Cluster<T>[] = [];
    cells.forEach((cellSpots, key) => {
      if (cellSpots.length === 1) {
        singles.push(cellSpots[0]);
        return;
      }
      const total = cellSpots.reduce((sum, spot) => sum + spot.items.length, 0);
      clusters.push({
        key,
        lat: cellSpots.reduce((sum, spot) => sum + spot.lat * spot.items.length, 0) / total,
        lng: cellSpots.reduce((sum, spot) => sum + spot.lng * spot.items.length, 0) / total,
        spots: cellSpots,
        count: total,
        // 대표 사진: 가장 많이 모인 자리에서, 국보부터 종목 순
        lead: [...cellSpots].sort((a, b) => b.items.length - a.items.length || byKind(a.items[0], b.items[0]))[0]
          .items[0],
      });
    });
    return { singles, clusters, visibleCount };
  }, [spots, region]);

type PhotoPinProps = {
  latitude: number;
  longitude: number;
  lead: HeritageLocation;
  imageUrl?: string | null;
  count: number;
  /** 여러 자리를 묶은 핀이면 true. 뒤에 한 장 더 겹쳐 보이게 하고, 누르면 확대한다. */
  stacked: boolean;
  /** 고른 핀은 테두리 색을 바꾸고 조금 크게 그린다. */
  ringColor: string;
  primary: string;
  /** 방문 도장을 찍은 곳이면 체크를 붙인다. */
  visited?: boolean;
  label: string;
  onPress: () => void;
};

/** 국가유산 사진이 들어간 동그란 핀. 여러 곳이 모여 있으면 개수를 붙인다. */
export const PhotoPin = ({
  latitude,
  longitude,
  lead,
  imageUrl,
  count,
  stacked,
  ringColor,
  primary,
  visited = false,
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
        {stacked && <View style={[styles.pin, styles.pinBehind]} />}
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
        {visited && (
          <View style={styles.visitedBadge}>
            <Icon name="checkmark" size={13} color="#FFFFFF" />
          </View>
        )}
        {count > 1 && (
          <View style={[styles.countBadge, { backgroundColor: stacked ? primary : '#242424' }]}>
            <Text style={styles.badgeText}>{count > 999 ? '999+' : count}</Text>
          </View>
        )}
      </View>
    </Marker>
  );
};

/** 숫자가 들어간 작은 동그라미 핀 (코스 순서 등) */
export const NumberPin = memo(
  ({
    latitude,
    longitude,
    number,
    color,
    label,
    onPress,
  }: {
    latitude: number;
    longitude: number;
    number: number;
    color: string;
    label: string;
    onPress: () => void;
  }) => (
    <Marker
      coordinate={{ latitude, longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={false}
      zIndex={1000}
      onPress={onPress}
      accessibilityLabel={label}
    >
      <View style={[styles.number, { backgroundColor: color }]}>
        <Text style={styles.numberText}>{number}</Text>
      </View>
    </Marker>
  ),
);

/** 지도 위에 떠 있는 카드·안내에 쓰는 그림자 */
export const floatingShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.18,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 4,
};

const styles = StyleSheet.create({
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
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  pinBehind: {
    position: 'absolute',
    top: 3,
    left: 15,
    borderColor: '#FFFFFF',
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
  visitedBadge: {
    position: 'absolute',
    top: 36,
    right: 3,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: STAMP_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  number: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
