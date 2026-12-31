import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import { LinearGradient } from 'expo-linear-gradient';
import PagerView from 'react-native-pager-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../../components/common/NetworkImage';
import TextSizeControl from '../../components/details/TextSizeControl';
import StoryEndPage from '../../components/stories/StoryEndPage';
import StoryScenePage from '../../components/stories/StoryScenePage';
import { findStory, Story } from '../../constants/stories';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { useTextScale } from '../../hooks/settings/useTextScale';
import { resolveStops, stopKey } from '../../utils/road';
import { t } from '../../i18n';

/** 이야기 한 편을 첫 장, 장면들, 마지막 장 순서로 옆으로 넘겨 읽는다. */
const StoryReader = ({ story }: { story: Story }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { textScale } = useTextScale();
  const { data: locations } = useHeritageLocations();
  const pager = useRef<PagerView>(null);
  const [page, setPage] = useState(0);
  const places = useMemo(() => resolveStops(story.places.join(','), locations?.items), [story, locations]);

  const lastPage = story.scenes.length + 1;
  const isScene = page > 0 && page < lastPage;
  const nextLabel = page === 0 ? t('이야기 시작하기') : page === lastPage - 1 ? t('이야기 마치기') : t('다음');

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ headerRight: () => (isScene ? <TextSizeControl /> : null) }} />
      <View
        accessible
        accessibilityLabel={t('전체 {lastPage}쪽 중 {page}쪽', { lastPage: lastPage + 1, page: page + 1 })}
        style={[styles.progress, { backgroundColor: theme.colors.background }]}
      >
        {Array.from({ length: lastPage + 1 }, (_, index) => (
          <View
            key={index}
            style={[styles.segment, { backgroundColor: index <= page ? theme.colors.primary : theme.colors.grey4 }]}
          />
        ))}
      </View>

      <PagerView
        ref={pager}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(event) => setPage(event.nativeEvent.position)}
      >
        <View key="cover" style={styles.page}>
          <NetworkImage uri={story.cover} proxyWidth={900} style={styles.cover}>
            <LinearGradient
              colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0.9)']}
              locations={[0, 0.45, 1]}
              style={styles.shade}
            />
            <View style={styles.coverBody}>
              <Text style={styles.who}>{story.who}</Text>
              <Text accessibilityRole="header" lineBreakStrategyIOS="hangul-word" style={styles.title}>
                {story.title}
              </Text>
              <Text
                lineBreakStrategyIOS="hangul-word"
                style={[styles.hook, { fontSize: 17 * textScale, lineHeight: 28 * textScale }]}
              >
                {story.hook}
              </Text>
            </View>
          </NetworkImage>
        </View>
        {story.scenes.map((scene) => (
          <View key={scene.title} style={styles.page}>
            <StoryScenePage
              scene={scene}
              place={places.find((place) => stopKey(place) === scene.place)}
              textScale={textScale}
            />
          </View>
        ))}
        <View key="end" style={styles.page}>
          <StoryEndPage story={story} places={places} />
        </View>
      </PagerView>

      <View
        style={[
          styles.footer,
          {
            borderTopColor: theme.colors.grey4,
            backgroundColor: theme.colors.background,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        {page > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('이전')}
            activeOpacity={0.7}
            onPress={() => pager.current?.setPage(page - 1)}
            style={[styles.back, { borderColor: theme.colors.grey3 }]}
          >
            <Icon name="chevron-back" size={22} color={theme.colors.black} />
          </TouchableOpacity>
        )}
        <Button
          onPress={() => (page === lastPage ? router.back() : pager.current?.setPage(page + 1))}
          containerStyle={styles.next}
          buttonStyle={styles.nextBody}
          titleStyle={styles.nextText}
        >
          {page === lastPage ? t('닫기') : nextLabel}
        </Button>
      </View>
    </View>
  );
};

const StoryScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const story = findStory(id);

  // 읽는 중에 링크로 다른 이야기가 열리면 같은 화면에서 id만 바뀐다. 첫 장부터 다시 시작하도록 새로 그린다.
  if (story) return <StoryReader key={story.id} story={story} />;

  return (
    <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
      <Text style={[styles.message, { color: theme.colors.black }]}>{t('이야기를 찾을 수 없어요.')}</Text>
      <Button type="clear" onPress={() => router.navigate('/')}>
        {t('홈으로')}
      </Button>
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
  message: {
    fontSize: 16,
    marginBottom: 8,
  },
  progress: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    marginHorizontal: 2,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  cover: {
    flex: 1,
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
  },
  coverBody: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 32,
  },
  who: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    lineHeight: 40,
    fontWeight: '800',
    marginTop: 6,
  },
  hook: {
    color: '#FFFFFF',
    marginTop: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  back: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  next: {
    flex: 1,
    borderRadius: 10,
  },
  nextBody: {
    minHeight: 48,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default StoryScreen;
