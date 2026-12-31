import React, { useRef } from 'react';
import { ActivityIndicator, Alert, Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { STAMP_COLOR } from '../../constants/ui';
import { useStamp } from '../../hooks/visits/useStamp';
import { useVisits } from '../../hooks/visits/useVisits';
import { Visit } from '../../types';
import { formatDistance, LatLng } from '../../utils/geo';
import { heritageKey } from '../../hooks/nearby/useThumbnails';
import { formatVisitDate, hasDiary, visitRadiusMeters } from '../../utils/visit';
import DiaryPhoto from '../diary/DiaryPhoto';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

type Props = {
  item: Omit<Visit, 'visitedAt'>;
  location: LatLng;
};

/** 상세 화면의 방문 도장. 가까이 있을 때만 찍을 수 있다. */
const VisitCard = ({ item, location }: Props) => {
  const { theme } = useTheme();
  const router = useRouter();
  const { loaded, getVisit, removeVisit } = useVisits();
  const { checking, stamp } = useStamp(item, location);
  const scale = useRef(new Animated.Value(1)).current;
  const visit = getVisit(item);

  const onStamp = async () => {
    if (!(await stamp())) return;
    // 도장을 꾹 찍는 느낌
    scale.setValue(1.8);
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  };

  const confirmRemove = () => {
    const question = t("'{name}' 방문 도장을 지울까요?", { name: heritageName(item) });
    const text = visit && hasDiary(visit) ? `${question}\n${t('이곳에 쓴 일기와 사진도 함께 지워져요.')}` : question;
    Alert.alert(t('도장 지우기'), text, [
      { text: t('취소'), style: 'cancel' },
      { text: t('지우기'), style: 'destructive', onPress: () => removeVisit(item) },
    ]);
  };

  if (!loaded) return null;

  if (visit) {
    return (
      <View style={[styles.group, { backgroundColor: theme.colors.background }]}>
        <View style={styles.row}>
          <Animated.View style={[styles.stamp, { transform: [{ scale }, { rotate: '-10deg' }] }]}>
            <Text style={styles.stampText}>{t('방문')}</Text>
          </Animated.View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('{date} 방문, 도장첩 보기', { date: formatVisitDate(visit.visitedAt) })}
            activeOpacity={0.7}
            style={styles.body}
            onPress={() => router.push('/stamps')}
          >
            <Text style={[styles.title, { color: theme.colors.black }]}>{t('다녀온 곳이에요')}</Text>
            <Text style={[styles.text, { color: theme.colors.grey0 }]}>
              {t('{date} · 도장첩 보기', { date: formatVisitDate(visit.visitedAt) })}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('방문 도장 지우기')}
            hitSlop={10}
            onPress={confirmRemove}
          >
            <Icon name="trash-outline" size={19} color={theme.colors.grey3} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.7}
          onPress={() => router.push({ pathname: '/diary/[id]', params: { id: heritageKey(item) } })}
          style={[styles.row, styles.diary, { borderColor: theme.colors.grey3 }]}
        >
          {visit.photo ? (
            <DiaryPhoto name={visit.photo} style={styles.diaryPhoto} />
          ) : (
            <View style={styles.diaryIcon}>
              <Icon name="create-outline" size={22} color={theme.colors.primary} />
            </View>
          )}
          <Text
            numberOfLines={2}
            lineBreakStrategyIOS="hangul-word"
            style={[styles.diaryText, { color: hasDiary(visit) ? theme.colors.black : theme.colors.primary }]}
          >
            {visit.note ?? (visit.photo ? t('한 줄 글도 남겨 보세요') : t('사진과 한 줄 일기 남기기'))}
          </Text>
          <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.stamp, styles.stampEmpty, { borderColor: theme.colors.grey3 }]}>
        <Icon name="footsteps-outline" size={22} color={theme.colors.grey3} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.colors.black }]}>{t('지금 여기 계신가요?')}</Text>
        <Text style={[styles.text, { color: theme.colors.grey0 }]}>
          {t('{distance} 안에서 방문 도장을 찍어요', {
            distance: formatDistance(visitRadiusMeters(item.kdcd)).replace('.0', ''),
          })}
          {item.kdcd === '16' && t('\n들어갈 수 없는 곳도 있으니 먼저 확인해 주세요')}
        </Text>
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={t('방문 도장 찍기')}
        accessibilityState={{ busy: checking }}
        activeOpacity={0.8}
        disabled={checking}
        onPress={onStamp}
        style={styles.button}
      >
        {checking ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>{t('도장 찍기')}</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  group: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  diary: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  diaryPhoto: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  diaryIcon: {
    width: 50,
    alignItems: 'center',
  },
  diaryText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    marginHorizontal: 12,
  },
  stamp: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: STAMP_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stampEmpty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  stampText: {
    color: STAMP_COLOR,
    fontSize: 15,
    fontWeight: '900',
  },
  body: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  text: {
    fontSize: 13,
    marginTop: 2,
  },
  button: {
    minWidth: 84,
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: STAMP_COLOR,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default VisitCard;
