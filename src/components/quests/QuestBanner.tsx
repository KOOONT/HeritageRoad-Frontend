import React from 'react';
import { StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../common/NetworkImage';
import { Quest } from '../../constants/quests';
import { useQuests } from '../../hooks/quests/useQuests';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

/** 이야기 속으로 들어가는 큰 카드. 하는 중이면 이어서 할 곳을 알려준다. */
const QuestBanner = ({ quest, style }: { quest: Quest; style?: StyleProp<ViewStyle> }) => {
  const router = useRouter();
  const { progress, done } = useQuests();
  const current = progress[quest.id];
  const chapter = current && quest.chapters[current.chapter];

  let action = t('주인공이 되어 보기');
  if (current) action = chapter ? t('이어서 하기 · {name}', { name: heritageName(chapter.stop) }) : t('이어서 하기 · 마지막 장면');
  else if (done[quest.id]) action = t('기념 도장을 받았어요');

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={t('이야기 속으로, 당신은 {role}입니다, {title}, {action}', { role: quest.role, title: quest.title, action })}
      activeOpacity={0.85}
      onPress={() => router.push({ pathname: '/quests/[id]', params: { id: quest.id } })}
      style={style}
    >
      <NetworkImage uri={quest.cover} proxyWidth={900} style={styles.card}>
        <LinearGradient
          colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.85)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.body}>
          <Text maxFontSizeMultiplier={CARD_TEXT_SCALE} style={styles.meta}>{t('{region} · {count}곳', { region: quest.region, count: quest.chapters.length })}</Text>
          <Text
            lineBreakStrategyIOS="hangul-word"
            maxFontSizeMultiplier={CARD_TEXT_SCALE}
            style={styles.title}
          >
            {t('당신은 {role}입니다', { role: quest.role })}
          </Text>
          <View style={styles.action}>
            <Text numberOfLines={1} maxFontSizeMultiplier={CARD_TEXT_SCALE} style={styles.actionText}>
              {action}
            </Text>
            <Icon name="chevron-forward" size={16} color="#FFFFFF" />
          </View>
        </View>
      </NetworkImage>
    </TouchableOpacity>
  );
};

/** 카드 높이가 정해져 있어서, 글자는 이만큼까지만 키운다. */
const CARD_TEXT_SCALE = 1.4;

const styles = StyleSheet.create({
  card: {
    height: 208,
    borderRadius: 14,
  },
  body: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
  },
  meta: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 3,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
    marginRight: 2,
  },
});

export default QuestBanner;
