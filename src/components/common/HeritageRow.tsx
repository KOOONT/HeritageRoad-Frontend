import React, { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatRegion } from '../../utils/region';
import { useTheme } from '@rneui/themed';
import { Router } from 'expo-router';

import NetworkImage from './NetworkImage';
import { STAMP_COLOR } from '../../constants/ui';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

export type HeritageRowItem = {
  kdcd: string;
  asno: string;
  ctcd: string;
  name: string;
  kind: string;
  city: string;
  district: string;
};

export const KIND_COLORS: Record<string, string> = {
  '11': '#C8102E', // 국보
  '12': '#0B609D', // 보물
  '13': '#2E7D32', // 사적
  '15': '#00838F', // 명승
  '16': '#A1660A', // 천연기념물
};

/** 상세 화면으로 이동. 이름에 특수문자가 있어도 깨지지 않도록 params로 넘긴다. */
export const openHeritageDetail = (router: Router, item: HeritageRowItem) => {
  router.push({
    pathname: '/details/[id]',
    params: {
      id: item.asno,
      name: item.name,
      kdcd: item.kdcd,
      ctcd: item.ctcd,
      cityName: item.city,
      guName: item.district,
    },
  });
};

type Props = {
  item: HeritageRowItem;
  imageUrl?: string | null;
  /** 예: "1.2km" */
  distance?: string;
  /** 방문 도장을 찍은 곳 */
  visited?: boolean;
  right?: ReactNode;
  /** 화면을 읽어 주는 기능에만 덧붙이는 말. right의 그림이 뜻하는 내용 */
  note?: string;
  onPress: () => void;
};

const HeritageRow = ({ item, imageUrl, distance, visited, right, note, onPress }: Props) => {
  const { theme } = useTheme();
  const kindColor = KIND_COLORS[item.kdcd] ?? theme.colors.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[heritageName(item), translate(item.kind), distance, visited && t('방문함'), note]
        .filter(Boolean)
        .join(', ')}
      style={[styles.row, { backgroundColor: theme.colors.background }]}
    >
      <NetworkImage uri={imageUrl} style={styles.image} proxyWidth={360} />
      <View style={styles.body}>
        <Text numberOfLines={2} style={[styles.name, { color: theme.colors.black }]}>
          {heritageName(item)}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.kindBadge, { borderColor: kindColor }]}>
            <Text style={[styles.kindText, { color: kindColor }]}>{translate(item.kind)}</Text>
          </View>
          <Text numberOfLines={1} style={[styles.region, { color: theme.colors.grey0 }]}>
            {formatRegion(item.city, item.district)}
          </Text>
        </View>
        {(distance || visited) && (
          <Text style={[styles.distance, { color: theme.colors.primary }]}>
            {distance}
            {visited && <Text style={{ color: STAMP_COLOR }}>{distance ? t('  ✓ 방문') : t('✓ 방문')}</Text>}
          </Text>
        )}
      </View>
      {right}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 1,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 8,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  kindBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginRight: 6,
  },
  kindText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  region: {
    flex: 1,
    fontSize: 12,
  },
  distance: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 4,
  },
});

export default HeritageRow;
