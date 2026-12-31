import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button, useTheme } from '@rneui/themed';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import QuizQuestionPage from '../components/quiz/QuizQuestionPage';
import QuizResult from '../components/quiz/QuizResult';
import { useQuiz } from '../hooks/quiz/useQuiz';
import { useDayNumber } from '../hooks/today/useToday';
import { quizOfDay } from '../utils/quiz';
import { quizStreak } from '../utils/quizStreak';
import { t } from '../i18n';

/** 하루치 퀴즈. 나갔다 와도 풀던 문제부터 이어진다. */
const QuizPlayer = ({ day }: { day: number }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { days, answer } = useQuiz();
  const questions = useMemo(() => quizOfDay(day), [day]);
  const record = days[day] ?? { picks: [], score: 0 };
  const [page, setPage] = useState(record.picks.length);
  const question = questions[page];

  if (!question) return <QuizResult questions={questions} record={record} streak={quizStreak(days, day)} />;

  const picked = record.picks[page];
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View accessible={false} style={styles.progress}>
        {questions.map(({ item }, index) => (
          <View
            key={item.asno}
            style={[
              styles.segment,
              { backgroundColor: index < record.picks.length ? theme.colors.primary : theme.colors.grey4 },
            ]}
          />
        ))}
      </View>
      <View style={styles.page}>
        <QuizQuestionPage
          key={question.item.asno}
          question={question}
          index={page}
          picked={picked}
          onPick={(choice) => answer(day, page, choice, choice === question.answer)}
        />
      </View>
      <View style={[styles.footer, { borderTopColor: theme.colors.grey4, paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          disabled={picked === undefined}
          onPress={() => setPage(page + 1)}
          containerStyle={styles.next}
          buttonStyle={styles.nextBody}
          titleStyle={styles.nextText}
          disabledStyle={{ backgroundColor: theme.colors.grey4 }}
          disabledTitleStyle={{ color: theme.colors.grey2 }}
        >
          {page === questions.length - 1 ? t('결과 보기') : t('다음')}
        </Button>
      </View>
    </View>
  );
};

/** 국보 퀴즈: 하루에 다섯 문제 */
const Quiz = () => {
  const { theme } = useTheme();
  const { loaded } = useQuiz();
  // 자정을 넘겨 다시 열면 날짜가 바뀌면서 새 문제로 시작한다.
  const day = useDayNumber();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      {loaded ? (
        <QuizPlayer key={day} day={day} />
      ) : (
        <ActivityIndicator color={theme.colors.primary} style={styles.container} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progress: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 2,
  },
  page: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  next: {
    borderRadius: 10,
  },
  nextBody: {
    minHeight: 48,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default Quiz;
