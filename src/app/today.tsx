import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import Chip from '../components/common/Chip';
import HeritageRow, { KIND_COLORS, openHeritageDetail } from '../components/common/HeritageRow';
import NetworkImage from '../components/common/NetworkImage';
import PlaceStories from '../components/stories/PlaceStories';
import { heritageKey, useThumbnails } from '../hooks/nearby/useThumbnails';
import { DAILY_HOURS, useDailySettings } from '../hooks/today/useDailySettings';
import { useToday } from '../hooks/today/useToday';
import { useVisits } from '../hooks/visits/useVisits';
import {
  getNotificationPermission,
  PermissionResult,
  requestNotificationPermission,
  SCHEDULE_DAYS,
} from '../utils/dailyNotification';
import { formatDay, treasureOfDay } from '../utils/todayHeritage';
import { t } from '../i18n';
import { heritageName } from '../i18n/heritage';
import { formatRegion } from '../utils/region';

const PAST_DAYS = [1, 2, 3, 4, 5, 6, 7];

/** 오늘의 국보: 하루에 하나씩 보여 주는 국보와 알림 설정 */
const Today = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { day, order, isPending, isError, refetch } = useToday();
  const { enabled, hour, loaded, change } = useDailySettings();
  const { isVisited } = useVisits();
  const [permission, setPermission] = useState<PermissionResult | null>(null);

  const today = treasureOfDay(order, day);
  const past = PAST_DAYS.flatMap((ago) => {
    const item = treasureOfDay(order, day - ago);
    return item ? [{ day: day - ago, item }] : [];
  });
  const thumbnails = useThumbnails([...(today ? [today] : []), ...past.map(({ item }) => item)].map(heritageKey));

  // 휴대폰 설정에서 권한을 바꾸고 돌아올 수 있어서 다시 볼 때마다 확인한다.
  useEffect(() => {
    const check = () => {
      getNotificationPermission()
        .then(setPermission)
        .catch(() => {});
    };
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, []);

  const toggle = useCallback(
    async (next: boolean) => {
      if (!next) {
        change({ enabled: false, hour });
        return;
      }
      const result = await requestNotificationPermission().catch((): PermissionResult => 'denied');
      setPermission(result);
      if (result === 'granted') change({ enabled: true, hour });
    },
    [change, hour],
  );

  if (isPending) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  if (isError || !today) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Text style={[styles.message, { color: theme.colors.black }]}>{t('오늘의 국보를 불러오지 못했어요.')}</Text>
        <Button onPress={() => refetch()}>{t('다시 시도')}</Button>
      </View>
    );
  }

  const region = formatRegion(today.city, today.district);
  const notifying = enabled && permission === 'granted';
  const blocked = permission === 'denied';

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={t('오늘의 국보 {name}, {region}', { name: heritageName(today), region })}
        activeOpacity={0.85}
        onPress={() => openHeritageDetail(router, today)}
        style={[styles.card, { backgroundColor: theme.colors.background }]}
      >
        <NetworkImage
          uri={thumbnails[heritageKey(today)]}
          proxyWidth={900}
          style={[styles.photo, { backgroundColor: theme.colors.grey4 }]}
        />
        <View style={styles.cardBody}>
          <Text style={[styles.date, { color: KIND_COLORS['11'] }]}>{formatDay(day)}</Text>
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.name, { color: theme.colors.black }]}>
            {heritageName(today)}
          </Text>
          <View style={styles.regionRow}>
            <Icon name="location-sharp" size={15} color={theme.colors.primary} />
            <Text style={[styles.region, { color: theme.colors.black }]}>{region}</Text>
          </View>
          <View style={[styles.readButton, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.readText}>{t('자세히 보기')}</Text>
          </View>
        </View>
      </TouchableOpacity>

      <PlaceStories placeId={heritageKey(today)} style={styles.stories} />

      <View style={[styles.card, styles.padded, { backgroundColor: theme.colors.background }]}>
        <View style={styles.switchRow}>
          <View style={styles.switchBody}>
            <Text style={[styles.switchTitle, { color: theme.colors.black }]}>{t('매일 알림 받기')}</Text>
            <Text style={[styles.switchText, { color: theme.colors.grey0 }]}>
              {t('하루에 한 번, 새로운 국보를 알려 드려요')}
            </Text>
          </View>
          <Switch
            accessibilityLabel={t('매일 알림 받기')}
            value={notifying}
            disabled={!loaded || permission === null}
            onValueChange={toggle}
            trackColor={{ true: theme.colors.primary }}
            style={styles.switch}
          />
        </View>

        {blocked && (
          <View style={[styles.notice, { backgroundColor: theme.colors.grey5 }]}>
            <Text style={[styles.noticeText, { color: theme.colors.black }]}>
              {t('휴대폰 설정에서 Heritage Road 알림이 꺼져 있어요. 알림을 허용하면 매일 받을 수 있어요.')}
            </Text>
            <TouchableOpacity accessibilityRole="button" hitSlop={8} onPress={() => Linking.openSettings()}>
              <Text style={[styles.settingsLink, { color: theme.colors.primary }]}>{t('설정 열기')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {notifying && (
          <>
            <View style={styles.hours}>
              {DAILY_HOURS.map(({ value, label }) => (
                <Chip
                  key={value}
                  label={label}
                  selected={value === hour}
                  onPress={() => change({ enabled: true, hour: value })}
                />
              ))}
            </View>
            <Text lineBreakStrategyIOS="hangul-word" style={[styles.hint, { color: theme.colors.grey0 }]}>
              {t('앱을 {days}일 동안 열지 않으면 알림이 멈추고, 다시 열면 이어져요.', { days: SCHEDULE_DAYS })}
            </Text>
          </>
        )}
      </View>

      <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('지난 국보')}</Text>
      {past.map(({ day: pastDay, item }) => (
        <View key={pastDay}>
          <Text style={[styles.pastDate, { color: theme.colors.grey0, backgroundColor: theme.colors.background }]}>
            {formatDay(pastDay)}
          </Text>
          <HeritageRow
            item={item}
            imageUrl={thumbnails[heritageKey(item)]}
            visited={isVisited(item)}
            onPress={() => openHeritageDetail(router, item)}
          />
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 15,
    marginBottom: 16,
  },
  content: {
    paddingTop: 16,
    paddingBottom: 40,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    overflow: 'hidden',
  },
  stories: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  padded: {
    padding: 16,
  },
  photo: {
    width: '100%',
    height: 260,
  },
  cardBody: {
    padding: 18,
  },
  date: {
    fontSize: 13,
    fontWeight: '700',
  },
  name: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 4,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  region: {
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 4,
  },
  readButton: {
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 13,
    marginTop: 16,
  },
  readText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchBody: {
    flex: 1,
    marginRight: 12,
  },
  // iOS 26부터 스위치가 RN이 잡아 둔 자리(51pt)보다 넓게 그려진다.
  switch: {
    marginRight: 12,
  },
  switchTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  switchText: {
    fontSize: 13,
    marginTop: 2,
  },
  notice: {
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
  },
  settingsLink: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  hours: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 10,
  },
  pastDate: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
});

export default Today;
