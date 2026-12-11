//home
import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';
import TodayRoad from '../components/home/TodayRoad';
import TitleContainer from '../components/common/TitleContainer';
import HeritageList from '../components/home/HeritageList';
import CuratedRoadCards from '../components/roads/CuratedRoadCards';

const Index = () => {
  const router = useRouter();
  const { theme } = useTheme();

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
          <Text style={[styles.title, {color: theme.colors.black, fontSize: 20}]}>오늘의 로드</Text>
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
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.85}
          onPress={() => router.push('/nearby')}
          style={[styles.nearbyCard, { backgroundColor: theme.colors.background }]}
        >
          <View style={[styles.nearbyIcon, { backgroundColor: theme.colors.primary }]}>
            <Icon name="navigate" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.nearbyBody}>
            <Text style={[styles.nearbyTitle, { color: theme.colors.black }]}>내 주변 국가유산</Text>
            <Text style={[styles.nearbyText, { color: theme.colors.grey0 }]}>가까운 국보·보물·사적을 거리순으로 찾아보세요</Text>
          </View>
          <Icon name="chevron-forward" size={20} color={theme.colors.grey3} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.85}
          onPress={() => router.push('/roads')}
          style={[styles.nearbyCard, styles.roadCard, { backgroundColor: theme.colors.background }]}
        >
          <View style={[styles.nearbyIcon, { backgroundColor: '#C8102E' }]}>
            <Icon name="trail-sign" size={19} color="#FFFFFF" />
          </View>
          <View style={styles.nearbyBody}>
            <Text style={[styles.nearbyTitle, { color: theme.colors.black }]}>나만의 국보로드</Text>
            <Text style={[styles.nearbyText, { color: theme.colors.grey0 }]}>가고 싶은 곳을 코스로 묶어 공유해 보세요</Text>
          </View>
          <Icon name="chevron-forward" size={20} color={theme.colors.grey3} />
        </TouchableOpacity>
        <TitleContainer title='추천 국보로드' titleSize={18} />
        <CuratedRoadCards />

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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  scrollContainer: {
    flex: 1,
    minWidth: 160, 
    minHeight: 210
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
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roadCard: {
    marginTop: 10,
  },
  nearbyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
  },
  nearbyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyBody: {
    flex: 1,
    marginHorizontal: 12,
  },
  nearbyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  nearbyText: {
    fontSize: 13,
    marginTop: 2,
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
