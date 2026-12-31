import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import QuestBanner from './QuestBanner';
import { QUESTS } from '../../constants/quests';
import { useQuests } from '../../hooks/quests/useQuests';

const CARD_GAP = 12;
const SIDE = 20;
/** 옆에 카드가 더 있다는 것을 알 수 있게 다음 카드를 조금 보여주는 폭 */
const PEEK = 28;

/** 홈에서 가로로 넘겨 보는 이야기 속으로 카드. 하는 중인 것, 아직 안 한 것, 마친 것 순서로 놓는다. */
const QuestCards = () => {
  const { width } = useWindowDimensions();
  const { progress, done } = useQuests();
  const cardWidth = Math.min(420, width - SIDE * 2 - PEEK);
  const order = (id: string) => (progress[id] ? 0 : done[id] ? 2 : 1);
  const quests = [...QUESTS].sort((a, b) => order(a.id) - order(b.id));

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={cardWidth + CARD_GAP}
      snapToAlignment="start"
      contentContainerStyle={styles.content}
    >
      {quests.map((quest, index) => (
        <QuestBanner
          key={quest.id}
          quest={quest}
          style={[{ width: cardWidth }, index < quests.length - 1 && styles.gap]}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: SIDE,
  },
  gap: {
    marginRight: CARD_GAP,
  },
});

export default QuestCards;
