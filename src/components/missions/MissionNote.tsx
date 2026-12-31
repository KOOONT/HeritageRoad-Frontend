import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { matchesTheme } from '../../constants/missions';
import { useMissions } from '../../hooks/missions/useMissions';
import { HeritageLocation } from '../../types';
import { t, translate } from '../../i18n';

type Props = {
  item: Pick<HeritageLocation, 'kdcd' | 'asno' | 'ctcd' | 'name'>;
};

/** 상세 화면: 이번 주 미션에 맞는 곳이면 진행 상황을 보여준다. 이 줄이 보이면 살펴본 것으로 센다. */
const MissionNote = ({ item }: Props) => {
  const router = useRouter();
  const { theme: colors } = useTheme();
  const { theme, province, missions, loaded, isInProvince, markViewed } = useMissions();
  const isTheme = matchesTheme(theme, item);

  useEffect(() => {
    if (loaded && isTheme) markViewed(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, isTheme, item.asno, item.ctcd]);

  const mission = missions.find(({ id }) => id === (isTheme ? 'look' : 'save'))!;
  if (!loaded || (!isTheme && (!isInProvince(item) || mission.done))) return null;

  const text = isTheme
    ? mission.done
      ? t('{title}, 완료!', { title: theme.title })
      : `${theme.title} ${mission.count}/${mission.goal}`
    : t('{name}에서 가 보고 싶은 곳 {count}/{goal} · 위쪽 ♡를 눌러 저장해요', {
        name: translate(province.name),
        count: mission.count,
        goal: mission.goal,
      });

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={t('이번 주 미션, {text}', { text })}
      activeOpacity={0.8}
      onPress={() => router.navigate('/missions')}
      style={[styles.note, { backgroundColor: colors.colors.background }]}
    >
      <Icon name={mission.done ? 'checkmark-circle' : 'flag'} size={20} color={colors.colors.primary} />
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: colors.colors.black }]}>
        <Text style={{ color: colors.colors.primary }}>{`${t('이번 주 미션')}  `}</Text>
        {text}
      </Text>
      <Icon name="chevron-forward" size={18} color={colors.colors.grey3} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    marginHorizontal: 10,
  },
});

export default MissionNote;
