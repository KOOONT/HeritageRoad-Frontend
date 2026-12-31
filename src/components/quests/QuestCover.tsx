import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '@rneui/themed';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import NetworkImage from '../common/NetworkImage';
import { Quest } from '../../constants/quests';
import { QuestMode, QuestProgress } from '../../types';
import { formatDistance } from '../../utils/geo';
import { totalDistanceMeters } from '../../utils/road';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

type Props = {
  quest: Quest;
  ready: boolean;
  progress?: QuestProgress;
  onContinue: () => void;
  onStart: (mode: QuestMode) => void;
};

/** 이야기 속으로의 첫 장: 누가 되는지, 걸으며 할지 집에서 할지 고른다. */
const QuestCover = ({ quest, ready, progress, onContinue, onStart }: Props) => {
  const insets = useSafeAreaInsets();
  const distance = formatDistance(totalDistanceMeters(quest.chapters.map((chapter) => chapter.stop)));
  const here = progress && quest.chapters[progress.chapter];

  return (
    <NetworkImage uri={quest.cover} proxyWidth={1200} style={styles.cover}>
      <LinearGradient
        colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.95)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
        style={StyleSheet.absoluteFill}
        contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, 16) }]}
      >
        <Text style={styles.meta}>{quest.title}</Text>
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          maxFontSizeMultiplier={1.4}
          style={styles.title}
        >
          {t('당신은\n{role}입니다', { role: quest.role })}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={styles.hook}>
          {quest.hook}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={styles.info}>
          {t(
            '{region} {count}곳을 차례로 찾아가요. 직선거리로 모두 {distance}예요. 주인공의 말과 선택에는 상상을 더했고, 풀이는 기록과 전해 오는 이야기로 나눠 알려드려요.',
            { region: quest.region, count: quest.chapters.length, distance },
          )}
        </Text>

        {progress ? (
          <>
            <Button
              disabled={!ready}
              onPress={onContinue}
              containerStyle={styles.button}
              buttonStyle={styles.buttonBody}
              titleStyle={styles.buttonText}
            >
              {t('이어서 하기 · {name}', { name: here ? heritageName(here.stop) : t('마지막 장면') })}
            </Button>
            <View style={styles.restart}>
              <Text style={styles.restartLabel}>{t('처음부터')}</Text>
              <TouchableOpacity accessibilityRole="button" hitSlop={10} onPress={() => onStart('walk')}>
                <Text style={styles.restartLink}>{t('걸으며 하기')}</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" hitSlop={10} onPress={() => onStart('home')}>
                <Text style={styles.restartLink}>{t('집에서 하기')}</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <Button
              disabled={!ready}
              onPress={() => onStart('walk')}
              containerStyle={styles.button}
              buttonStyle={styles.buttonBody}
              titleStyle={styles.buttonText}
            >
              {t('{region}에서 걸으며 하기', { region: quest.region })}
            </Button>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.8}
              disabled={!ready}
              onPress={() => onStart('home')}
              style={styles.home}
            >
              <Text style={styles.buttonText}>{t('집에서 하기')}</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </NetworkImage>
  );
};

const styles = StyleSheet.create({
  cover: {
    flex: 1,
  },
  body: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  meta: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 42,
    fontWeight: '800',
    marginTop: 6,
  },
  hook: {
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 26,
    marginTop: 12,
  },
  info: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
  },
  button: {
    borderRadius: 12,
    marginTop: 20,
  },
  buttonBody: {
    minHeight: 54,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  home: {
    minHeight: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  restart: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    alignContent: 'center',
    minHeight: 54,
  },
  restartLabel: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 14,
  },
  restartLink: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
    marginLeft: 16,
  },
});

export default QuestCover;
