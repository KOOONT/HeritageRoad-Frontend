import React, { useEffect, useRef, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import { openHeritageDetail } from '../../components/common/HeritageRow';
import GuideStopCard from '../../components/roads/GuideStopCard';
import RoadMap from '../../components/roads/RoadMap';
import RoadStopList from '../../components/roads/RoadStopList';
import { useRoadGuide } from '../../hooks/guide/useRoadGuide';
import { useWatchLocation } from '../../hooks/guide/useWatchLocation';
import { useVisits } from '../../hooks/visits/useVisits';
import { RoadGuide } from '../../types';
import { distanceMeters, LatLng } from '../../utils/geo';
import { stopKey } from '../../utils/road';
import { t } from '../../i18n';

/** 이보다 멀면 지도에 나와 장소를 같이 담지 않는다. (너무 작게 보인다) */
const FIT_WITH_ME_M = 30000;

/** 코스 따라가기: 지금 갈 곳과 남은 거리를 크게 보여주고, 도착하면 도장을 찍고 다음 장소로 넘어간다. */
const RoadGuideScreen = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { active, loaded, goTo, finish } = useRoadGuide();
  const { items: visits, isVisited } = useVisits();
  const { status, position } = useWatchLocation();
  const [focus, setFocus] = useState<LatLng[]>([]);
  const scrollRef = useRef<ScrollView>(null);

  // 그만두면 저장된 코스가 먼저 사라지므로, 화면이 닫히는 동안에는 마지막 내용을 보여준다.
  const last = useRef<RoadGuide | null>(null);
  if (active) last.current = active;
  const guide = active ?? last.current;

  const stop = guide?.stops[guide.index];
  const hasPosition = position !== null;

  // 장소가 바뀌거나 위치를 처음 받았을 때만 지도를 맞춘다. 걸을 때마다 맞추면 지도를 볼 수가 없다.
  useEffect(() => {
    if (!guide) return;
    if (!stop) {
      setFocus(guide.stops.map(({ lat, lng }) => ({ latitude: lat, longitude: lng })));
      return;
    }
    const target = { latitude: stop.lat, longitude: stop.lng };
    const distance = position ? distanceMeters(position, target) : null;
    // 바로 옆이면 둘을 맞췄을 때 지나치게 확대되므로 장소만 보여준다.
    setFocus(position && distance! > 150 && distance! < FIT_WITH_ME_M ? [position, target] : [target]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide?.index, hasPosition]);

  if (!guide) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        {loaded && (
          <>
            <Text style={[styles.message, { color: theme.colors.black }]}>{t('따라가는 코스가 없어요.')}</Text>
            <Button type="clear" onPress={() => router.replace('/roads')}>
              {t('코스 고르기')}
            </Button>
          </>
        )}
      </View>
    );
  }

  const { stops, index, title } = guide;
  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/');
    finish();
  };
  const confirmStop = () => {
    Alert.alert(t('코스 그만 따라가기'), t('찍은 도장은 그대로 남아요.'), [
      { text: t('계속 가기'), style: 'cancel' },
      { text: t('그만하기'), style: 'destructive', onPress: leave },
    ]);
  };
  const jumpTo = (next: number) => {
    goTo(next);
    // 목록은 아래쪽에 있으므로, 바뀐 장소가 보이게 위로 올린다.
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };
  const visitedCount = stops.filter((item) => isVisited(item)).length;

  return (
    <ScrollView ref={scrollRef} style={{ backgroundColor: theme.colors.grey5 }} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title }} />
      <RoadMap
        stops={stops}
        currentIndex={index}
        focus={focus}
        showsUser={status === 'ready'}
        onPressStop={(item) => openHeritageDetail(router, item)}
      />

      {stop ? (
        <GuideStopCard
          // 장소마다 새로 만들어서 앞 장소의 도장 찍는 상태가 남지 않게 한다.
          key={stopKey(stop)}
          stop={stop}
          index={index}
          count={stops.length}
          status={status}
          position={position}
          onPrev={() => goTo(index - 1)}
          onNext={() => goTo(index + 1)}
        />
      ) : (
        <View style={[styles.card, styles.done, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.doneTitle, { color: theme.colors.black }]}>{t('코스를 마쳤어요!')}</Text>
          <Text style={[styles.doneText, { color: theme.colors.grey0 }]}>
            {visitedCount === stops.length
              ? t('{count}곳 모두 도장을 찍었어요. 수고하셨어요.', { count: stops.length })
              : t('{count}곳 중 {visitedCount}곳에 도장을 찍었어요.', { count: stops.length, visitedCount })}
          </Text>
          <View style={styles.doneButtons}>
            {visits.length > 0 && (
              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.8}
                onPress={() => router.push('/stamps')}
                style={[styles.doneButton, { backgroundColor: theme.colors.grey5 }]}
              >
                <Text style={[styles.doneButtonText, { color: theme.colors.black }]}>{t('도장첩 보기')}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.8}
              onPress={leave}
              style={[styles.doneButton, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={[styles.doneButtonText, { color: '#FFFFFF' }]}>{t('마치기')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {status === 'denied' && stop && (
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.8}
          onPress={() => Linking.openSettings()}
          style={[styles.card, { backgroundColor: theme.colors.background }]}
        >
          <Text style={[styles.noticeTitle, { color: theme.colors.black }]}>{t('위치를 켜면 남은 거리가 보여요')}</Text>
          <Text style={[styles.noticeText, { color: theme.colors.grey0 }]}>
            {t('이 화면을 보는 동안에만 위치를 쓰고, 저장하거나 서버로 보내지 않아요. 눌러서 설정을 열 수 있어요.')}
          </Text>
        </TouchableOpacity>
      )}

      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('코스 순서')}</Text>
        <Text style={[styles.hint, { color: theme.colors.grey0 }]}>{t('장소를 누르면 그곳부터 따라가요')}</Text>
        <RoadStopList stops={stops} currentIndex={index} onPressStop={(_, pressed) => jumpTo(pressed)} />
      </View>

      {stop && (
        <TouchableOpacity accessibilityRole="button" onPress={confirmStop} style={styles.quit}>
          <Text style={[styles.quitText, { color: theme.colors.grey0 }]}>{t('코스 그만 따라가기')}</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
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
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  done: {
    alignItems: 'center',
  },
  doneTitle: {
    fontSize: 23,
    fontWeight: '800',
  },
  doneText: {
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  doneButtons: {
    flexDirection: 'row',
    marginTop: 16,
    marginHorizontal: -4,
  },
  doneButton: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
    borderRadius: 12,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  hint: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 8,
  },
  quit: {
    alignSelf: 'center',
    padding: 14,
    marginTop: 6,
  },
  quitText: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});

export default RoadGuideScreen;
