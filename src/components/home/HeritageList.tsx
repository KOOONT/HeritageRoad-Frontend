import React, { useEffect } from 'react'
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { FlashList } from '@shopify/flash-list'
import { Skeleton, useTheme } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { HeritageItem } from '../../types'
import NetworkImage from '../common/NetworkImage'
import { prefetchImageUrls } from '../../utils/imagePrefetch'
import { formatRegion } from '../../utils/region'
import { pick } from '../../i18n';
import { itemName } from '../../i18n/heritage';

const HeritageList = ({queryKey, url}: {queryKey: string, url: string}) => {
  const { theme } = useTheme();
  const router = useRouter();
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const { isPending, isSuccess, data } = useQuery({
    queryKey: [{queryKey}],
    queryFn: async (): Promise<HeritageItem[]> => {
      const response = await fetch(`${apiBaseUrl}/${url}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
  })

  useEffect(() => {
    if (isSuccess) {
      prefetchImageUrls(data?.map((item) => item.imageUrl) ?? [], 8, 360);
    }
  }, [isSuccess, data]);

  const visibleData = data?.filter((item) => item.imageUrl) ?? [];

  const getDetail = (id: string, name: string, kdcd: string, ctcd: string, cityName: string, guName: string) => {
    //push to detail page
    router.push(`/details/${id}?name=${name}&kdcd=${kdcd}&ctcd=${ctcd}&cityName=${cityName}&guName=${guName}`);
  }

  if(isPending) return (
    <View style={styles.skeleton}>
      <Skeleton
        animation="pulse"
        width={160}
        height={160}
        style={{marginLeft: 20, marginRight: 10}}
      />
      <Skeleton
        animation="pulse"
        width={160}
        height={160}
        style={{marginRight: 10}}
      />
      <Skeleton
        animation="pulse"
        width={160}
        height={160}
      />
      <Skeleton
        animation="pulse"
        width={160}
        height={160}
      />
    </View>
  )

  const renderItem = ({ item }: { item: HeritageItem }) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      activeOpacity={0.8}
      onPress={() => getDetail(item.ccbaAsno, item.ccbaMnm1, item.ccbaKdcd, item.ccbaCtcd, item.ccbaCtcdNm, item.ccsiName)}
    >
      <NetworkImage uri={item.imageUrl} style={styles.image} proxyWidth={360} />
      <Text 
        numberOfLines={pick(1, 2)} ellipsizeMode="tail"
        maxFontSizeMultiplier={CARD_TEXT_SCALE}
        style={[styles.ccbaMnm1, {color: theme.colors.black}]}
      >
        {itemName(item)}
      </Text>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={CARD_TEXT_SCALE}
        style={[styles.ccbaCtcdNm, {color: theme.colors.grey0}]}
      >
        {formatRegion(item.ccbaCtcdNm, item.ccsiName)}
      </Text>
    </TouchableOpacity>
  );
  
  return (
    isSuccess && (
      <FlashList
        data={visibleData}
        extraData={theme} // 테마를 의존성으로 전달
        horizontal
        keyExtractor={(item) => item.ccbaAsno}
        estimatedItemSize={200}
        renderItem={renderItem}
        pagingEnabled
        snapToInterval={170}
        snapToAlignment='start' //스크롤뷰의 가운데 정렬
        decelerationRate="fast" // 빠른 스크롤 속도 설정
        showsHorizontalScrollIndicator={false} // 가로 스크롤바 숨김  
        contentContainerStyle={styles.listContainer} // 내부 컨테이너 스타일 설정
      /> 
    )
  )
}

/** 카드 높이가 정해져 있어서, 글자는 이만큼까지만 키운다. */
const CARD_TEXT_SCALE = 1.4;

const styles = StyleSheet.create({
  listContainer: {
    paddingHorizontal: 20
  },
  skeleton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemContainer: { 
    width: 160, 
    // 영어 이름은 길어서 두 줄까지 보여준다.
    height: pick(210, 246),
    marginRight: 10,
  },
  image: {
    width: 160,
    height: 160
  },
  ccbaMnm1: {
    fontSize: 14,
    marginTop: 5,
    fontWeight: 'bold',
    flexWrap: 'wrap'
  },
  ccbaCtcdNm: {
    fontSize: 12,
    marginTop: 2
  },
});

export default HeritageList
