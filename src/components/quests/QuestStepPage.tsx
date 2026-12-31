import React, { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import QuestChoices from './QuestChoices';
import NetworkImage from '../common/NetworkImage';
import BasisLabel from '../stories/BasisLabel';
import { QuestStep } from '../../constants/quests';
import { QuestMode } from '../../types';
import { t } from '../../i18n';

type Props = {
  step: QuestStep;
  /** "첫 번째 장소 · 하늘을 읽는 탑"처럼 제목 위에 보이는 말 */
  label: string;
  mode: QuestMode;
  /** 이미 고른 답 */
  picked?: number;
  textScale: number;
  onPick: (index: number) => void;
};

/** 풀이가 나타날 때 바로 위의 보기도 조금 보이게 남겨 두는 높이 */
const RESULT_TOP_GAP = 90;

/** 이야기 속으로의 한 장면: 이야기, 퀴즈, 선택 */
const QuestStepPage = ({ step, label, mode, picked, textScale, onPick }: Props) => {
  const { theme } = useTheme();
  const { height } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const bodyY = useRef(0);
  const justAnswered = useRef(false);
  const [wrong, setWrong] = useState<number[]>([]);
  const [peek, setPeek] = useState(false);

  const answered = step.kind === 'scene' || picked !== undefined;
  const onSite = step.kind === 'quiz' && Boolean(step.onSite) && mode === 'walk';
  const photo = step.kind === 'choice' || (onSite && !peek) ? undefined : step.photo;
  // 직접 찾는 미션은 사진이 곧 답이라서, 맞힌 뒤에 풀이와 함께 보여준다.
  const answerPhoto = onSite && !peek ? step.photo : undefined;

  const pick = (index: number) => {
    if (step.kind === 'quiz' && index !== step.answer) {
      setWrong((current) => [...current, index]);
      AccessibilityInfo.announceForAccessibility(t('정답이 아니에요. 힌트, {hint}', { hint: step.hint }));
      return;
    }
    justAnswered.current = true;
    onPick(index);
    if (step.kind === 'quiz') AccessibilityInfo.announceForAccessibility(t('정답이에요'));
  };

  const textStyle = { color: theme.colors.black, fontSize: 18 * textScale, lineHeight: Math.round(30 * textScale) };
  const paragraphs = (texts: string[]) =>
    texts.map((text) => (
      <Text key={text} lineBreakStrategyIOS="hangul-word" style={[styles.paragraph, textStyle]}>
        {text}
      </Text>
    ));

  return (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      {photo && <NetworkImage uri={photo} proxyWidth={900} style={{ height: Math.round(height * 0.3) }} />}
      <View
        style={styles.body}
        onLayout={(event) => {
          bodyY.current = event.nativeEvent.layout.y;
        }}
      >
        <Text style={[styles.label, { color: theme.colors.primary }]}>{label}</Text>
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.black, fontSize: 24 * textScale, lineHeight: 32 * textScale }]}
        >
          {step.title}
        </Text>
        {step.text && paragraphs(step.text)}

        {step.kind === 'scene' && <BasisLabel basis={step.basis} style={styles.basis} />}

        {onSite && !answered && (
          <View style={[styles.onSite, { backgroundColor: theme.colors.grey5 }]}>
            <Icon name="eye-outline" size={20} color={theme.colors.primary} />
            <Text style={[styles.onSiteText, { color: theme.colors.black }]}>
              {t('눈앞의 모습을 보고 골라 보세요')}
            </Text>
            {!peek && (
              <TouchableOpacity accessibilityRole="button" hitSlop={10} onPress={() => setPeek(true)}>
                <Text style={[styles.peek, { color: theme.colors.primary }]}>{t('사진 보기')}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {step.kind !== 'scene' && (
          <QuestChoices
            labels={step.kind === 'quiz' ? step.choices : step.choices.map((choice) => choice.label)}
            picked={picked}
            wrong={wrong}
            locked={answered}
            textScale={textScale}
            onPick={pick}
          />
        )}

        {step.kind === 'quiz' && !answered && wrong.length > 0 && (
          <View style={styles.hint}>
            <Icon name="bulb-outline" size={18} color={theme.colors.primary} />
            <Text
              lineBreakStrategyIOS="hangul-word"
              style={[
                styles.hintText,
                { color: theme.colors.black, fontSize: 15 * textScale, lineHeight: 22 * textScale },
              ]}
            >
              {step.hint}
            </Text>
          </View>
        )}

        {step.kind !== 'scene' && answered && (
          <View
            onLayout={(event) => {
              if (!justAnswered.current) return;
              justAnswered.current = false;
              const y = bodyY.current + event.nativeEvent.layout.y - RESULT_TOP_GAP;
              scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: true });
            }}
          >
            {step.kind === 'choice' && paragraphs([step.choices[picked!]?.reply ?? ''])}
            <View style={[styles.result, { backgroundColor: theme.colors.grey5 }]}>
              <Text style={[styles.resultTitle, { color: theme.colors.black, fontSize: 16 * textScale }]}>
                {step.kind === 'quiz'
                  ? t('정답이에요!')
                  : picked === step.history
                    ? t('이야기 속 주인공도 같은 선택을 했어요')
                    : t('이야기 속 주인공은 이렇게 했어요')}
              </Text>
              {answerPhoto && <NetworkImage uri={answerPhoto} proxyWidth={900} style={styles.answerPhoto} />}
              {paragraphs(step.explain)}
              <BasisLabel basis={step.basis} style={styles.basis} />
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 28,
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
    fontWeight: '800',
    marginTop: 8,
  },
  paragraph: {
    marginTop: 12,
  },
  basis: {
    marginTop: 16,
  },
  onSite: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 16,
  },
  onSiteText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  peek: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 10,
  },
  hint: {
    flexDirection: 'row',
    marginTop: 6,
  },
  hintText: {
    flex: 1,
    marginLeft: 6,
  },
  result: {
    borderRadius: 14,
    padding: 18,
    marginTop: 16,
  },
  resultTitle: {
    fontWeight: '800',
  },
  answerPhoto: {
    height: 190,
    borderRadius: 10,
    marginTop: 12,
  },
});

export default QuestStepPage;
