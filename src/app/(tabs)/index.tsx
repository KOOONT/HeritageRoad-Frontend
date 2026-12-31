//home
import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import ScreenTitle from '../../components/common/ScreenTitle';
import TitleContainer from '../../components/common/TitleContainer';
import MenuCard from '../../components/home/MenuCard';
import TodayRoad from '../../components/home/TodayRoad';
import TodayTile from '../../components/home/TodayTile';
import QuestCards from '../../components/quests/QuestCards';
import StoryCards from '../../components/stories/StoryCards';
import { QUESTS } from '../../constants/quests';
import { QUIZ_LENGTH } from '../../constants/quiz';
import { useRoadGuide } from '../../hooks/guide/useRoadGuide';
import { useMissions } from '../../hooks/missions/useMissions';
import { useQuests } from '../../hooks/quests/useQuests';
import { useQuiz } from '../../hooks/quiz/useQuiz';
import { useToday } from '../../hooks/today/useToday';
import { quizStreak } from '../../utils/quizStreak';
import { treasureOfDay } from '../../utils/todayHeritage';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

/** 홈: 하던 일 이어서 하기, 오늘 볼 것, 이야기. 찾아보기는 둘러보기 탭에, 모은 것은 내 기록 탭에 둔다. */
const Index = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { active: guide } = useRoadGuide();
  const { day, order } = useToday();
  const todayTreasure = treasureOfDay(order, day);
  const nextStop = guide?.stops[guide.index];
  const { progress } = useQuests();
  const { theme: missionTheme, missions, doneCount } = useMissions();
  const { days: quizDays } = useQuiz();
  const quiz = quizDays[day];
  const quizLeft = QUIZ_LENGTH - (quiz?.picks.length ?? 0);
  const streak = quizStreak(quizDays, day);
  // 걸으며 하는 이야기만 위쪽에 보여준다. 밖에서 휴대폰을 꺼냈을 때 바로 이어갈 수 있게 하려는 것이다.
  const walking = QUESTS.find((quest) => progress[quest.id]?.mode === 'walk');
  const walkingChapter = walking?.chapters[progress[walking.id].chapter];

  return (
    <ScrollView style={{ backgroundColor: theme.colors.grey5 }} contentContainerStyle={styles.content}>
      <ScreenTitle title={t('오늘의 로드')}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('검색')}
          onPress={() => router.push('/search')}
          activeOpacity={0.7}
          style={styles.iconButton}
        >
          <Icon name="search" size={23} color={theme.colors.black} />
        </TouchableOpacity>
      </ScreenTitle>
      <TodayRoad />
      {guide && nextStop && (
        <MenuCard
          first
          icon="walk"
          color="#2E7D32"
          title={t('따라가는 중 · {title}', { title: guide.title })}
          text={t('다음은 {index}번째, {name}', { index: guide.index + 1, name: heritageName(nextStop) })}
          onPress={() => router.push('/roads/guide')}
        />
      )}
      {walking && (
        <MenuCard
          first={!nextStop}
          icon="book"
          color="#6A3FA0"
          title={t('이야기 이어서 하기 · {title}', { title: walking.title })}
          text={
            walkingChapter
              ? t('{chapter}번째 장소, {name}', {
                  chapter: progress[walking.id].chapter + 1,
                  name: heritageName(walkingChapter.stop),
                })
              : t('마지막 장면만 남았어요')
          }
          onPress={() => router.push({ pathname: '/quests/[id]', params: { id: walking.id } })}
        />
      )}
      <View style={[styles.tiles, !nextStop && !walking && styles.firstTiles]}>
        <TodayTile
          icon="sunny"
          color={theme.colors.primary}
          title={t('오늘의 국보')}
          text={todayTreasure ? heritageName(todayTreasure) : t('하루에 하나씩 만나 보세요')}
          onPress={() => router.push('/today')}
        />
        <TodayTile
          icon="flag"
          color={theme.colors.primary}
          title={
            doneCount > 0
              ? t('이번 주 미션 {doneCount}/{count}', { doneCount, count: missions.length })
              : t('이번 주 미션')
          }
          text={doneCount === missions.length ? t('모두 마쳤어요!') : missionTheme.title}
          onPress={() => router.push('/missions')}
        />
        <TodayTile
          icon="help-circle"
          color={theme.colors.primary}
          title={streak > 1 ? t('국보 퀴즈 · {count}일 연속', { count: streak }) : t('국보 퀴즈')}
          text={
            quizLeft === 0
              ? t('오늘은 {total}문제 중 {score}문제를 맞혔어요', { total: QUIZ_LENGTH, score: quiz.score })
              : quiz
                ? t('{count}문제 남았어요', { count: quizLeft })
                : t('사진을 보고 오늘의 다섯 문제를 풀어 보세요')
          }
          onPress={() => router.push('/quiz')}
        />
      </View>
      <TitleContainer title={t('이야기 속으로')} titleSize={18} />
      <QuestCards />
      <TitleContainer title={t('숨은 이야기')} titleSize={18} />
      <StoryCards />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 20,
    paddingBottom: 32,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 10,
  },
  firstTiles: {
    marginTop: 20,
  },
});

export default Index;
