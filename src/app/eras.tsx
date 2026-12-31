import React, { useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTheme } from '@rneui/themed';
import { FlashList } from '@shopify/flash-list';
import Icon from 'react-native-vector-icons/Ionicons';

import Chip from '../components/common/Chip';
import { KIND_COLORS } from '../components/common/HeritageRow';
import ResultItem from '../components/search/ResultItem';
import { ERAS, ERA_KINDS, Era, findEra } from '../constants/eras';
import { HeritageAll, HeritageItem } from '../types';
import { pick, t } from '../i18n';

const PAGE_SIZE = 10;
const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

/** 시대별 둘러보기: 시대를 고르고, 그 시대의 국보·보물·사적을 본다. */
const Eras = () => {
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ era?: string }>();
  const listRef = useRef<FlashList<HeritageItem>>(null);

  const [era, setEra] = useState<Era>(() => findEra(params.era));
  const [period, setPeriod] = useState(era.periods[0].code);
  const [kind, setKind] = useState(era.defaultKind);

  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['eraBrowse', period, kind],
    queryFn: async ({ pageParam }): Promise<HeritageAll> => {
      const query = new URLSearchParams({ era: period, kind, page: String(pageParam), size: String(PAGE_SIZE) });
      const response = await fetch(`${apiBaseUrl}/api/heritage-search?${query.toString()}`);
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      allPages.length < Math.ceil(lastPage.totalCnt / PAGE_SIZE) ? allPages.length + 1 : undefined,
  });

  const items = data?.pages.flatMap((page) => page.heritageItems) ?? [];
  const total = data?.pages[0]?.totalCnt;
  const kindLabel = ERA_KINDS.find((item) => item.code === kind)?.label ?? '';
  // 받침에 맞춰 '국보나 보물을', '보물이나 사적을'처럼 쓴다. (국보만 받침이 없다)
  const [first, second] = ERA_KINDS.filter((item) => item.code !== kind).map((item) => item.label);
  const isTreasure = (label: string) => label === ERA_KINDS[0].label;
  const otherKinds = t('{first}{or} {second}{object}', {
    first,
    or: pick(isTreasure(first) ? '나' : '이나', ''),
    second,
    object: pick(isTreasure(second) ? '를' : '을', ''),
  });
  const periodLabel = era.periods.length > 1 ? era.periods.find((item) => item.code === period)?.label : era.name;

  const scrollTop = () => listRef.current?.scrollToOffset({ offset: 0, animated: false });

  const chooseEra = (next: Era) => {
    if (next.id === era.id) return;
    setEra(next);
    setPeriod(next.periods[0].code);
    setKind(next.defaultKind);
    scrollTop();
  };
  const choosePeriod = (code: string) => {
    setPeriod(code);
    scrollTop();
  };
  const chooseKind = (code: string) => {
    setKind(code);
    scrollTop();
  };

  const header = (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.eraTabs}
        style={styles.eraTabsScroll}
      >
        {ERAS.map((item) => (
          <Chip key={item.id} label={item.short} selected={item.id === era.id} onPress={() => chooseEra(item)} />
        ))}
      </ScrollView>

      <View style={[styles.intro, { backgroundColor: theme.colors.grey5 }]}>
        <View style={[styles.introBand, { backgroundColor: era.color }]} />
        <Text style={[styles.eraName, { color: theme.colors.black }]}>{era.name}</Text>
        <Text style={[styles.eraYears, { color: theme.colors.black }]}>{era.years}</Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.eraSummary, { color: theme.colors.grey0 }]}>
          {era.summary}
        </Text>
      </View>

      {era.periods.length > 1 && (
        <View style={styles.chips}>
          {era.periods.map((item) => (
            <Chip
              key={item.code}
              label={item.label}
              selected={item.code === period}
              onPress={() => choosePeriod(item.code)}
            />
          ))}
        </View>
      )}
      <View style={styles.chips}>
        {ERA_KINDS.map((item) => (
          <Chip
            key={item.code}
            label={item.label}
            dotColor={KIND_COLORS[item.code]}
            selected={item.code === kind}
            onPress={() => chooseKind(item.code)}
          />
        ))}
      </View>

      <Text style={[styles.count, { color: theme.colors.grey0 }]}>
        {total === undefined
          ? ' '
          : t('{period} {kind} {count}건', {
              period: periodLabel ?? '',
              kind: kindLabel,
              count: total.toLocaleString(),
            })}
      </Text>
    </View>
  );

  let empty: React.ReactElement;
  if (isLoading) {
    empty = <ActivityIndicator style={styles.state} color={theme.colors.primary} />;
  } else if (isError) {
    empty = (
      <View style={styles.state}>
        <Text style={[styles.stateText, { color: theme.colors.grey0 }]}>{t('목록을 불러오지 못했어요.')}</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => refetch()} style={styles.retry}>
          <Icon name="refresh" size={16} color={theme.colors.primary} />
          <Text style={[styles.retryText, { color: theme.colors.primary }]}>{t('다시 시도')}</Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    empty = (
      <View style={styles.state}>
        <Text style={[styles.stateText, { color: theme.colors.grey0 }]}>
          {t('{period} {kind}{topic} 목록에 없어요.\n{others} 골라 보세요.', {
            period: periodLabel ?? '',
            kind: kindLabel,
            topic: pick(isTreasure(kindLabel) ? '는' : '은', ''),
            others: otherKinds,
          })}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlashList
        ref={listRef}
        data={items}
        keyExtractor={(item) => `${item.ccbaKdcd}-${item.ccbaAsno}-${item.ccbaCtcd}`}
        renderItem={({ item }) => <ResultItem item={item} showCode={false} />}
        estimatedItemSize={100}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          isFetchingNextPage ? <ActivityIndicator style={styles.footer} color={theme.colors.primary} /> : null
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.content}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  eraTabsScroll: {
    marginHorizontal: -16,
  },
  eraTabs: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  intro: {
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
    marginTop: 6,
    marginBottom: 14,
  },
  introBand: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 4,
  },
  eraName: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  eraYears: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  eraSummary: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  count: {
    fontSize: 13,
    marginTop: 6,
    marginBottom: 14,
  },
  state: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  stateText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 8,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  footer: {
    paddingVertical: 16,
  },
});

export default Eras;
