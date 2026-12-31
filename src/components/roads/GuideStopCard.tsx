import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS, openHeritageDetail } from '../common/HeritageRow';
import NetworkImage from '../common/NetworkImage';
import { STAMP_COLOR } from '../../constants/ui';
import { WatchedPosition, WatchStatus } from '../../hooks/guide/useWatchLocation';
import { useThumbnails } from '../../hooks/nearby/useThumbnails';
import { useStamp } from '../../hooks/visits/useStamp';
import { useVisits } from '../../hooks/visits/useVisits';
import { RoadStop } from '../../types';
import { openDirections } from '../../utils/directions';
import { distanceMeters, formatDistance } from '../../utils/geo';
import { stopKey } from '../../utils/road';
import { isWithin, visitRadiusMeters } from '../../utils/visit';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

type Props = {
  stop: RoadStop;
  index: number;
  count: number;
  status: WatchStatus;
  position: WatchedPosition | null;
  onPrev: () => void;
  onNext: () => void;
};

/** 오차가 이보다 크면 '정확한 위치'가 꺼진 것으로 보고 알려준다. */
const ROUGH_ACCURACY_M = 1000;

/**
 * '도착했어요'로 보는 거리. 도장은 사적이면 500m 안에서 찍히지만, 그 거리로 하면
 * 가까이 붙어 있는 다음 장소가 움직이기도 전에 도착한 것으로 나온다.
 */
const ARRIVED_M = 100;

/** 코스 따라가기에서 지금 가는 장소. 걸으면서 보므로 거리와 버튼을 크게 둔다. */
const GuideStopCard = ({ stop, index, count, status, position, onPrev, onNext }: Props) => {
  const { theme } = useTheme();
  const router = useRouter();
  const thumbnails = useThumbnails([stopKey(stop)]);
  const { isVisited } = useVisits();

  const target = { latitude: stop.lat, longitude: stop.lng };
  const imageUrl = thumbnails[stopKey(stop)];
  const { checking, stamp } = useStamp(
    {
      kdcd: stop.kdcd,
      asno: stop.asno,
      ctcd: stop.ctcd,
      name: stop.name,
      kind: stop.kind,
      city: stop.city,
      district: stop.district,
      imageUrl: imageUrl ?? undefined,
    },
    target,
  );

  const visited = isVisited(stop);
  const isLast = index === count - 1;
  const rough = position !== null && (position.accuracy ?? 0) > ROUGH_ACCURACY_M;
  const distance = position && !rough ? distanceMeters(position, target) : null;
  const canStamp = distance !== null && isWithin(distance, position?.accuracy, visitRadiusMeters(stop.kdcd));
  const arrived = distance !== null && isWithin(distance, position?.accuracy, ARRIVED_M);

  let headline: string;
  let caption: string;
  if (visited) {
    headline = t('도장을 찍었어요');
    caption = isLast ? t('마지막 장소까지 왔어요') : t('다음 장소로 가 볼까요?');
  } else if (arrived) {
    headline = t('도착했어요');
    caption = t('방문 도장을 찍어 보세요');
  } else if (distance !== null) {
    headline = formatDistance(distance);
    caption = canStamp ? t('여기서도 도장을 찍을 수 있어요') : t('여기서 직선거리예요. 실제 길은 조금 더 멀어요');
  } else if (rough) {
    headline = t('거리를 알 수 없어요');
    caption = t("휴대폰 설정에서 이 앱의 '정확한 위치'를 켜 주세요");
  } else if (status === 'locating') {
    headline = t('위치 찾는 중…');
    caption = t('하늘이 보이는 곳에서 더 빨라요');
  } else {
    headline = t('거리를 알 수 없어요');
    caption = t('길찾기는 그대로 쓸 수 있어요');
  }

  // 가는 중에는 길찾기를, 도착하면 도장을, 도장을 찍으면 다음 장소를 강조한다.
  const onTheWay = !visited && !arrived;
  const mainColor = visited ? theme.colors.primary : STAMP_COLOR;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={t('{count}곳 중 {index}번째, {name}, 자세히 보기', {
          count,
          index: index + 1,
          name: heritageName(stop),
        })}
        activeOpacity={0.8}
        onPress={() => openHeritageDetail(router, stop)}
        style={styles.header}
      >
        <NetworkImage uri={imageUrl} style={styles.image} proxyWidth={240} />
        <View style={styles.body}>
          <Text style={[styles.step, { color: theme.colors.primary }]}>
            {t('{count}곳 중 {index}번째', { count, index: index + 1 })}
          </Text>
          <Text
            numberOfLines={2}
            style={[styles.name, { color: theme.colors.black }]}
            lineBreakStrategyIOS="hangul-word"
          >
            {heritageName(stop)}
          </Text>
          <Text numberOfLines={1} style={[styles.meta, { color: theme.colors.grey0 }]}>
            <Text style={{ color: KIND_COLORS[stop.kdcd] ?? theme.colors.primary, fontWeight: 'bold' }}>
              {translate(stop.kind)}
            </Text>
            {`  ${formatRegion(stop.city, stop.district)}`}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
      </TouchableOpacity>

      <View style={styles.distance}>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[styles.headline, { color: arrived || visited ? STAMP_COLOR : theme.colors.black }]}
        >
          {headline}
        </Text>
        <Text style={[styles.caption, { color: theme.colors.grey0 }]} lineBreakStrategyIOS="hangul-word">
          {caption}
        </Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('카카오맵 길찾기')}
          activeOpacity={0.8}
          onPress={() => openDirections(stop.name, stop.lat, stop.lng)}
          style={[styles.button, { backgroundColor: onTheWay ? theme.colors.primary : theme.colors.grey5 }]}
        >
          <Icon name="navigate-outline" size={18} color={onTheWay ? '#FFFFFF' : theme.colors.primary} />
          <Text style={[styles.buttonText, { color: onTheWay ? '#FFFFFF' : theme.colors.black }]}>{t('길찾기')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ busy: checking }}
          activeOpacity={0.8}
          disabled={checking}
          onPress={visited ? onNext : stamp}
          style={[styles.button, { backgroundColor: onTheWay ? theme.colors.grey5 : mainColor }]}
        >
          {checking ? (
            <ActivityIndicator color={onTheWay ? mainColor : '#FFFFFF'} />
          ) : (
            <Text style={[styles.buttonText, styles.mainText, { color: onTheWay ? mainColor : '#FFFFFF' }]}>
              {visited ? (isLast ? t('코스 마치기') : t('다음 장소로')) : t('도장 찍기')}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.links}>
        {index > 0 ? (
          <TouchableOpacity accessibilityRole="button" hitSlop={8} disabled={checking} onPress={onPrev}>
            <Text style={[styles.link, { color: theme.colors.grey0 }]}>{t('이전 장소')}</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
        {!visited && (
          <TouchableOpacity accessibilityRole="button" hitSlop={8} disabled={checking} onPress={onNext}>
            <Text style={[styles.link, { color: theme.colors.grey0 }]}>
              {isLast ? t('도장 없이 마치기') : t('도장 없이 다음으로')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: 10,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    marginHorizontal: 12,
  },
  step: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '800',
    marginTop: 2,
  },
  meta: {
    fontSize: 13,
    marginTop: 3,
  },
  distance: {
    alignItems: 'center',
    marginTop: 18,
  },
  headline: {
    fontSize: 38,
    // 숫자와 한글의 높이가 달라서, 글자가 바뀔 때 버튼이 움직이지 않게 고정한다.
    height: 50,
    lineHeight: 50,
    fontWeight: '800',
  },
  caption: {
    fontSize: 13,
    marginTop: 2,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    marginTop: 18,
    marginHorizontal: -4,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  mainText: {
    marginLeft: 0,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  link: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});

export default GuideStopCard;
