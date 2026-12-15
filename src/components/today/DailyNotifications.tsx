import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useRootNavigationState, useRouter } from 'expo-router';

import { openHeritageDetail } from '../common/HeritageRow';
import { useDailySettings } from '../../hooks/today/useDailySettings';
import { useToday } from '../../hooks/today/useToday';
import {
  cancelDailyNotifications,
  heritageOfResponse,
  scheduleDailyNotifications,
} from '../../utils/dailyNotification';

// 앱을 보고 있을 때도 알림을 띄운다.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let handledResponse: string | null = null;

/**
 * 화면에는 아무것도 그리지 않는다.
 * 1) 앱을 열거나 설정·날짜·목록이 바뀔 때마다 앞으로의 알림을 다시 예약하고
 * 2) 알림을 누르면 그 국보의 상세 화면을 연다.
 */
const DailyNotifications = () => {
  const router = useRouter();
  const navigationReady = Boolean(useRootNavigationState()?.key);
  const { enabled, hour, loaded } = useDailySettings();
  const { day, order } = useToday();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!loaded) return;
    if (!enabled) {
      cancelDailyNotifications().catch(() => {});
    } else if (order.length > 0) {
      // 목록을 못 받았으면 전에 예약해 둔 알림을 그대로 둔다.
      scheduleDailyNotifications(order, hour).catch(() => {});
    }
  }, [loaded, enabled, hour, day, order]);

  useEffect(() => {
    if (!navigationReady || !response) return;
    const { request, date } = response.notification;
    const responseId = `${request.identifier}:${date}`;
    if (handledResponse === responseId) return;
    handledResponse = responseId;

    const heritage = heritageOfResponse(response);
    if (heritage) openHeritageDetail(router, heritage);
  }, [navigationReady, response, router]);

  return null;
};

export default DailyNotifications;
