import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import Chip from '../common/Chip';
import { KIND_COLORS } from '../common/HeritageRow';
import TitleContainer from '../common/TitleContainer';
import HeritageList from './HeritageList';
import { HERITAGE_KINDS } from '../../constants/regions';
import { pick, t } from '../../i18n';

const LISTS: Record<string, { queryKey: string; url: string }> = {
  '11': { queryKey: 'national', url: 'api/home-random-heritage-list' },
  '12': { queryKey: 'treasure', url: 'api/home-random-treasure-list' },
  '13': { queryKey: 'historic', url: 'api/home-random-historic-list' },
  '15': { queryKey: 'scenic', url: 'api/home-random-scenic-list' },
  '16': { queryKey: 'natural', url: 'api/home-random-natural-list' },
};

/** 종류를 고르면 그 종류의 추천 목록 하나만 보여준다. */
const KindPicks = () => {
  const router = useRouter();
  const [kind, setKind] = useState(HERITAGE_KINDS[0]);
  const list = LISTS[kind.code];

  return (
    <>
      <TitleContainer
        title={t('종류별 추천')}
        titleSize={18}
        sideButton={t('{label} 전체보기', { label: kind.label })}
        buttonPress={() =>
          router.push({
            pathname: '/viewAll/[kdcd]',
            params: { kdcd: kind.code, title: t('{label} 전체보기', { label: kind.label }) },
          })
        }
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {HERITAGE_KINDS.map((item) => (
          <Chip
            key={item.code}
            label={item.label}
            dotColor={KIND_COLORS[item.code]}
            selected={item.code === kind.code}
            onPress={() => setKind(item)}
          />
        ))}
      </ScrollView>
      <View style={styles.list}>
        <HeritageList key={list.queryKey} queryKey={list.queryKey} url={list.url} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  chips: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  // 종류를 바꿔도 아래 내용이 움직이지 않게 목록의 높이를 잡아 둔다.
  list: {
    minHeight: pick(210, 246),
  },
});

export default KindPicks;
