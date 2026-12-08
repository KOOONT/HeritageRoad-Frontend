import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Button, useTheme } from '@rneui/themed';
import MapView, { Callout, Circle, Marker } from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';

import { useHeritageLocations } from '../hooks/nearby/useHeritageLocations';
import { useCurrentLocation } from '../hooks/nearby/useCurrentLocation';
import { heritageKey, useThumbnails } from '../hooks/nearby/useThumbnails';
import { distanceMeters, formatDistance, isInKorea, LatLng, regionForRadius } from '../utils/geo';
import { NEARBY_KINDS, NEARBY_RADII_KM, NEARBY_REGIONS } from '../constants/regions';
import { HeritageLocation } from '../types';
import HeritageRow, { KIND_COLORS, openHeritageDetail } from '../components/common/HeritageRow';
import SaveButton from '../components/details/SaveButton';
import Chip from '../components/common/Chip';

const PAGE_SIZE = 30;
const MAP_MARKER_LIMIT = 200; // 지도에 한 번에 그리는 최대 마커 수 (성능)

type NearbyItem = HeritageLocation & { distance: number };

const Nearby = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const locations = useHeritageLocations();
  const location = useCurrentLocation();

  const [mode, setMode] = useState<'list' | 'map'>('list');
  const [radiusKm, setRadiusKm] = useState(5);
  const [kind, setKind] = useState('all');
  const [region, setRegion] = useState<(typeof NEARBY_REGIONS)[number] | null>(null);
  const [pickingRegion, setPickingRegion] = useState(false);
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  // 사용자가 지역을 고르면 그 지역, 아니면 현재 위치를 기준으로 한다.
  const center: LatLng | null = region ?? location.coords;
  const usingCurrentLocation = !region && Boolean(location.coords);
  const centerLabel = region ? region.name : '현재 위치';
  // 국가유산은 한국 안에만 있으므로, 한국 밖에서는 주변 검색 대신 지역을 고르게 한다.
  const outsideKorea = usingCurrentLocation && !isInKorea(location.coords!);

  const nearbyItems = useMemo<NearbyItem[]>(() => {
    if (!center || !locations.data) return [];
    const radiusM = radiusKm * 1000;
    return locations.data.items
      .filter((item) => kind === 'all' || item.kdcd === kind)
      .map((item) => ({
        ...item,
        distance: distanceMeters(center, {
          latitude: item.lat,
          longitude: item.lng,
        }),
      }))
      .filter((item) => item.distance <= radiusM)
      .sort((a, b) => a.distance - b.distance);
  }, [center?.latitude, center?.longitude, locations.data, radiusKm, kind]);

  const visibleItems = nearbyItems.slice(0, displayCount);
  const thumbnails = useThumbnails(mode === 'list' ? visibleItems.map(heritageKey) : []);

  const changeRadius = (km: number) => {
    setRadiusKm(km);
    setDisplayCount(PAGE_SIZE);
  };
  const changeKind = (code: string) => {
    setKind(code);
    setDisplayCount(PAGE_SIZE);
  };
  const chooseRegion = (next: (typeof NEARBY_REGIONS)[number]) => {
    setRegion(next);
    setPickingRegion(false);
    setRadiusKm((current) => Math.max(current, 10));
    setDisplayCount(PAGE_SIZE);
  };
  const backToCurrentLocation = () => {
    setRegion(null);
    setPickingRegion(false);
    setDisplayCount(PAGE_SIZE);
  };

  const header = (
    <Stack.Screen
      options={{
        title: '내 주변 국가유산',
        headerRight: () =>
          center && !pickingRegion && !outsideKorea ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={mode === 'list' ? '지도로 보기' : '목록으로 보기'}
              hitSlop={8}
              style={styles.headerButton}
              onPress={() => setMode(mode === 'list' ? 'map' : 'list')}
            >
              <Icon
                name={mode === 'list' ? 'map-outline' : 'list'}
                size={22}
                color={theme.colors.black}
                style={styles.headerIcon}
              />
            </TouchableOpacity>
          ) : null,
      }}
    />
  );

  const regionChips = (
    <View style={[styles.chipWrap, outsideKorea && styles.chipWrapCenter]}>
      {NEARBY_REGIONS.map((item) => (
        <Chip
          key={item.name}
          label={item.name}
          selected={region?.name === item.name}
          onPress={() => chooseRegion(item)}
        />
      ))}
    </View>
  );

  // --- 기준 위치가 없거나 지역을 다시 고를 때 ---------------------------------
  if (!center || pickingRegion) {
    const waiting = !location.coords && (location.status === 'checking' || location.status === 'locating');
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
        {header}
        <ScrollView contentContainerStyle={styles.permissionContainer}>
          {location.coords ? null : waiting ? (
            <View style={styles.center}>
              <ActivityIndicator color={theme.colors.primary} />
              <Text style={[styles.message, { color: theme.colors.grey0 }]}>현재 위치를 확인하고 있어요</Text>
            </View>
          ) : (
            <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
              <Icon name="navigate-circle-outline" size={44} color={theme.colors.primary} />
              <Text style={[styles.cardTitle, { color: theme.colors.black }]}>가까운 국가유산을 찾아볼까요?</Text>
              <Text style={[styles.cardText, { color: theme.colors.grey0 }]}>
                {location.status === 'denied'
                  ? '위치 권한이 꺼져 있어요. 설정에서 위치 접근을 허용하거나, 아래에서 지역을 골라 주세요.'
                  : location.status === 'unavailable'
                    ? '현재 위치를 가져오지 못했어요. 위치 서비스가 켜져 있는지 확인하거나, 아래에서 지역을 골라 주세요.'
                    : '가까운 국보·보물·사적을\n거리순으로 보여드려요.'}
              </Text>
              <Text style={[styles.privacyText, { color: theme.colors.grey0 }]}>
                {'위치는 휴대폰 안에서 거리 계산에만 쓰고\n서버로 보내지 않아요.'}
              </Text>
              {location.status === 'denied' ? (
                <Button containerStyle={styles.button} onPress={() => Linking.openSettings()}>
                  설정 열기
                </Button>
              ) : location.status === 'unavailable' ? (
                <Button containerStyle={styles.button} onPress={location.refresh}>
                  다시 시도
                </Button>
              ) : (
                <Button containerStyle={styles.button} onPress={location.requestPermission}>
                  현재 위치 사용하기
                </Button>
              )}
            </View>
          )}
          {!waiting && (
            <>
              <Text
                style={[
                  styles.sectionTitle,
                  location.coords && styles.firstSectionTitle,
                  { color: theme.colors.black },
                ]}
              >
                지역으로 보기
              </Text>
              {regionChips}
              {location.coords && (
                <Button type="clear" containerStyle={styles.textButton} onPress={backToCurrentLocation}>
                  {isInKorea(location.coords) ? '현재 위치 기준으로 보기' : '돌아가기'}
                </Button>
              )}
            </>
          )}
        </ScrollView>
      </View>
    );
  }

  // --- 필터 -------------------------------------------------------------------
  const filters = (
    <View style={[styles.filters, { backgroundColor: theme.colors.background }]}>
      <View style={styles.centerRow}>
        <Icon name={usingCurrentLocation ? 'navigate' : 'location-outline'} size={14} color={theme.colors.primary} />
        <Text style={[styles.centerText, { color: theme.colors.black }]}>{centerLabel} 기준</Text>
        {usingCurrentLocation && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="현재 위치 새로고침"
            hitSlop={8}
            onPress={location.refresh}
          >
            <Icon name="refresh" size={16} color={theme.colors.grey0} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          hitSlop={8}
          style={styles.linkButton}
          onPress={() => setPickingRegion(true)}
        >
          <Text style={[styles.linkText, { color: theme.colors.primary }]}>{region ? '지역 바꾸기' : '지역 선택'}</Text>
        </TouchableOpacity>
      </View>
      {!outsideKorea && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {NEARBY_RADII_KM.map((km) => (
            <Chip key={km} label={`${km}km`} selected={radiusKm === km} onPress={() => changeRadius(km)} />
          ))}
          <View style={[styles.chipDivider, { backgroundColor: theme.colors.grey3 }]} />
          {NEARBY_KINDS.map((item) => (
            <Chip
              key={item.code}
              label={item.label}
              selected={kind === item.code}
              onPress={() => changeKind(item.code)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );

  // --- 목록 데이터 상태 ------------------------------------------------------
  let body: React.ReactNode;
  if (locations.isPending) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
        <Text style={[styles.message, { color: theme.colors.grey0 }]}>국가유산 위치를 불러오고 있어요</Text>
      </View>
    );
  } else if (locations.isError) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>국가유산 위치를 불러오지 못했어요.</Text>
        <Button type="outline" containerStyle={styles.button} onPress={() => locations.refetch()}>
          다시 시도
        </Button>
      </View>
    );
  } else if (outsideKorea) {
    body = (
      <ScrollView contentContainerStyle={styles.emptyContainer}>
        <Icon name="earth-outline" size={40} color={theme.colors.grey3} />
        <Text style={[styles.message, { color: theme.colors.black }]}>
          {'지금 계신 곳이 한국 밖이에요.\n국가유산은 한국 안에서만 찾을 수 있어요.'}
        </Text>
        <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>지역을 골라 둘러보기</Text>
        {regionChips}
      </ScrollView>
    );
  } else if (mode === 'map') {
    const markers = nearbyItems.slice(0, MAP_MARKER_LIMIT);
    body = (
      <MapView
        // 기준 위치나 반경이 바뀌면 지도를 새로 그려 그 범위로 맞춘다. (그 외에는 사용자가 자유롭게 움직일 수 있게)
        key={`${center.latitude.toFixed(4)},${center.longitude.toFixed(4)},${radiusKm}`}
        style={styles.map}
        initialRegion={regionForRadius(center, radiusKm * 1000)}
        showsUserLocation={Boolean(location.coords)}
        showsMyLocationButton={false}
        loadingEnabled
        loadingIndicatorColor={theme.colors.primary}
      >
        <Circle
          center={center}
          radius={radiusKm * 1000}
          strokeColor="rgba(1,146,159,0.6)"
          fillColor="rgba(1,146,159,0.08)"
        />
        {markers.map((item) => (
          <Marker
            key={heritageKey(item)}
            coordinate={{ latitude: item.lat, longitude: item.lng }}
            pinColor={KIND_COLORS[item.kdcd]}
            tracksViewChanges={false}
          >
            <Callout onPress={() => openHeritageDetail(router, item)}>
              <View style={styles.callout}>
                <Text numberOfLines={2} style={styles.calloutTitle}>
                  {item.name}
                </Text>
                <Text style={styles.calloutText}>{`${item.kind} · ${formatDistance(item.distance)}`}</Text>
                <Text style={styles.calloutLink}>자세히 보기 ›</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    );
  } else if (nearbyItems.length === 0) {
    const nextRadius = NEARBY_RADII_KM.find((km) => km > radiusKm);
    const kindLabel = kind === 'all' ? '국가유산' : (NEARBY_KINDS.find((k) => k.code === kind)?.label ?? '');
    const particle = kindLabel.endsWith('보') ? '가' : '이'; // 국보가 / 보물이 / 사적이 / 국가유산이
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>
          {`반경 ${radiusKm}km 안에 ${kindLabel}${particle} 없어요.`}
        </Text>
        {nextRadius ? (
          <Button type="outline" containerStyle={styles.button} onPress={() => changeRadius(nextRadius)}>
            {`${nextRadius}km로 넓혀 보기`}
          </Button>
        ) : (
          <Button type="outline" containerStyle={styles.button} onPress={() => setPickingRegion(true)}>
            다른 지역 보기
          </Button>
        )}
      </View>
    );
  } else {
    body = (
      <FlashList
        data={visibleItems}
        extraData={thumbnails}
        keyExtractor={heritageKey}
        estimatedItemSize={97}
        ListHeaderComponent={
          <Text style={[styles.countText, { color: theme.colors.grey0 }]}>
            {`${nearbyItems.length.toLocaleString()}곳 · 가까운 순`}
          </Text>
        }
        renderItem={({ item }) => (
          <HeritageRow
            item={item}
            imageUrl={thumbnails[heritageKey(item)]}
            distance={formatDistance(item.distance)}
            onPress={() => openHeritageDetail(router, item)}
            right={<SaveButton item={{ ...item, imageUrl: thumbnails[heritageKey(item)] }} circle={false} size={22} />}
          />
        )}
        onEndReached={() => {
          if (displayCount < nearbyItems.length) setDisplayCount((count) => count + PAGE_SIZE);
        }}
        onEndReachedThreshold={0.5}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      {header}
      {filters}
      <View style={styles.content}>{body}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    minHeight: 200,
  },
  // iOS 헤더 버튼은 크기를 정해 주지 않으면 아이콘이 버튼 가운데에서 벗어난다.
  headerButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    lineHeight: 22,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
  },
  permissionContainer: {
    padding: 16,
  },
  card: {
    alignItems: 'center',
    borderRadius: 12,
    padding: 20,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 10,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  privacyText: {
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    marginTop: 16,
    minWidth: 180,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 10,
  },
  firstSectionTitle: {
    marginTop: 4,
  },
  textButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  filters: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  centerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  centerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  linkButton: {
    marginLeft: 12,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  chipWrapCenter: {
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 24,
  },
  chipRow: {
    alignItems: 'center',
    paddingRight: 16,
  },
  chipDivider: {
    width: StyleSheet.hairlineWidth,
    height: 20,
    marginLeft: 4,
    marginRight: 10,
    marginBottom: 6,
  },
  countText: {
    fontSize: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  map: {
    flex: 1,
  },
  callout: {
    width: 180,
    padding: 4,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#242424',
  },
  calloutText: {
    fontSize: 12,
    color: '#555555',
    marginTop: 2,
  },
  calloutLink: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#01929F',
    marginTop: 4,
  },
});

export default Nearby;
