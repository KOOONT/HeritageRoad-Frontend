import React, { useEffect } from 'react'
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { FlashList } from '@shopify/flash-list'
import { Skeleton, useTheme } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { HeritageItem } from '../../types'
import NetworkImage from '../common/NetworkImage'
import { prefetchImageUrls } from '../../utils/imagePrefetch'
import { pick, translate } from '../../i18n';
import { itemName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

/** 홈 첫 화면에 오늘 할 일과 이야기까지 보이도록 정한 높이 */
const CARD_HEIGHT = 260;

const TodayRoad = () => {
  const { theme } = useTheme();

  const router = useRouter();
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const { isPending, isSuccess, error, data } = useQuery({
    queryKey: ['todayRoad'],
    queryFn: async (): Promise<HeritageItem[]> => {
      const response = await fetch(`${apiBaseUrl}/api/heritage-tourist-popular-heritage`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
  })

  const getDetail = (id: string, name: string, kdcd: string, ctcd: string, cityName: string, guName: string) => {
    //push to detail page
    router.push(`/details/${id}?name=${name}&kdcd=${kdcd}&ctcd=${ctcd}&cityName=${cityName}&guName=${guName}`);
  }

  const validData = data?.filter((item) => (
    item.ccbaAsno && item.ccbaMnm1 && item.ccbaKdcd && item.ccbaCtcd
  )) ?? [];

  useEffect(() => {
    if (isSuccess) {
      prefetchImageUrls(validData.map((item) => item.imageUrl), 6, 640);
    }
  }, [isSuccess, data]);

  if(isPending) return (
    <View style={styles.skeleton}>
      <Skeleton
        animation="pulse"
        width={250}
        height={CARD_HEIGHT}
        style={{marginLeft: 20, marginRight: 10}}
      />
      <Skeleton
        animation="pulse"
        width={250}
        height={CARD_HEIGHT}
        style={{marginRight: 10}}
      />
      <Skeleton
        animation="pulse"
        width={250}
        height={CARD_HEIGHT}
      />
    </View>
  )

  const renderItem = ({ item }: { item: HeritageItem }) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      activeOpacity={0.8}
      onPress={() => getDetail(item.ccbaAsno, item.ccbaMnm1, item.ccbaKdcd, item.ccbaCtcd, item.ccbaCtcdNm, item.ccsiName)}
    >
      <View style={styles.imageContainer}>
        <NetworkImage uri={item.imageUrl} style={styles.image} proxyWidth={640}>
          <View style={styles.overlay}>
            <Text
              style={styles.ccbaMnm1}
              numberOfLines={2}
              ellipsizeMode="tail"
              lineBreakStrategyIOS="hangul-word"
              maxFontSizeMultiplier={1.6}
            >
              {itemName(item)}
            </Text>
            <Text style={styles.ccbaCtcdNm} numberOfLines={2} maxFontSizeMultiplier={1.6}>
              {formatRegion(item.ccbaCtcdNm, item.ccsiName)}
              {translate(item.ccmaName) ? `${pick('·', ' · ')}${translate(item.ccmaName)}` : ''}
            </Text>
          </View>
        </NetworkImage>
      </View>
    </TouchableOpacity>
  );
  
  return (
    isSuccess && validData.length > 0 && (
      <View style={styles.flashContainer}>
        <FlashList
          data={validData}
          extraData={theme} // 테마를 의존성으로 전달
          horizontal
          keyExtractor={(item) => item.ccbaAsno}
          estimatedItemSize={200}
          renderItem={renderItem}
          pagingEnabled
          snapToInterval={260}
          snapToAlignment='start'
          decelerationRate="fast" // 빠른 스크롤 속도 설정
          showsHorizontalScrollIndicator={false} // 가로 스크롤바 숨김  
          contentContainerStyle={styles.listContainer} // 내부 컨테이너 스타일 설정
        /> 
      </View>
    )
  )
}

const styles = StyleSheet.create({
  flashContainer: {
    flex: 1,
    width: '100%',
    minWidth: 250,
    height: CARD_HEIGHT
  },
  listContainer: {
    paddingHorizontal: 20
  },
  skeleton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemContainer: { 
    width: 250, 
    height: CARD_HEIGHT,
    marginRight: 10,
  },
  imageContainer: {
    position: 'relative',
    width: 250,
    height: CARD_HEIGHT
  },
  image: {
    width: 250,
    height: CARD_HEIGHT
  },
  // 이름과 지역을 아래에서부터 차례로 쌓는다. 글자가 커져도 두 줄이 겹치지 않는다.
  overlay: {
    ...StyleSheet.absoluteFillObject, // 이미지 전체를 덮는 오버레이
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
    paddingHorizontal: 10,
    paddingBottom: 15,
  },
  ccbaMnm1: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  ccbaCtcdNm: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
});

export default TodayRoad
