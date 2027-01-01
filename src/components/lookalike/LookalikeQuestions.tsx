import React, { useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { LOOKALIKE_QUESTIONS } from '../../constants/lookalikes';
import { t } from '../../i18n';
import QuestChoices from '../quests/QuestChoices';

/** 질문을 하나씩 보여준다. 고르면 바로 다음 질문으로 넘어가고, 앞 질문으로 돌아가 바꿀 수 있다. */
const LookalikeQuestions = ({ onFinish }: { onFinish: (picks: number[]) => void }) => {
  const { theme } = useTheme();
  const [picks, setPicks] = useState<number[]>([]);
  const [page, setPage] = useState(0);
  const question = LOOKALIKE_QUESTIONS[page];

  const pick = (choice: number) => {
    const next = [...picks];
    next[page] = choice;
    setPicks(next);
    if (page + 1 === LOOKALIKE_QUESTIONS.length) {
      onFinish(next);
      return;
    }
    setPage(page + 1);
    AccessibilityInfo.announceForAccessibility(LOOKALIKE_QUESTIONS[page + 1].title);
  };

  return (
    <View style={styles.container}>
      <View accessible={false} style={styles.progress}>
        {LOOKALIKE_QUESTIONS.map(({ title }, index) => (
          <View
            key={title}
            style={[styles.segment, { backgroundColor: index <= page ? theme.colors.primary : theme.colors.grey4 }]}
          />
        ))}
      </View>
      <ScrollView key={page} contentContainerStyle={styles.content}>
        <Text style={[styles.label, { color: theme.colors.primary }]}>
          {t('{count}개 중 {index}번째 질문', { count: LOOKALIKE_QUESTIONS.length, index: page + 1 })}
        </Text>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.8}
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.black }]}
        >
          {question.title}
        </Text>
        <QuestChoices
          labels={question.choices.map(({ label }) => label)}
          picked={picks[page]}
          textScale={1}
          onPick={pick}
        />
        {page > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setPage(page - 1)}
            style={styles.back}
          >
            <Icon name="chevron-back" size={18} color={theme.colors.grey0} />
            <Text style={[styles.backText, { color: theme.colors.grey0 }]}>{t('이전 질문')}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progress: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 5,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 40,
    paddingBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    lineHeight: 33,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 10,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 10,
    marginTop: 8,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 2,
  },
});

export default LookalikeQuestions;
