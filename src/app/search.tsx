import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import { useTheme, SearchBar } from '@rneui/themed';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import Icon from 'react-native-vector-icons/Ionicons';

import { selectSearchData } from '../redux/selectors/searchSelectors';
import { HeritageAll, HeritageItem } from '../types';

import HistoryList from '../components/search/HistoryList';
import Recommend from '../components/search/Recommend';
import SearchResultList from '../components/search/SearchResultList';
import useSearchHistory from '../hooks/search/useSearchHistory';
import useDebounce from '../hooks/search/useDebounce';
import { useThumbnailMap } from '../hooks/nearby/useThumbnails';
import { searchEnglish, searchesInApp } from '../utils/heritageSearch';
import Chip from '../components/common/Chip';
import { PROVINCES, Province, splitProvince } from '../constants/regions';
import { t, translate } from '../i18n';

const itemKey = (item: HeritageItem) => `${item.ccbaKdcd}-${item.ccbaAsno}-${item.ccbaCtcd}`;

const Search = () => {
  const { theme } = useTheme();
  const router = useRouter();
  
  const queryClient = useQueryClient(); // queryClient에 접근
  
  const { addSearchTerm } = useSearchHistory();
  const { searchHistory } = useSelector(selectSearchData);            

  const pageUnit = 10;
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const [searchQuery, setSearchQuery] = useState(''); // 검색어 상태
  const [chipRegion, setChipRegion] = useState<Province | null>(null); // 칩으로 고른 시도
  const debouncedQuery = useDebounce(searchQuery, 500); // 디바운스 적용

  // '경북 석탑'처럼 검색어에 시도 이름이 있으면 그 지역으로 거르고, 나머지 낱말로 이름을 찾는다.
  const { province: typedRegion, keyword } = splitProvince(debouncedQuery);
  const region = typedRegion ?? chipRegion;
  const hasSearch = Boolean(keyword || region);

  const { isLoading, isError, isSuccess, data, fetchNextPage, isFetchingNextPage, refetch } = useInfiniteQuery({
    queryKey: ['heritageSearch', keyword, region?.code ?? ''],
    queryFn: async ({ pageParam = 1 }): Promise<HeritageAll> => {
      if (!hasSearch) return { totalCnt: 0, heritageItems: [] }; // 검색어도 지역도 없으면 빈 결과를 반환

      if (searchesInApp(keyword)) {
        const found = searchEnglish(keyword, region?.codes);
        return { totalCnt: found.length, heritageItems: found.slice((pageParam - 1) * pageUnit, pageParam * pageUnit) };
      }

      const params = new URLSearchParams({ page: String(pageParam), size: String(pageUnit) });
      if (keyword) params.set('q', keyword);
      if (region) params.set('region', region.code);
      const response = await fetch(`${apiBaseUrl}/api/heritage-search?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    enabled: hasSearch, // 검색어나 지역이 있을 때만 요청
    getNextPageParam: (lastPage, allPages) => {
      if (allPages.length < Math.ceil(lastPage.totalCnt / pageUnit)) {
        return allPages.length + 1; // 다음 페이지 번호
      } else {
        return undefined; // 더 이상 페이지가 없으면 undefined 반환
      }
    },
    initialPageParam: 1
  });
  
  // 앱 안에서 찾은 결과에는 사진 주소가 없어서 따로 받아 온다.
  const items = data?.pages.flatMap((page) => page.heritageItems) ?? [];
  const thumbnailOf = useThumbnailMap(items.filter((item) => !item.imageUrl).map(itemKey));
  const results = items.map((item) => (item.imageUrl ? item : { ...item, imageUrl: thumbnailOf(itemKey(item)) ?? '' }));

  // 스크롤이 끝에 도달했을 때 호출되는 함수
  const handleLoadMore = () => {
    if (isSuccess && data) {
      // 다음 페이지를 요청하는 로직
      fetchNextPage();
    }
  };
  const handleBack = () => {
    if (searchQuery || chipRegion) {
      setSearchQuery('');
      setChipRegion(null);
    }else{
      router.back(); //뒤로가기
    }
  }
  // debouncedQuery가 변경될 때마다 refetch 호출
  useEffect(() => {
    if (debouncedQuery) {
      addSearchTerm(debouncedQuery);
      refetch();
    }
  }, [debouncedQuery, refetch]);

  // 에러 발생 시 모든 요청 중지
  useEffect(() => {
    if (isError) {
      queryClient.cancelQueries(); // 모든 쿼리 중지
    }
  }, [isError]);

  // onChangeText 함수
  const handleChangeText = (query: string) => {
    setSearchQuery(query); // 입력된 텍스트를 searchQuery로 설정
  };
  const handleSubmitEditing = () => {
    setSearchQuery(searchQuery);
  };
  const requerySearch = (query: string) => {
    setSearchQuery(query);
  }
  // 칩을 누르면 검색어에 적힌 시도 이름은 지우고 칩 지역으로 바꾼다. 같은 칩을 다시 누르면 지역 선택을 끈다.
  const chooseRegion = (next: Province | null) => {
    const typed = splitProvince(searchQuery);
    if (typed.province) setSearchQuery(typed.keyword);
    setChipRegion(next && region?.code === next.code ? null : next);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/** 검색창 */}
      <View style={styles.barContainer}>
        {/* 화살표 아이콘과 SearchBar를 함께 배치 */}
        <TouchableOpacity onPress={handleBack}>
          <Icon name="chevron-back" size={24} color={theme.colors.black}/>
        </TouchableOpacity>
        
        <SearchBar
          placeholder={t('지역, 국가유산을 검색해주세요.')}
          onChangeText={handleChangeText}
          value={searchQuery}
          lightTheme={theme.mode === "light"}
          showLoading={false}
          searchIcon={{color: theme.colors.black, size: 20}}
          inputStyle={{color: theme.colors.black, fontSize: 15}}
          inputContainerStyle={{backgroundColor: theme.colors.searchBg, marginHorizontal: 10, paddingLeft: 5}}
          containerStyle={{flex: 1, backgroundColor: theme.colors.background, borderColor: theme.colors.background}}
          onSubmitEditing={handleSubmitEditing}
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.regionScroll}
        contentContainerStyle={styles.regionRow}
        keyboardShouldPersistTaps="handled"
      >
        <Chip label={t('전국')} selected={!region} onPress={() => chooseRegion(null)} />
        {PROVINCES.map((item) => (
          <Chip key={item.code} label={translate(item.name)} selected={region?.code === item.code} onPress={() => chooseRegion(item)} />
        ))}
      </ScrollView>
      {searchQuery || chipRegion ? (
        <SearchResultList 
          isLoading={isLoading} 
          isError={isError} 
          isSuccess={isSuccess} 
          data={results}
          handleLoadMore={handleLoadMore}
          isFetchingNextPage={isFetchingNextPage}
        />
      ) : (
        <>
          {searchHistory.length > 0 && <HistoryList requerySearch={requerySearch}/>}
          <Recommend requerySearch={requerySearch}/>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
  },
  regionScroll: {
    flexGrow: 0,
    width: '100%',
  },
  regionRow: {
    paddingHorizontal: 12,
    paddingTop: 2,
    paddingBottom: 4,
  },
  barContainer: {
    flexDirection: 'row', // 아이콘과 검색창이 나란히 배치되도록 설정
    alignItems: 'center',
    marginLeft: 10
  },
});

export default Search;
