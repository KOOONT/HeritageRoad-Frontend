import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { Visit } from '../../types';
import { formatRegion } from '../../utils/region';
import { formatVisitDate, hasDiary } from '../../utils/visit';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import NetworkImage from '../common/NetworkImage';
import DiaryPhoto from './DiaryPhoto';

type Props = {
  visit: Visit;
  onPress: () => void;
};

/** 방문 일기 한 편. 아직 쓰지 않은 곳은 작게 보여주고 쓰도록 권한다. */
const DiaryCard = ({ visit, onPress }: Props) => {
  const { theme } = useTheme();
  const meta = `${formatVisitDate(visit.visitedAt)} · ${formatRegion(visit.city, visit.district)}`;

  if (!hasDiary(visit)) {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.85}
        onPress={onPress}
        style={[styles.card, styles.row, { backgroundColor: theme.colors.background }]}
      >
        <NetworkImage uri={visit.imageUrl} style={styles.thumbnail} proxyWidth={240} />
        <View style={styles.rowBody}>
          <Text numberOfLines={2} style={[styles.rowName, { color: theme.colors.black }]}>
            {heritageName(visit)}
          </Text>
          <Text style={[styles.meta, { color: theme.colors.grey0 }]}>{meta}</Text>
          <Text style={[styles.write, { color: theme.colors.primary }]}>{t('일기 쓰기')}</Text>
        </View>
        <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityHint={t('일기 고치기')}
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.colors.background }]}
    >
      {visit.photo && <DiaryPhoto name={visit.photo} style={styles.photo} />}
      <View style={styles.body}>
        {visit.note && (
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.note, { color: theme.colors.black }]}>
            {visit.note}
          </Text>
        )}
        <Text style={[styles.name, { color: theme.colors.black }]}>{heritageName(visit)}</Text>
        <Text style={[styles.meta, { color: theme.colors.grey0 }]}>{meta}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 10,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  rowBody: {
    flex: 1,
    marginHorizontal: 12,
  },
  rowName: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  write: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 4,
  },
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  body: {
    padding: 16,
  },
  note: {
    fontSize: 17,
    lineHeight: 25,
    fontWeight: '600',
    marginBottom: 10,
  },
  name: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  meta: {
    fontSize: 13,
    marginTop: 2,
  },
});

export default DiaryCard;
