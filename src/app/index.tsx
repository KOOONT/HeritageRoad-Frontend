//home
import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';
import TodayRoad from '../components/home/TodayRoad';
import TitleContainer from '../components/common/TitleContainer';
import HeritageList from '../components/home/HeritageList';
import MenuCard from '../components/home/MenuCard';
import CuratedRoadCards from '../components/roads/CuratedRoadCards';
import EraCards from '../components/home/EraCards';
import QuestBanner from '../components/quests/QuestBanner';
import StoryCards from '../components/stories/StoryCards';
import { QUESTS } from '../constants/quests';
import { useRoadGuide } from '../hooks/guide/useRoadGuide';
import { useMissions } from '../hooks/missions/useMissions';
import { useQuests } from '../hooks/quests/useQuests';
import { useToday } from '../hooks/today/useToday';
import { useVisits } from '../hooks/visits/useVisits';
import { treasureOfDay } from '../utils/todayHeritage';

const Index = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { items: visits } = useVisits();
  const { active: guide } = useRoadGuide();
  const { day, order } = useToday();
  const todayTreasure = treasureOfDay(order, day);
  const nextStop = guide?.stops[guide.index];
  const { progress } = useQuests();
  const { theme: missionTheme, missions, doneCount } = useMissions();
  // 걸으며 하는 이야기만 위쪽에 보여준다. 밖에서 휴대폰을 꺼냈을 때 바로 이어갈 수 있게 하려는 것이다.
  const walking = QUESTS.find((quest) => progress[quest.id]?.mode === 'walk');
  const walkingChapter = walking?.chapters[progress[walking.id].chapter];

  const openSearchPage = () => {
    router.push('/search');
  };

  const openInfoPage = () => {
    router.push('/info');
  };

  const openSavedPage = () => {
    router.push('/saved');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.titleContainer}>
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.6}
            style={[styles.title, {color: theme.colors.black, fontSize: 20}]}
          >
            오늘의 로드
          </Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="앱 정보"
              onPress={openInfoPage}
              activeOpacity={0.7}
              style={styles.iconButton}
            >
              <Icon name="information-circle-outline" size={24} color={theme.colors.black}/>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="저장한 국가유산"
              onPress={openSavedPage}
              activeOpacity={0.7}
              style={styles.iconButton}
            >
              <Icon name="heart-outline" size={23} color={theme.colors.black}/>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="검색"
              onPress={openSearchPage}
              activeOpacity={0.7}
              style={styles.iconButton}
            >
              <Icon name="search" size={23} color={theme.colors.black}/>
            </TouchableOpacity>
          </View>
        </View>
        <TodayRoad />
        {guide && nextStop && (
          <MenuCard
            first
            icon="walk"
            color="#2E7D32"
            title={`따라가는 중 · ${guide.title}`}
            text={`다음은 ${guide.index + 1}번째, ${nextStop.name}`}
            onPress={() => router.push('/roads/guide')}
          />
        )}
        {walking && (
          <MenuCard
            first={!nextStop}
            icon="book"
            color="#6A3FA0"
            title={`이야기 이어서 하기 · ${walking.title}`}
            text={
              walkingChapter
                ? `${progress[walking.id].chapter + 1}번째 장소, ${walkingChapter.stop.name}`
                : '마지막 장면만 남았어요'
            }
            onPress={() => router.push({ pathname: '/quests/[id]', params: { id: walking.id } })}
          />
        )}
        <MenuCard
          first={!nextStop && !walking}
          icon="sunny"
          color="#0B609D"
          title="오늘의 국보"
          text={todayTreasure ? todayTreasure.name : '하루에 하나씩 국보를 만나 보세요'}
          onPress={() => router.push('/today')}
        />
        <MenuCard
          icon="flag"
          color="#5C6BC0"
          title="이번 주 미션"
          text={
            doneCount === missions.length
              ? '이번 주 미션을 모두 마쳤어요'
              : doneCount > 0
                ? `${missions.length}개 중 ${doneCount}개를 마쳤어요`
                : missionTheme.title
          }
          onPress={() => router.push('/missions')}
        />
        <MenuCard
          icon="navigate"
          color={theme.colors.primary}
          title="내 주변 국가유산"
          text="국보부터 천연기념물까지 거리순으로 찾아보세요"
          onPress={() => router.push('/nearby')}
        />
        <MenuCard
          icon="trail-sign"
          color="#C8102E"
          title="나만의 국보로드"
          text="가고 싶은 곳을 코스로 묶어 공유해 보세요"
          onPress={() => router.push('/roads')}
        />
        <MenuCard
          icon="ribbon"
          color="#B7791F"
          title="국보 도장첩"
          text={visits.length > 0 ? `지금까지 ${visits.length}곳을 다녀왔어요` : '다녀온 곳에서 방문 도장을 모아 보세요'}
          onPress={() => router.push('/stamps')}
        />
        <TitleContainer title='이야기 속으로' titleSize={18} />
        {QUESTS.map((quest) => (
          <QuestBanner key={quest.id} quest={quest} style={styles.quest} />
        ))}
        <TitleContainer title='숨은 이야기' titleSize={18} />
        <StoryCards />
        <TitleContainer title='추천 국보로드' titleSize={18} />
        <CuratedRoadCards />
        <TitleContainer title='시대별 둘러보기' titleSize={18} />
        <EraCards />

        <TitleContainer 
          title='국보 여행 추천' 
          titleSize={18} 
          sideButton='전체보기' 
          buttonPress={() => router.push('/viewAll/11?title=국보 여행 전체보기')}
        />
        <HeritageList queryKey='national' url='api/home-random-heritage-list' />

        <TitleContainer 
          title='보물 여행 추천' 
          titleSize={18} 
          sideButton='전체보기' 
          buttonPress={() => router.push('/viewAll/12?title=보물 여행 전체보기')}
        />
        <HeritageList queryKey='treasure' url='api/home-random-treasure-list' />

        <TitleContainer 
          title='사적 여행 추천' 
          titleSize={18} 
          sideButton='전체보기' 
          buttonPress={() => router.push('/viewAll/13?title=사적 여행 전체보기')}
        />
        <HeritageList queryKey='historic' url='api/home-random-historic-list' />

        <TitleContainer
          title='명승 여행 추천'
          titleSize={18}
          sideButton='전체보기'
          buttonPress={() => router.push('/viewAll/15?title=명승 여행 전체보기')}
        />
        <HeritageList queryKey='scenic' url='api/home-random-scenic-list' />

        <TitleContainer
          title='천연기념물 만나기'
          titleSize={18}
          sideButton='전체보기'
          buttonPress={() => router.push('/viewAll/16?title=천연기념물 전체보기')}
        />
        <HeritageList queryKey='natural' url='api/home-random-natural-list' />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
  },
  scrollContainer: {
    flex: 1,
  },
  titleContainer: {
    width: '100%',
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  title: {
    flexShrink: 1,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quest: {
    marginHorizontal: 20,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
});

export default Index;
