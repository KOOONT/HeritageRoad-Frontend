import React, { useRef } from 'react';
import {
  AccessibilityInfo,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { openHeritageDetail } from '../common/HeritageRow';
import NetworkImage from '../common/NetworkImage';
import QuestChoices from '../quests/QuestChoices';
import { QUIZ_LENGTH } from '../../constants/quiz';
import {
  QuizQuestion,
  treasureEra,
  treasureImage,
  treasureName,
  treasurePlace,
  treasureRegion,
} from '../../utils/quiz';
import { t } from '../../i18n';

const TITLES = {
  name: t('이 국보의 이름은 무엇일까요?'),
  era: t('어느 시대의 국보일까요?'),
  place: t('이 국보는 어디에 있을까요?'),
};

type Props = {
  question: QuizQuestion;
  /** 문제의 순서(0부터) */
  index: number;
  /** 고른 답 */
  picked?: number;
  onPick: (index: number) => void;
};

/** 국보 퀴즈의 한 문제. 한 번만 고를 수 있고, 고르면 바로 풀이를 보여준다. */
const QuizQuestionPage = ({ question, index, picked, onPick }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { height } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const justAnswered = useRef(false);

  const { kind, item, choices, answer } = question;
  const answered = picked !== undefined;
  const right = picked === answer;
  const verdictOf = (choice: number) =>
    choice === answer ? t('정답이에요!') : t('아쉬워요. 정답: {answer}', { answer: choices[answer] });
  const about = [treasureEra(item), treasureRegion(item)].filter(Boolean).join(' · ');

  const pick = (choice: number) => {
    justAnswered.current = true;
    onPick(choice);
    AccessibilityInfo.announceForAccessibility(verdictOf(choice));
  };

  return (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <NetworkImage
        uri={treasureImage(item)}
        proxyWidth={900}
        resizeMode="contain"
        // 보기가 하나 더 많은 시대 문제는 사진을 조금 줄여 보기가 가려지지 않게 한다.
        style={{ height: Math.round(height * (kind === 'era' ? 0.26 : 0.32)), backgroundColor: theme.colors.grey5 }}
      />
      <View style={styles.body}>
        <Text style={[styles.label, { color: theme.colors.primary }]}>
          {t('{count}문제 중 {index}번째', { count: QUIZ_LENGTH, index: index + 1 })}
        </Text>
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.black }]}
        >
          {TITLES[kind]}
        </Text>
        {kind === 'era' && (
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.name, { color: theme.colors.black }]}>
            {treasureName(item)}
          </Text>
        )}
        <QuestChoices
          labels={choices}
          picked={answered ? answer : undefined}
          wrong={answered && !right ? [picked] : []}
          locked={answered}
          textScale={1}
          onPick={pick}
        />
        {answered && (
          <View
            onLayout={() => {
              if (!justAnswered.current) return;
              justAnswered.current = false;
              scrollRef.current?.scrollToEnd({ animated: true });
            }}
            style={[styles.result, { backgroundColor: theme.colors.grey5 }]}
          >
            <Text lineBreakStrategyIOS="hangul-word" style={[styles.verdict, { color: theme.colors.black }]}>
              {verdictOf(picked)}
            </Text>
            {(right || kind !== 'name') && (
              <Text lineBreakStrategyIOS="hangul-word" style={[styles.resultName, { color: theme.colors.black }]}>
                {treasureName(item)}
              </Text>
            )}
            <Text style={[styles.about, { color: theme.colors.grey0 }]}>{about}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t('{name} 자세히 보기', { name: treasureName(item) })}
              hitSlop={8}
              onPress={() => openHeritageDetail(router, treasurePlace(item))}
              style={styles.more}
            >
              <Text style={[styles.moreText, { color: theme.colors.primary }]}>{t('자세히 보기')}</Text>
              <Icon name="chevron-forward" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 6,
  },
  name: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '600',
    marginTop: 8,
  },
  result: {
    borderRadius: 14,
    padding: 18,
    marginTop: 6,
  },
  verdict: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '800',
  },
  resultName: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    marginTop: 10,
  },
  about: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  moreText: {
    fontSize: 15,
    fontWeight: '700',
    marginRight: 2,
  },
});

export default QuizQuestionPage;
