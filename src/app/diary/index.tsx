import React, { useMemo } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import DiaryCard from '../../components/diary/DiaryCard';
import { heritageKey } from '../../hooks/nearby/useThumbnails';
import { useVisits } from '../../hooks/visits/useVisits';
import { Visit } from '../../types';
import { formatVisitMonth, hasDiary } from '../../utils/visit';
import { t } from '../../i18n';

/** 방문 일기: 도장을 찍은 곳을 다녀온 달별로 모아 보고, 사진과 한 줄 글을 남긴다. */
const Diary = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { items, loaded } = useVisits();

  const sections = useMemo(() => {
    const months = new Map<string, Visit[]>();
    [...items]
      .sort((a, b) => b.visitedAt - a.visitedAt)
      .forEach((visit) => {
        const month = formatVisitMonth(visit.visitedAt);
        months.set(month, [...(months.get(month) ?? []), visit]);
      });
    return [...months].map(([title, data]) => ({ title, data }));
  }, [items]);
  const written = items.filter(hasDiary).length;

  let body: React.ReactNode;
  if (!loaded) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  } else if (items.length === 0) {
    body = (
      <View style={styles.center}>
        <Icon name="book-outline" size={44} color={theme.colors.grey3} />
        <Text style={[styles.emptyTitle, { color: theme.colors.black }]}>{t('첫 일기를 기다리고 있어요')}</Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          {t('다녀온 곳에서 방문 도장을 찍으면 사진과 한 줄 글을 남길 수 있어요.')}
        </Text>
        <Button containerStyle={styles.button} onPress={() => router.navigate('/nearby')}>
          {t('내 주변 국가유산 보기')}
        </Button>
      </View>
    );
  } else {
    body = (
      <SectionList
        sections={sections}
        keyExtractor={heritageKey}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={[styles.count, { color: theme.colors.grey0 }]}>
            {t('다녀온 {total}곳 중 {count}곳에 일기를 썼어요', { total: items.length, count: written })}
          </Text>
        }
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" style={[styles.month, { color: theme.colors.black }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <DiaryCard
            visit={item}
            onPress={() => router.push({ pathname: '/diary/[id]', params: { id: heritageKey(item) } })}
          />
        )}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <Stack.Screen options={{ title: t('방문 일기') }} />
      {body}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 14,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginTop: 18,
    borderRadius: 8,
  },
  list: {
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  count: {
    fontSize: 13,
    marginTop: 14,
    marginHorizontal: 4,
  },
  month: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 2,
    marginHorizontal: 4,
  },
});

export default Diary;
