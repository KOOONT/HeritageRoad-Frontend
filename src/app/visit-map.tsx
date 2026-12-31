import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import Chip from '../components/common/Chip';
import HeritageRow, { openHeritageDetail } from '../components/common/HeritageRow';
import Avatar from '../components/profile/Avatar';
import ProvinceMap from '../components/visitMap/ProvinceMap';
import { provinceOfCode, PROVINCES } from '../constants/regions';
import { honorOf } from '../constants/profile';
import { STAMP_COLOR } from '../constants/ui';
import { useHeritageLocations } from '../hooks/nearby/useHeritageLocations';
import { heritageKey } from '../hooks/nearby/useThumbnails';
import { useProfile } from '../hooks/profile/useProfile';
import { useVisits } from '../hooks/visits/useVisits';
import { isVisitPlace } from '../utils/visit';
import { t, tParts, translate } from '../i18n';

/** 도장 수에 따른 색. 많을수록 진하다. */
const LEVELS = [
  { min: 10, label: t('10곳 이상'), light: '#8E0B20', dark: '#FF5A6E' },
  { min: 3, label: t('3~9곳'), light: '#D9415A', dark: '#C8324A' },
  { min: 1, label: t('1~2곳'), light: '#F2A3AE', dark: '#7F2633' },
  { min: 0, label: t('아직'), light: '#DDE1E6', dark: '#34383D' },
];

/** 바뀐 상태가 화면에 그려지기를 기다리는 시간 */
const REDRAW_MS = 80;

/** 방문 지도: 도장을 찍은 시도가 색으로 채워진다. 도장 기록은 휴대폰 안에만 있고, 공유할 때만 이미지로 나간다. */
const VisitMap = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { items, loaded } = useVisits();
  const { profile } = useProfile();
  // 프로필을 꾸민 사람의 지도에만 그림과 칭호를 넣는다.
  const hasProfile = Boolean(profile.nickname || profile.photo || profile.picture);
  const { data: locations } = useHeritageLocations();
  const cardRef = useRef<View>(null);
  const scrollRef = useRef<ScrollView>(null);
  const recordsY = useRef(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  const counts = useMemo(() => {
    const result = new Map<string, number>();
    items.forEach((visit) => {
      const code = provinceOfCode(visit.ctcd)?.code;
      if (code) result.set(code, (result.get(code) ?? 0) + 1);
    });
    return result;
  }, [items]);

  // 전체 수는 도장첩처럼 도장을 찍을 수 있는 곳만 센다.
  const totals = useMemo(() => {
    const result = new Map<string, number>();
    locations?.items.filter(isVisitPlace).forEach((item) => {
      const code = provinceOfCode(item.ctcd)?.code;
      if (code) result.set(code, (result.get(code) ?? 0) + 1);
    });
    return result;
  }, [locations]);

  const provinces = useMemo(
    () => [...PROVINCES].sort((a, b) => (counts.get(b.code) ?? 0) - (counts.get(a.code) ?? 0)),
    [counts],
  );

  const colorOfLevel = (level: (typeof LEVELS)[number]) => (theme.mode === 'dark' ? level.dark : level.light);
  const colorOf = (code: string) => colorOfLevel(LEVELS.find((level) => (counts.get(code) ?? 0) >= level.min)!);

  /** 지도에서 고르면 화면 아래에 있는 그 시도의 기록으로 내려간다. */
  const selectOnMap = (code: string) => {
    setSelected(code);
    // 기록이 그려져서 화면이 길어진 다음에 내려간다.
    setTimeout(() => scrollRef.current?.scrollTo({ y: recordsY.current, animated: true }), REDRAW_MS);
  };

  const share = async () => {
    // 공유하는 동안에는 고른 시도의 테두리를 지워서 이미지에 들어가지 않게 한다.
    setSharing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, REDRAW_MS));
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, fileName: 'heritage-road-map' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: t('방문 지도 공유') });
    } catch {
      Alert.alert(t('공유하지 못했어요'), t('잠시 뒤에 다시 시도해 주세요.'));
    } finally {
      setSharing(false);
    }
  };

  if (!loaded) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Stack.Screen options={{ title: t('방문 지도') }} />
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  const province = PROVINCES.find((item) => item.code === selected);
  const visits = province ? items.filter((visit) => provinceOfCode(visit.ctcd)?.code === province.code) : [];
  const total = province ? totals.get(province.code) : undefined;

  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: t('방문 지도') }} />

      <View ref={cardRef} collapsable={false} style={[styles.card, { backgroundColor: theme.colors.background }]}>
        {hasProfile && (
          <View style={styles.profile}>
            <Avatar profile={profile} size={64} />
            <Text style={styles.honor}>{honorOf(items.length).title}</Text>
          </View>
        )}
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.title, { color: theme.colors.black }]}>
          {profile.nickname
            ? t('{name}의 국가유산 지도', { name: profile.nickname })
            : t('나의 국가유산 지도')}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.summary, { color: theme.colors.grey0 }]}>
          {items.length > 0 ? (
            tParts('{total}개 시도 중 <b>{provinces}곳</b>, 국가유산 <b>{count}곳</b>을 다녀왔어요', {
              total: PROVINCES.length,
              provinces: counts.size,
              count: items.length,
            }).map(({ text, bold }, index) => (
              <Text key={index} style={bold && styles.strong}>
                {text}
              </Text>
            ))
          ) : (
            t('도장을 찍으면 그 시도가 색으로 채워져요')
          )}
        </Text>
        <View style={styles.map}>
          <ProvinceMap colorOf={colorOf} selected={sharing ? null : selected} onPress={selectOnMap} />
        </View>
        <View style={styles.legend}>
          {[...LEVELS].reverse().map((level) => (
            <View key={level.min} style={styles.legendItem}>
              <View style={[styles.swatch, { backgroundColor: colorOfLevel(level) }]} />
              <Text style={[styles.legendText, { color: theme.colors.grey0 }]}>{level.label}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.brand, { color: theme.colors.grey0 }]}>Heritage Road</Text>
      </View>

      {items.length > 0 ? (
        <Button
          icon={{ name: 'share-outline', type: 'ionicon', color: '#FFFFFF', size: 18 }}
          disabled={sharing}
          disabledStyle={{ backgroundColor: theme.colors.primary, opacity: 0.6 }}
          disabledTitleStyle={styles.buttonDisabled}
          onPress={share}
          containerStyle={styles.button}
          buttonStyle={styles.buttonBody}
          titleStyle={styles.buttonText}
        >
          {t('이미지로 공유하기')}
        </Button>
      ) : (
        <Button
          onPress={() => router.navigate('/nearby')}
          containerStyle={styles.button}
          buttonStyle={styles.buttonBody}
          titleStyle={styles.buttonText}
        >
          {t('내 주변 국가유산 보기')}
        </Button>
      )}

      <Text
        accessibilityRole="header"
        onLayout={(event) => {
          recordsY.current = event.nativeEvent.layout.y - 20;
        }}
        style={[styles.sectionTitle, { color: theme.colors.black }]}
      >
        {t('시도별 기록')}
      </Text>
      <View style={styles.chips}>
        {provinces.map((item) => (
          <Chip
            key={item.code}
            label={`${translate(item.name)} ${counts.get(item.code) ?? 0}`}
            selected={item.code === selected}
            onPress={() => setSelected((current) => (current === item.code ? null : item.code))}
          />
        ))}
      </View>

      {province && (
        <View style={styles.province}>
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.provinceText, { color: theme.colors.black }]}>
            {visits.length > 0
              ? total
                ? t('{name}에서 {total}곳 중 {count}곳을 다녀왔어요', {
                    name: translate(province.name),
                    total: total.toLocaleString(),
                    count: visits.length,
                  })
                : t('{name}에서 {count}곳을 다녀왔어요', { name: translate(province.name), count: visits.length })
              : total
                ? t('{name}에서는 아직 찍은 도장이 없어요. 가 볼 만한 곳이 {count}곳 있어요.', {
                    name: translate(province.name),
                    count: total.toLocaleString(),
                  })
                : t('{name}에서는 아직 찍은 도장이 없어요', { name: translate(province.name) })}
          </Text>
          {visits.map((visit) => (
            <HeritageRow
              key={heritageKey(visit)}
              item={visit}
              imageUrl={visit.imageUrl}
              visited
              onPress={() => openHeritageDetail(router, visit)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingTop: 8,
    paddingBottom: 40,
  },
  card: {
    margin: 12,
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  profile: {
    alignItems: 'center',
    marginBottom: 4,
  },
  honor: {
    fontSize: 13,
    fontWeight: 'bold',
    color: STAMP_COLOR,
    marginTop: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  summary: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 6,
  },
  strong: {
    color: STAMP_COLOR,
    fontWeight: 'bold',
  },
  map: {
    alignItems: 'center',
    marginTop: 12,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 7,
    marginTop: 4,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
  },
  brand: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },
  button: {
    marginHorizontal: 12,
    borderRadius: 10,
  },
  buttonBody: {
    paddingVertical: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 10,
    marginHorizontal: 16,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 16,
  },
  province: {
    marginTop: 10,
  },
  provinceText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    marginHorizontal: 16,
    marginBottom: 10,
  },
});

export default VisitMap;
