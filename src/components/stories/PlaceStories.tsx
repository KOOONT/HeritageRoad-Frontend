import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '@rneui/themed';

import StoryLinkRow from './StoryLinkRow';
import { storiesOfPlace } from '../../constants/stories';
import { t } from '../../i18n';

/** 이 국가유산이 나오는 숨은 이야기. 없으면 아무것도 보여주지 않는다. */
const PlaceStories = ({ placeId, style }: { placeId: string; style?: StyleProp<ViewStyle> }) => {
  const { theme } = useTheme();
  const stories = storiesOfPlace(placeId);
  if (stories.length === 0) return null;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.background }, style]}>
      <Text style={[styles.heading, { color: theme.colors.black }]}>{t('여기 얽힌 이야기')}</Text>
      {stories.map((story) => (
        <StoryLinkRow key={story.id} story={story} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 10,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
});

export default PlaceStories;
