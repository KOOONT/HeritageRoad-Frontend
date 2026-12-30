import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import ScreenTitle from '../../components/common/ScreenTitle';
import TitleContainer from '../../components/common/TitleContainer';
import EraCards from '../../components/home/EraCards';
import KindPicks from '../../components/home/KindPicks';
import CuratedRoadCards from '../../components/roads/CuratedRoadCards';

/** 둘러보기: 이름으로 찾거나 종류·시대·코스로 골라 본다. */
const Explore = () => {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
    >
      <ScreenTitle title="둘러보기" />
      <TouchableOpacity
        accessibilityRole="search"
        accessibilityLabel="국가유산 검색"
        activeOpacity={0.8}
        onPress={() => router.push('/search')}
        style={[styles.search, { backgroundColor: theme.colors.background }]}
      >
        <Icon name="search" size={20} color={theme.colors.grey0} />
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.searchText, { color: theme.colors.grey0 }]}>
          국가유산 이름으로 찾기
        </Text>
      </TouchableOpacity>
      <KindPicks />
      <TitleContainer title="추천 국보로드" titleSize={18} />
      <CuratedRoadCards />
      <TitleContainer title="시대별 둘러보기" titleSize={18} />
      <EraCards />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 20,
    paddingBottom: 32,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderRadius: 12,
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 10,
  },
});

export default Explore;
