import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import StoryLinkRow from './StoryLinkRow';
import QuestBanner from '../quests/QuestBanner';
import HeritageRow, { openHeritageDetail } from '../common/HeritageRow';
import { questOfStory } from '../../constants/quests';
import { findStory, Story } from '../../constants/stories';
import { useThumbnails } from '../../hooks/nearby/useThumbnails';
import { useRoads } from '../../hooks/roads/useRoads';
import { useVisits } from '../../hooks/visits/useVisits';
import { RoadStop } from '../../types';
import { stopKey } from '../../utils/road';
import { t } from '../../i18n';

type Props = {
  story: Story;
  places: RoadStop[];
};

/** 이야기를 다 읽은 뒤: 이어지는 이야기, 나온 곳, 참고한 자료 */
const StoryEndPage = ({ story, places }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { loaded, saveRoad, getRoad } = useRoads();
  const { isVisited } = useVisits();
  const thumbnails = useThumbnails(story.places);
  const [savedId, setSavedId] = useState<string>();
  const saved = getRoad(savedId);
  const quest = questOfStory(story.id);

  const onPressRoad = () => {
    const road = saved ?? saveRoad({ title: story.title, stops: places });
    setSavedId(road.id);
    router.push({ pathname: '/roads/[id]', params: { id: road.id } });
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
    >
      {quest && (
        <>
          <Text style={[styles.heading, { color: theme.colors.black }]}>{t('주인공이 되어 보세요')}</Text>
          <QuestBanner quest={quest} style={styles.quest} />
        </>
      )}

      <Text style={[styles.heading, { color: theme.colors.black }]}>{t('이어지는 이야기')}</Text>
      <View style={[styles.links, { backgroundColor: theme.colors.background }]}>
        {story.links.map((link) => {
          const next = findStory(link.id);
          return next && <StoryLinkRow key={link.id} story={next} text={link.reason} />;
        })}
      </View>

      {places.length > 0 && (
        <>
          <Text style={[styles.heading, { color: theme.colors.black }]}>{t('이야기에 나온 곳')}</Text>
          {places.map((place) => (
            <HeritageRow
              key={stopKey(place)}
              item={place}
              imageUrl={thumbnails[stopKey(place)]}
              visited={isVisited(place)}
              onPress={() => openHeritageDetail(router, place)}
            />
          ))}
          <Button
            titleStyle={styles.buttonText}
            disabled={!loaded}
            onPress={onPressRoad}
            containerStyle={styles.button}
            buttonStyle={styles.buttonBody}
          >
            {saved ? t('담은 코스 보기') : t('내 코스로 담기')}
          </Button>
          {story.visitNote && (
            <Text lineBreakStrategyIOS="hangul-word" style={[styles.note, { color: theme.colors.grey0 }]}>
              {story.visitNote}
            </Text>
          )}
        </>
      )}

      <Text style={[styles.heading, { color: theme.colors.black }]}>{t('참고한 자료')}</Text>
      {story.sources.map((source) => (
        <Text
          key={source}
          lineBreakStrategyIOS="hangul-word"
          style={[styles.source, { color: theme.colors.grey0 }]}
        >{`· ${source}`}</Text>
      ))}
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.source, { color: theme.colors.grey0 }]}>
        {t('· 사진: 국가유산청')}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 4,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  quest: {
    marginHorizontal: 16,
  },
  links: {
    marginHorizontal: 16,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  button: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 10,
  },
  buttonBody: {
    paddingVertical: 13,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  note: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
    marginHorizontal: 20,
  },
  source: {
    fontSize: 12,
    lineHeight: 18,
    marginHorizontal: 20,
  },
});

export default StoryEndPage;
