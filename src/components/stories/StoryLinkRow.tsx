import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../common/NetworkImage';
import { Story } from '../../constants/stories';
import { t } from '../../i18n';

type Props = {
  story: Story;
  /** 제목 아래 설명. 없으면 주인공을 보여준다. */
  text?: string;
};

/** 이야기 한 편으로 들어가는 줄 */
const StoryLinkRow = ({ story, text }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={t('숨은 이야기, {title}', { title: story.title })}
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/stories/[id]', params: { id: story.id } })}
      style={styles.row}
    >
      <NetworkImage uri={story.cover} proxyWidth={360} style={styles.image} />
      <View style={styles.body}>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.title, { color: theme.colors.black }]}>
          {story.title}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
          {text ?? story.who}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color={theme.colors.grey3} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  body: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  text: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
});

export default StoryLinkRow;
