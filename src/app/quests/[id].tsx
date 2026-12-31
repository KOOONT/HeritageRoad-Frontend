import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import TextSizeControl from '../../components/details/TextSizeControl';
import QuestChoices from '../../components/quests/QuestChoices';
import QuestCover from '../../components/quests/QuestCover';
import QuestFinish from '../../components/quests/QuestFinish';
import QuestStepPage from '../../components/quests/QuestStepPage';
import QuestTravelPage from '../../components/quests/QuestTravelPage';
import { findQuest, Quest, questStepKey } from '../../constants/quests';
import { useQuests } from '../../hooks/quests/useQuests';
import { useTextScale } from '../../hooks/settings/useTextScale';
import { QuestMode } from '../../types';
import { t, translate } from '../../i18n';

/** 그 장소로 가는 중 */
const TRAVEL = -1;

/** 주인공이 되어 장소를 차례로 찾아가며 장면을 열고 미션을 푼다. 나갔다 와도 이어서 할 수 있다. */
const QuestPlayer = ({ quest }: { quest: Quest }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { textScale } = useTextScale();
  const { progress, done, loaded, saveProgress, complete } = useQuests();
  const [playing, setPlaying] = useState(false);
  const [nameIndex, setNameIndex] = useState<number>();

  const current = progress[quest.id];
  const result = done[quest.id];

  if (!loaded) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  const start = (mode: QuestMode) => {
    const begin = () => {
      setNameIndex(undefined);
      saveProgress(quest.id, { mode, chapter: 0, step: mode === 'walk' ? TRAVEL : 0, picks: {} });
      setPlaying(true);
    };
    if (!current) {
      begin();
      return;
    }
    Alert.alert(t('처음부터 다시 할까요?'), t('지금까지 한 이야기는 지워져요. 방문 도장은 그대로 남아요.'), [
      { text: t('취소'), style: 'cancel' },
      { text: t('처음부터'), style: 'destructive', onPress: begin },
    ]);
  };

  if (!current && result) return <QuestFinish quest={quest} result={result} onRestart={start} />;
  if (!current || !playing) {
    return (
      <QuestCover
        quest={quest}
        ready={loaded}
        progress={current}
        onContinue={() => setPlaying(true)}
        onStart={start}
      />
    );
  }

  const { mode, picks } = current;
  const chapterIndex = Math.min(current.chapter, quest.chapters.length);
  const chapter = quest.chapters[chapterIndex];
  const traveling = Boolean(chapter) && current.step === TRAVEL;
  // 앱을 업데이트해 장면 수가 줄었어도 빈 화면이 나오지 않게 한다.
  const stepIndex = chapter ? Math.min(current.step, chapter.steps.length - 1) : 0;
  const step = chapter && !traveling ? chapter.steps[stepIndex] : undefined;
  const stepKey = questStepKey(chapterIndex, stepIndex);
  const picked = picks[stepKey];
  const firstStep = mode === 'walk' ? TRAVEL : 0;

  const goTo = (nextChapter: number, nextStep: number) =>
    saveProgress(quest.id, { ...current, chapter: nextChapter, step: nextStep });

  const goBack = () => {
    if (chapter && current.step > firstStep) goTo(chapterIndex, stepIndex - 1);
    else if (chapterIndex > 0) goTo(chapterIndex - 1, quest.chapters[chapterIndex - 1].steps.length - 1);
    else setPlaying(false);
  };
  const goNext = () => {
    if (!chapter) {
      if (nameIndex === undefined) return;
      const matched = quest.chapters.reduce(
        (count, item, c) =>
          count +
          item.steps.filter((one, s) => one.kind === 'choice' && picks[questStepKey(c, s)] === one.history).length,
        0,
      );
      complete(quest.id, { mode, name: quest.ending.names[nameIndex], matched });
      return;
    }
    if (stepIndex < chapter.steps.length - 1) goTo(chapterIndex, stepIndex + 1);
    else if (chapterIndex < quest.chapters.length - 1) goTo(chapterIndex + 1, firstStep);
    else goTo(quest.chapters.length, 0);
  };

  const canGoNext = chapter ? step?.kind === 'scene' || picked !== undefined : nameIndex !== undefined;
  const isChapterEnd = chapter && stepIndex === chapter.steps.length - 1;
  const nextLabel = !chapter
    ? t('기념 도장 받기')
    : !isChapterEnd
      ? t('다음')
      : chapterIndex === quest.chapters.length - 1
        ? t('마지막 장면으로')
        : mode === 'walk'
          ? t('다음 장소로')
          : t('다음 이야기로');
  const label = chapter ? t('{index}번째 장소 · {title}', { index: chapterIndex + 1, title: chapter.title }) : quest.title;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ headerRight: () => (traveling ? null : <TextSizeControl />) }} />
      <View
        accessible
        accessibilityLabel={
          chapter ? t('{count}곳 중 {index}번째 장소', { count: quest.chapters.length, index: chapterIndex + 1 }) : t('모든 장소를 마쳤어요')
        }
        style={styles.progress}
      >
        {quest.chapters.map((item, index) => {
          const filled =
            index < chapterIndex ? 1 : index > chapterIndex ? 0 : (stepIndex + (traveling ? 0 : 1)) / item.steps.length;
          return (
            <View key={item.title} style={[styles.segment, { backgroundColor: theme.colors.grey4 }]}>
              <View
                style={[
                  styles.fill,
                  { backgroundColor: theme.colors.primary, width: `${Math.max(0, filled) * 100}%` },
                ]}
              />
            </View>
          );
        })}
      </View>

      <View style={styles.page}>
        {chapter && traveling && (
          <QuestTravelPage
            key={chapter.title}
            chapter={chapter}
            label={label}
            first={chapterIndex === 0}
            onOpen={() => goTo(chapterIndex, 0)}
          />
        )}
        {step && (
          <QuestStepPage
            key={stepKey}
            step={step}
            label={label}
            mode={mode}
            picked={picked}
            textScale={textScale}
            onPick={(index) => saveProgress(quest.id, { ...current, picks: { ...picks, [stepKey]: index } })}
          />
        )}
        {!chapter && (
          <ScrollView contentContainerStyle={styles.ending}>
            <Text style={[styles.endingLabel, { color: theme.colors.primary }]}>{label}</Text>
            <Text
              accessibilityRole="header"
              lineBreakStrategyIOS="hangul-word"
              style={[
                styles.endingTitle,
                { color: theme.colors.black, fontSize: 24 * textScale, lineHeight: 32 * textScale },
              ]}
            >
              {quest.ending.title}
            </Text>
            {quest.ending.text.map((text) => (
              <Text
                key={text}
                lineBreakStrategyIOS="hangul-word"
                style={[
                  styles.endingText,
                  { color: theme.colors.black, fontSize: 18 * textScale, lineHeight: 30 * textScale },
                ]}
              >
                {text}
              </Text>
            ))}
            <QuestChoices
              labels={quest.ending.names.map(translate)}
              picked={nameIndex}
              textScale={textScale}
              onPick={setNameIndex}
            />
          </ScrollView>
        )}
      </View>

      <View
        style={[
          styles.footer,
          {
            borderTopColor: theme.colors.grey4,
            backgroundColor: theme.colors.background,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('이전')}
          activeOpacity={0.7}
          onPress={goBack}
          style={[styles.back, { borderColor: theme.colors.grey3 }]}
        >
          <Icon name="chevron-back" size={22} color={theme.colors.black} />
        </TouchableOpacity>
        {traveling ? (
          <Text
            lineBreakStrategyIOS="hangul-word"
            maxFontSizeMultiplier={1.6}
            style={[styles.waiting, { color: theme.colors.grey0 }]}
          >
            {t('도착하면 이야기가 이어져요')}
          </Text>
        ) : (
          <Button
            disabled={!canGoNext}
            onPress={goNext}
            containerStyle={styles.next}
            buttonStyle={styles.nextBody}
            titleStyle={styles.nextText}
            disabledStyle={{ backgroundColor: theme.colors.grey4 }}
            disabledTitleStyle={{ color: theme.colors.grey2 }}
          >
            {nextLabel}
          </Button>
        )}
      </View>
    </View>
  );
};

const QuestScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const quest = findQuest(id);

  if (quest) return <QuestPlayer key={quest.id} quest={quest} />;

  return (
    <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
      <Text style={[styles.message, { color: theme.colors.black }]}>{t('이야기를 찾을 수 없어요.')}</Text>
      <Button type="clear" onPress={() => router.navigate('/')}>
        {t('홈으로')}
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 16,
    marginBottom: 8,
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
    overflow: 'hidden',
  },
  fill: {
    height: 4,
  },
  page: {
    flex: 1,
  },
  ending: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 28,
  },
  endingLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  endingTitle: {
    fontWeight: '800',
    marginTop: 8,
  },
  endingText: {
    marginTop: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  back: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  next: {
    flex: 1,
    borderRadius: 10,
  },
  nextBody: {
    minHeight: 48,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '700',
  },
  waiting: {
    flex: 1,
    fontSize: 15,
    textAlign: 'center',
    marginRight: 58,
  },
});

export default QuestScreen;
