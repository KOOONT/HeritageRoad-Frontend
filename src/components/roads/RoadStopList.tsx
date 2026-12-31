import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../common/NetworkImage';
import { KIND_COLORS } from '../common/HeritageRow';
import { STAMP_COLOR } from '../../constants/ui';
import { useThumbnails } from '../../hooks/nearby/useThumbnails';
import { useVisits } from '../../hooks/visits/useVisits';
import { RoadStop } from '../../types';
import { formatDistance } from '../../utils/geo';
import { legDistanceMeters, stopKey } from '../../utils/road';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

type Props = {
  stops: RoadStop[];
  onPressStop: (stop: RoadStop, index: number) => void;
  /** 코스 따라가기: 지금 가는 장소의 순서 */
  currentIndex?: number;
};

/** 코스의 장소를 순서대로. 장소 사이에 직선거리를 보여준다. */
const RoadStopList = ({ stops, onPressStop, currentIndex }: Props) => {
  const { theme } = useTheme();
  const thumbnails = useThumbnails(stops.map(stopKey));
  const { isVisited } = useVisits();

  return (
    <View>
      {stops.map((stop, index) => {
        const leg = legDistanceMeters(stops, index);
        const kindColor = KIND_COLORS[stop.kdcd] ?? theme.colors.primary;
        const visited = isVisited(stop);
        return (
          <View key={stopKey(stop)}>
            {leg !== null && (
              <View style={styles.leg}>
                <View style={[styles.legLine, { backgroundColor: theme.colors.grey4 }]} />
                <Text style={[styles.legText, { color: theme.colors.grey0 }]}>{t('직선 {distance}', { distance: formatDistance(leg) })}</Text>
              </View>
            )}
            <TouchableOpacity
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={[t('{index}번째', { index: index + 1 }), heritageName(stop), translate(stop.kind), visited && t('방문함')].filter(Boolean).join(', ')}
              accessibilityState={{ selected: index === currentIndex }}
              onPress={() => onPressStop(stop, index)}
              style={[styles.row, index === currentIndex && { backgroundColor: theme.colors.grey5 }]}
            >
              <View style={[styles.number, { backgroundColor: theme.colors.primary }]}>
                <Text allowFontScaling={false} style={styles.numberText}>{index + 1}</Text>
              </View>
              <NetworkImage uri={thumbnails[stopKey(stop)]} style={styles.image} proxyWidth={240} />
              <View style={styles.body}>
                <Text numberOfLines={2} style={[styles.name, { color: theme.colors.black }]}>
                  {heritageName(stop)}
                </Text>
                <Text numberOfLines={1} style={[styles.meta, { color: theme.colors.grey0 }]}>
                  <Text style={{ color: kindColor, fontWeight: 'bold' }}>{translate(stop.kind)}</Text>
                  {`  ${formatRegion(stop.city, stop.district)}`}
                </Text>
              </View>
              {visited && (
                <View style={styles.visited}>
                  <Text style={styles.visitedText}>{t('방문')}</Text>
                </View>
              )}
              <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginHorizontal: -8,
    borderRadius: 10,
  },
  number: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 8,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    marginLeft: 12,
    marginRight: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  meta: {
    fontSize: 13,
    marginTop: 3,
  },
  visited: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: STAMP_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    transform: [{ rotate: '-10deg' }],
  },
  visitedText: {
    color: STAMP_COLOR,
    fontSize: 11,
    fontWeight: '900',
  },
  leg: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 22,
  },
  legLine: {
    width: 2,
    alignSelf: 'stretch',
    marginLeft: 12,
    marginRight: 22,
  },
  legText: {
    fontSize: 12,
  },
});

export default RoadStopList;
