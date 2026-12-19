import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import QuestStamp from './QuestStamp';
import StoryLinkRow from '../stories/StoryLinkRow';
import { Quest } from '../../constants/quests';
import { findStory } from '../../constants/stories';
import { QuestDone, QuestMode } from '../../types';
import { formatVisitDate } from '../../utils/visit';

type Props = {
  quest: Quest;
  result: QuestDone;
  onRestart: (mode: QuestMode) => void;
};

/** 이야기를 마친 뒤: 기념 도장과 이어서 볼 것 */
const QuestFinish = ({ quest, result, onRestart }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const story = findStory(quest.storyId);
  const choices = quest.chapters.reduce(
    (count, chapter) => count + chapter.steps.filter((step) => step.kind === 'choice').length,
    0,
  );

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.card, styles.stampCard, { backgroundColor: theme.colors.background }]}>
        <QuestStamp title={quest.title} name={result.name} />
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.black }]}
        >
          {`당신은 '${result.name}'이에요`}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
          {`선택의 순간 ${choices}번 중 ${result.matched}번, 이야기 속 주인공과 같은 길을 골랐어요.`}
        </Text>
        <Text style={[styles.date, { color: theme.colors.grey0 }]}>
          {`${formatVisitDate(result.completedAt)} · ${result.mode === 'walk' ? `${quest.region}에서 걸으며` : '집에서'}`}
        </Text>
        <Button
          onPress={() => router.push('/stamps')}
          containerStyle={styles.button}
          buttonStyle={styles.buttonBody}
          titleStyle={styles.buttonText}
        >
          도장첩 보기
        </Button>
        <TouchableOpacity
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => onRestart(result.mode === 'home' ? 'walk' : 'home')}
          style={styles.again}
        >
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.againText, { color: theme.colors.primary }]}>
            {result.mode === 'home' ? `이번에는 ${quest.region}에서 걸어 보기` : '집에서 다시 해 보기'}
          </Text>
        </TouchableOpacity>
      </View>

      {story && (
        <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.heading, { color: theme.colors.black }]}>더 깊이 알고 싶다면</Text>
          <StoryLinkRow story={story} />
        </View>
      )}

      <View style={styles.sources}>
        <Text style={[styles.source, { color: theme.colors.grey0 }]}>참고한 자료</Text>
        {[...quest.sources, '사진: 국가유산청'].map((source) => (
          <Text
            key={source}
            lineBreakStrategyIOS="hangul-word"
            style={[styles.source, { color: theme.colors.grey0 }]}
          >{`· ${source}`}</Text>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 10,
    paddingBottom: 36,
  },
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  stampCard: {
    alignItems: 'center',
    paddingTop: 32,
  },
  title: {
    fontSize: 21,
    lineHeight: 29,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 26,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
  },
  date: {
    fontSize: 13,
    marginTop: 8,
  },
  button: {
    alignSelf: 'stretch',
    borderRadius: 12,
    marginTop: 20,
  },
  buttonBody: {
    minHeight: 50,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  again: {
    paddingTop: 16,
    paddingBottom: 2,
  },
  againText: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '700',
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  sources: {
    marginHorizontal: 20,
    marginTop: 18,
  },
  source: {
    fontSize: 12,
    lineHeight: 18,
  },
});

export default QuestFinish;
