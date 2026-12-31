import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { HeritageRowItem } from '../components/common/HeritageRow';
import { HeritageLocation } from '../types';
import { dateOfDay, dayNumberOf, treasureOfDay } from './todayHeritage';
import { t } from '../i18n';
import { heritageName } from '../i18n/heritage';
import { formatRegion } from './region';

/** 미리 예약해 두는 날 수. 앱을 열 때마다 다시 채운다. (iOS는 한 앱에 64개까지만 예약할 수 있다) */
export const SCHEDULE_DAYS = 30;

const ID_PREFIX = 'today-heritage-';
const CHANNEL_ID = 'today-heritage';

export type PermissionResult = 'granted' | 'denied' | 'undetermined';

const toResult = (permission: Notifications.NotificationPermissionsStatus): PermissionResult => {
  if (permission.granted || permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return 'granted';
  }
  return permission.canAskAgain ? 'undetermined' : 'denied';
};

export const getNotificationPermission = async () => toResult(await Notifications.getPermissionsAsync());

/** 알림 권한을 묻는다. 이미 거절했으면 묻는 창이 뜨지 않고 'denied'가 나온다. */
export const requestNotificationPermission = async (): Promise<PermissionResult> => {
  await ensureChannel();
  const permission = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return toResult(permission);
};

// Android 13부터는 채널이 있어야 권한을 물을 수 있다.
const ensureChannel = async () => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: t('오늘의 국보'),
    importance: Notifications.AndroidImportance.DEFAULT,
  });
};

const cancelAll = async () => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((request) => request.identifier.startsWith(ID_PREFIX))
      .map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)),
  );
};

const scheduleAll = async (order: HeritageLocation[], hour: number) => {
  await ensureChannel();
  await cancelAll();
  const now = new Date();
  const today = dayNumberOf(now);

  for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
    const day = today + offset;
    const date = dateOfDay(day, hour);
    const item = treasureOfDay(order, day);
    if (!item || date <= now) continue;

    const { kdcd, asno, ctcd, name, kind, city, district } = item;
    const heritage: HeritageRowItem = { kdcd, asno, ctcd, name, kind, city, district };
    const region = formatRegion(city, district);
    await Notifications.scheduleNotificationAsync({
      identifier: `${ID_PREFIX}${day}`,
      content: {
        title: t('오늘의 국보 · {name}', { name: heritageName(item) }),
        body: region
          ? t('{region}에 있는 국보예요. 눌러서 이야기를 읽어 보세요.', { region })
          : t('눌러서 이야기를 읽어 보세요.'),
        data: { heritage },
        sound: true,
      },
      trigger: { date, channelId: CHANNEL_ID },
    });
  }
};

// 앱 시작과 설정 변경이 겹쳐도 예약이 섞이지 않게 한 번에 하나씩 처리한다.
let queue: Promise<void> = Promise.resolve();
const enqueue = (task: () => Promise<void>) => {
  queue = queue.then(task, task);
  return queue;
};

/** 앞으로 30일 치 알림을 새로 예약한다. 서버를 거치지 않고 휴대폰 안에서만 예약한다. */
export const scheduleDailyNotifications = (order: HeritageLocation[], hour: number) =>
  enqueue(() => scheduleAll(order, hour));

export const cancelDailyNotifications = () => enqueue(cancelAll);

/** 오늘의 국보 알림을 누른 것이면 그 국보를 돌려준다. */
export const heritageOfResponse = (response: Notifications.NotificationResponse): HeritageRowItem | null => {
  const { identifier, content } = response.notification.request;
  if (!identifier.startsWith(ID_PREFIX)) return null;
  const heritage = content.data?.heritage as HeritageRowItem | undefined;
  return heritage?.asno && heritage.kdcd && heritage.ctcd ? heritage : null;
};
