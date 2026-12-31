import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';

import ScreenTitle from '../../components/common/ScreenTitle';
import MenuCard from '../../components/home/MenuCard';
import { useRoads } from '../../hooks/roads/useRoads';
import { useSaved } from '../../hooks/saved/useSaved';
import { useVisits } from '../../hooks/visits/useVisits';
import { t } from '../../i18n';

/** 내 기록: 다녀온 곳, 저장한 곳, 만든 코스 */
const My = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { items: visits } = useVisits();
  const { items: saved } = useSaved();
  const { items: roads } = useRoads();

  return (
    <ScrollView style={{ backgroundColor: theme.colors.grey5 }} contentContainerStyle={styles.content}>
      <ScreenTitle title={t('내 기록')} />
      <MenuCard
        icon="ribbon"
        color="#B7791F"
        title={t('국보 도장첩')}
        text={
          visits.length > 0
            ? t('지금까지 {count}곳을 다녀왔어요', { count: visits.length })
            : t('다녀온 곳에서 방문 도장을 모아 보세요')
        }
        onPress={() => router.push('/stamps')}
      />
      <MenuCard
        icon="map"
        color="#0B609D"
        title={t('방문 지도')}
        text={visits.length > 0 ? t('다녀온 시도가 색으로 채워졌어요') : t('다녀온 시도를 색으로 채워 보세요')}
        onPress={() => router.push('/visit-map')}
      />
      <MenuCard
        icon="heart"
        color="#D6336C"
        title={t('저장한 국가유산')}
        text={
          saved.length > 0
            ? t('{count}곳을 저장했어요', { count: saved.length })
            : t('마음에 드는 곳에서 ♡를 눌러 보세요')
        }
        onPress={() => router.push('/saved')}
      />
      <MenuCard
        icon="trail-sign"
        color="#C8102E"
        title={t('나만의 국보로드')}
        text={
          roads.length > 0
            ? t('코스 {count}개를 만들었어요', { count: roads.length })
            : t('가고 싶은 곳을 코스로 묶어 공유해 보세요')
        }
        onPress={() => router.push('/roads')}
      />
      <MenuCard
        icon="information"
        color="#5F6B7A"
        title={t('앱 정보')}
        text={t('데이터 출처와 개인정보 처리방침')}
        onPress={() => router.push('/info')}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 20,
    paddingBottom: 32,
  },
});

export default My;
