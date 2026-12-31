import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { useCurrentLocation } from '../../hooks/nearby/useCurrentLocation';
import { heritageKey, useThumbnails } from '../../hooks/nearby/useThumbnails';
import { useVisits } from '../../hooks/visits/useVisits';
import { distanceMeters, formatDistance, isInKorea, LatLng } from '../../utils/geo';
import { NEARBY_KINDS, NEARBY_RADII_KM, NEARBY_REGIONS } from '../../constants/regions';
import HeritageRow, { KIND_COLORS, openHeritageDetail } from '../../components/common/HeritageRow';
import NearbyMap, { NearbyItem } from '../../components/nearby/NearbyMap';
import MenuCard from '../../components/home/MenuCard';
import SaveButton from '../../components/details/SaveButton';
import Chip from '../../components/common/Chip';
import { pick, t, translate } from '../../i18n';

const PAGE_SIZE = 30;
const FILTER_PADDING = 16;

const Nearby = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const locations = useHeritageLocations();
  const location = useCurrentLocation();
  const { items: visits, isVisited } = useVisits();

  const [mode, setMode] = useState<'list' | 'map'>('list');
  const [radiusKm, setRadiusKm] = useState(5);
  const [kind, setKind] = useState('all');
  const [region, setRegion] = useState<(typeof NEARBY_REGIONS)[number] | null>(null);
  const [pickingRegion, setPickingRegion] = useState(false);
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  // 사용자가 지역을 고르면 그 지역, 아니면 현재 위치를 기준으로 한다.
  const center: LatLng | null = region ?? location.coords;
  const usingCurrentLocation = !region && Boolean(location.coords);
  const centerLabel = region ? translate(region.name) : t('현재 위치');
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
        title: t('내 주변 국가유산'),
        headerRight: () =>
          center && !pickingRegion && !outsideKorea ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={mode === 'list' ? t('지도로 보기') : t('목록으로 보기')}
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
          label={translate(item.name)}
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
              <Text style={[styles.message, { color: theme.colors.grey0 }]}>{t('현재 위치를 확인하고 있어요')}</Text>
            </View>
          ) : (
            <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
              <Icon name="navigate-circle-outline" size={44} color={theme.colors.primary} />
              <Text style={[styles.cardTitle, { color: theme.colors.black }]}>
                {t('가까운 국가유산을 찾아볼까요?')}
              </Text>
              <Text style={[styles.cardText, { color: theme.colors.grey0 }]}>
                {location.status === 'denied'
                  ? t('위치 권한이 꺼져 있어요. 설정에서 위치 접근을 허용하거나, 아래에서 지역을 골라 주세요.')
                  : location.status === 'unavailable'
                    ? t(
                        '현재 위치를 가져오지 못했어요. 위치 서비스가 켜져 있는지 확인하거나, 아래에서 지역을 골라 주세요.',
                      )
                    : t('국보부터 천연기념물까지\n가까운 순으로 보여드려요.')}
              </Text>
              <Text style={[styles.privacyText, { color: theme.colors.grey0 }]}>
                {t('위치는 휴대폰 안에서 거리 계산에만 쓰고\n서버로 보내지 않아요.')}
              </Text>
              {location.status === 'denied' ? (
                <Button containerStyle={styles.button} onPress={() => Linking.openSettings()}>
                  {t('설정 열기')}
                </Button>
              ) : location.status === 'unavailable' ? (
                <Button containerStyle={styles.button} onPress={location.refresh}>
                  {t('다시 시도')}
                </Button>
              ) : (
                <Button containerStyle={styles.button} onPress={location.requestPermission}>
                  {t('현재 위치 사용하기')}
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
                {t('지역으로 보기')}
              </Text>
              {regionChips}
              {location.coords && (
                <Button type="clear" containerStyle={styles.textButton} onPress={backToCurrentLocation}>
                  {isInKorea(location.coords) ? t('현재 위치 기준으로 보기') : t('돌아가기')}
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
    <View style={[styles.filters, { backgroundColor: theme.colors.background, borderColor: theme.colors.grey4 }]}>
      <View style={styles.centerRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('{place} 기준, 눌러서 지역 바꾸기', { place: centerLabel })}
          activeOpacity={0.8}
          onPress={() => setPickingRegion(true)}
          style={[styles.centerPill, { backgroundColor: theme.colors.grey5 }]}
        >
          <Icon name={usingCurrentLocation ? 'navigate' : 'location'} size={14} color={theme.colors.primary} />
          <Text numberOfLines={1} style={[styles.centerText, { color: theme.colors.black }]}>
            {t('{place} 기준', { place: centerLabel })}
          </Text>
          <Icon name="chevron-down" size={14} color={theme.colors.grey0} />
        </TouchableOpacity>
        {usingCurrentLocation && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('현재 위치 새로고침')}
            hitSlop={8}
            style={styles.refreshButton}
            onPress={location.refresh}
          >
            <Icon name="refresh" size={17} color={theme.colors.grey0} />
          </TouchableOpacity>
        )}
      </View>
      {!outsideKorea && (
        <>
          <View style={[styles.segment, { backgroundColor: theme.colors.grey5 }]}>
            {NEARBY_RADII_KM.map((km) => {
              const on = radiusKm === km;
              return (
                <TouchableOpacity
                  key={km}
                  accessibilityRole="tab"
                  accessibilityLabel={t('반경 {km}킬로미터', { km })}
                  accessibilityState={{ selected: on }}
                  activeOpacity={0.8}
                  onPress={() => changeRadius(km)}
                  style={[styles.segmentItem, on && [styles.segmentOn, { backgroundColor: theme.colors.background }]]}
                >
                  <Text
                    maxFontSizeMultiplier={1.6}
                    style={[
                      styles.segmentText,
                      { color: on ? theme.colors.primary : theme.colors.grey0 },
                      on && styles.segmentTextOn,
                    ]}
                  >
                    {`${km}km`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.kindScroll}
            contentContainerStyle={styles.kindRow}
          >
            {NEARBY_KINDS.map((item) => (
              <Chip
                key={item.code}
                label={item.label}
                dotColor={KIND_COLORS[item.code]}
                selected={kind === item.code}
                onPress={() => changeKind(item.code)}
              />
            ))}
          </ScrollView>
        </>
      )}
    </View>
  );

  const planCard = (
    <MenuCard
      icon="time"
      color="#01929F"
      title={t('시간에 맞춘 코스 만들기')}
      text={t('2시간, 반나절, 하루 중에 골라 보세요')}
      onPress={() => router.push({ pathname: '/plan', params: region ? { region: region.name } : {} })}
    />
  );

  // --- 목록 데이터 상태 ------------------------------------------------------
  let body: React.ReactNode;
  if (locations.isPending) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
        <Text style={[styles.message, { color: theme.colors.grey0 }]}>{t('국가유산 위치를 불러오고 있어요')}</Text>
      </View>
    );
  } else if (locations.isError) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>{t('국가유산 위치를 불러오지 못했어요.')}</Text>
        <Button type="outline" containerStyle={styles.button} onPress={() => locations.refetch()}>
          {t('다시 시도')}
        </Button>
      </View>
    );
  } else if (outsideKorea) {
    body = (
      <ScrollView contentContainerStyle={styles.emptyContainer}>
        <Icon name="earth-outline" size={40} color={theme.colors.grey3} />
        <Text style={[styles.message, { color: theme.colors.black }]}>
          {t('지금 계신 곳이 한국 밖이에요.\n국가유산은 한국 안에서만 찾을 수 있어요.')}
        </Text>
        <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('지역을 골라 둘러보기')}</Text>
        {regionChips}
      </ScrollView>
    );
  } else if (mode === 'map') {
    body = (
      <NearbyMap
        // 기준 위치나 반경이 바뀌면 지도를 새로 그려 그 범위로 맞춘다. (그 외에는 사용자가 자유롭게 움직일 수 있게)
        key={`${center.latitude.toFixed(4)},${center.longitude.toFixed(4)},${radiusKm}`}
        items={nearbyItems}
        center={center}
        radiusKm={radiusKm}
        showsUserLocation={Boolean(location.coords)}
      />
    );
  } else if (nearbyItems.length === 0) {
    const nextRadius = NEARBY_RADII_KM.find((km) => km > radiusKm);
    const kindLabel = kind === 'all' ? t('국가유산') : (NEARBY_KINDS.find((k) => k.code === kind)?.label ?? '');
    const particle = pick(kindLabel.endsWith('보') ? '가' : '이', ''); // 국보가 / 보물이 / 사적이 / 국가유산이
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: theme.colors.black }]}>
          {t('반경 {km}km 안에 {kind}{particle} 없어요.', { km: radiusKm, kind: kindLabel, particle })}
        </Text>
        {nextRadius ? (
          <Button type="outline" containerStyle={styles.button} onPress={() => changeRadius(nextRadius)}>
            {t('{km}km로 넓혀 보기', { km: nextRadius })}
          </Button>
        ) : (
          <Button type="outline" containerStyle={styles.button} onPress={() => setPickingRegion(true)}>
            {t('다른 지역 보기')}
          </Button>
        )}
      </View>
    );
  } else {
    body = (
      <FlashList
        data={visibleItems}
        extraData={{ thumbnails, visits }}
        keyExtractor={heritageKey}
        estimatedItemSize={97}
        ListHeaderComponent={
          <>
            {planCard}
            <Text style={[styles.countText, { color: theme.colors.grey0 }]}>
              {t('{count}곳 · 가까운 순', { count: nearbyItems.length.toLocaleString() })}
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <HeritageRow
            item={item}
            imageUrl={thumbnails[heritageKey(item)]}
            distance={formatDistance(item.distance)}
            visited={isVisited(item)}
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
    paddingHorizontal: FILTER_PADDING,
    paddingTop: 12,
    paddingBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  centerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  centerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    borderRadius: 16,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  centerText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
    marginRight: 3,
  },
  refreshButton: {
    marginLeft: 10,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 7,
  },
  segmentOn: {
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
  },
  segmentTextOn: {
    fontWeight: 'bold',
  },
  // 화면 가장자리까지 넘어가게 좌우 여백을 안쪽에 둔다.
  kindScroll: {
    marginHorizontal: -FILTER_PADDING,
    marginTop: 10,
  },
  kindRow: {
    paddingHorizontal: FILTER_PADDING,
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
  countText: {
    fontSize: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
});

export default Nearby;
