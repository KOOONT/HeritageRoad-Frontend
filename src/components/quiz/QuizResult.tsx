import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import HeritageRow, { openHeritageDetail } from '../common/HeritageRow';
import { QuizDay } from '../../types';
import { QuizQuestion, treasureImage, treasurePlace } from '../../utils/quiz';
import { t } from '../../i18n';

const praiseOf = (score: number, total: number) => {
  if (score === total) return t('모두 맞혔어요! 국보 박사예요');
  if (score * 2 > total) return t('잘했어요! 조금만 더 하면 만점이에요');
  return t('괜찮아요. 오늘 새로 알게 된 국보가 늘었어요');
};

type Props = {
  questions: QuizQuestion[];
  record: QuizDay;
  /** 며칠째 이어서 풀었는지 */
  streak: number;
};

/** 하루치 퀴즈를 다 푼 뒤: 점수와 오늘 나온 국보 */
const QuizResult = ({ questions, record, streak }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text
          accessibilityLabel={t('{total}문제 중 {score}문제를 맞혔어요', {
            total: questions.length,
            score: record.score,
          })}
          style={[styles.score, { color: theme.colors.primary }]}
        >
          {`${record.score} / ${questions.length}`}
        </Text>
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.praise, { color: theme.colors.black }]}
        >
          {praiseOf(record.score, questions.length)}
        </Text>
        {streak > 1 && (
          <View style={styles.streak}>
            <Icon name="flame" size={18} color="#E8590C" />
            <Text style={[styles.streakText, { color: theme.colors.black }]}>
              {t('{count}일 연속으로 풀었어요', { count: streak })}
            </Text>
          </View>
        )}
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.next, { color: theme.colors.grey0 }]}>
          {t('내일 새로운 다섯 문제가 나와요.')}
        </Text>
      </View>

      <Text style={[styles.heading, { color: theme.colors.black }]}>{t('오늘 나온 국보')}</Text>
      {questions.map(({ item, answer }, index) => {
        const right = record.picks[index] === answer;
        const place = treasurePlace(item);
        return (
          <HeritageRow
            key={item.asno}
            item={place}
            imageUrl={treasureImage(item)}
            note={right ? t('맞힌 문제') : t('틀린 문제')}
            right={
              <Icon
                name={right ? 'checkmark-circle' : 'close-circle-outline'}
                size={24}
                color={right ? theme.colors.primary : theme.colors.grey2}
              />
            }
            onPress={() => openHeritageDetail(router, place)}
          />
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 16,
    paddingBottom: 40,
  },
  card: {
    alignItems: 'center',
    marginHorizontal: 16,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 26,
  },
  score: {
    fontSize: 44,
    fontWeight: '800',
  },
  praise: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  streakText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 4,
  },
  next: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 12,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 10,
  },
});

export default QuizResult;
