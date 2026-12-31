import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import PagerView from 'react-native-pager-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import NarrationBar from '../../components/details/NarrationBar';
import TextSizeControl from '../../components/details/TextSizeControl';
import SpotPage from '../../components/palaces/SpotPage';
import { findPalace, Palace } from '../../constants/palaces';
import { useNarration } from '../../hooks/narration/useNarration';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { usePalaces } from '../../hooks/palaces/usePalaces';
import { useTextScale } from '../../hooks/settings/useTextScale';
import { resolveStops, stopKey } from '../../utils/road';
import { language, t } from '../../i18n';

/** 궁궐의 장소를 걷는 순서대로 옆으로 넘기며 해설을 읽고 듣는다. */
const PalaceWalk = ({ palace, first }: { palace: Palace; first: number }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { textScale } = useTextScale();
  const { found, toggleFound } = usePalaces();
  const { data: locations } = useHeritageLocations();
  const pager = useRef<PagerView>(null);
  const [page, setPage] = useState(first);
  const { spots } = palace;
  const narration = useNarration(spots[page].text, language);
  const narrating = narration.status === 'playing' || narration.status === 'paused';
  const places = useMemo(
    () => resolveStops(spots.flatMap(({ place }) => place ?? []).join(','), locations?.items),
    [spots, locations],
  );
  const foundSpots = found[palace.id] ?? [];
  const lastPage = spots.length - 1;

  const select = (next: number) => {
    if (next === page) return;
    narration.reset(); // 앞 장소의 해설이 이어서 들리지 않게 한다.
    setPage(next);
  };

  const close = () =>
    router.canGoBack() ? router.back() : router.replace({ pathname: '/palaces/[id]', params: { id: palace.id } });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ title: palace.name, headerRight: () => <TextSizeControl /> }} />
      <View accessible={false} style={styles.progress}>
        {spots.map((spot, index) => (
          <View
            key={spot.id}
            style={[styles.segment, { backgroundColor: index <= page ? theme.colors.primary : theme.colors.grey4 }]}
          />
        ))}
      </View>

      <PagerView
        ref={pager}
        style={styles.pager}
        initialPage={first}
        onPageSelected={(event) => select(event.nativeEvent.position)}
      >
        {spots.map((spot, index) => (
          <View key={spot.id} style={styles.pager}>
            {/* 사진이 많아서 지금 보는 곳과 바로 옆만 그린다. */}
            {Math.abs(index - page) <= 1 && (
              <SpotPage
                spot={spot}
                index={index}
                total={spots.length}
                place={places.find((place) => stopKey(place) === spot.place)}
                found={foundSpots.includes(spot.id)}
                textScale={textScale}
                reading={index === page && narrating ? narration.index : undefined}
                narration={
                  <NarrationBar
                    status={index === page ? narration.status : 'idle'}
                    rate={narration.rate}
                    onPlay={narration.play}
                    onPause={narration.pause}
                    onReset={narration.reset}
                    onChangeRate={narration.changeRate}
                  />
                }
                onToggleFound={() => toggleFound(palace.id, spot.id)}
              />
            )}
          </View>
        ))}
      </PagerView>

      <View style={[styles.footer, { borderTopColor: theme.colors.grey4, paddingBottom: Math.max(insets.bottom, 12) }]}>
        {page > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('이전')}
            activeOpacity={0.7}
            onPress={() => pager.current?.setPage(page - 1)}
            style={[styles.back, { borderColor: theme.colors.grey3 }]}
          >
            <Icon name="chevron-back" size={22} color={theme.colors.black} />
          </TouchableOpacity>
        )}
        <Button
          onPress={() => (page === lastPage ? close() : pager.current?.setPage(page + 1))}
          containerStyle={styles.next}
          buttonStyle={styles.nextBody}
          titleStyle={styles.nextText}
        >
          {page === lastPage ? t('산책 마치기') : t('다음')}
        </Button>
      </View>
    </View>
  );
};

const PalaceWalkScreen = () => {
  const { id, spot } = useLocalSearchParams<{ id: string; spot?: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const palace = findPalace(id);

  if (palace) {
    const first = Math.max(
      0,
      palace.spots.findIndex((item) => item.id === spot),
    );
    return <PalaceWalk key={`${palace.id}-${first}`} palace={palace} first={first} />;
  }

  return (
    <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
      <Text style={[styles.message, { color: theme.colors.black }]}>{t('궁궐을 찾을 수 없어요.')}</Text>
      <Button type="clear" onPress={() => router.navigate('/')}>
        {t('홈으로')}
      </Button>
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
  progress: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    marginHorizontal: 2,
  },
  pager: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  back: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  next: {
    flex: 1,
    borderRadius: 10,
  },
  nextBody: {
    minHeight: 48,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default PalaceWalkScreen;
