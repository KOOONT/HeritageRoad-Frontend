import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { findLookalike, Lookalike, LOOKALIKES } from '../../constants/lookalikes';
import { isEnglish, t } from '../../i18n';
import { pairOf } from '../../utils/lookalike';
import HeritagePicture from '../profile/HeritagePicture';

/** 친구의 닮은꼴을 골라 둘이 어떤 사이인지 본다. 고른 것은 저장하지 않는다. 결과가 그려지면 그 위치를 onShow로 알려준다. */
const PairPicker = ({ mine, onShow }: { mine: Lookalike; onShow: (y: number) => void }) => {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const [friendId, setFriendId] = useState<string>();
  const friend = findLookalike(friendId);
  const pair = friend && pairOf(mine, friend);

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.guide, { color: theme.colors.grey0 }]}>
        {t('친구의 닮은꼴 국보를 골라 보세요.')}
      </Text>
      <View style={styles.pictures}>
        {LOOKALIKES.map(({ id, name, picture }) => {
          const selected = id === friendId;
          return (
            <TouchableOpacity
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              activeOpacity={0.8}
              onPress={() => setFriendId(id)}
              style={[styles.picture, (isEnglish || fontScale > 1.05) && styles.wide]}
            >
              <View style={[styles.ring, { borderColor: selected ? theme.colors.primary : 'transparent' }]}>
                <View style={styles.circle}>
                  <HeritagePicture id={picture} size={54} />
                </View>
              </View>
              <Text
                numberOfLines={3}
                maxFontSizeMultiplier={1.2}
                lineBreakStrategyIOS="hangul-word"
                style={[styles.name, { color: selected ? theme.colors.primary : theme.colors.grey0 }]}
              >
                {name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {friend && pair && (
        <View
          accessibilityLiveRegion="polite"
          onLayout={(event) => onShow(event.nativeEvent.layout.y)}
          style={[styles.result, { backgroundColor: theme.colors.grey5 }]}
        >
          <Text style={[styles.names, { color: theme.colors.primary }]}>{`${mine.name} × ${friend.name}`}</Text>
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.title, { color: theme.colors.black }]}>
            {pair.title}
          </Text>
          {pair.texts.map((text) => (
            <View key={text} style={styles.row}>
              <Icon name="heart" size={14} color="#C2417C" style={styles.bullet} />
              <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.black }]}>
                {text}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    borderRadius: 14,
    padding: 16,
  },
  guide: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  pictures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  picture: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: 6,
  },
  /** 이름이 긴 영어이거나 글자가 커지면 한 줄에 세 개씩 놓아 이름이 끊기지 않게 한다. */
  wide: {
    width: '33.33%',
  },
  ring: {
    padding: 2,
    borderWidth: 3,
    borderRadius: 32,
  },
  circle: {
    borderRadius: 27,
    overflow: 'hidden',
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  result: {
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  names: {
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '800',
    marginTop: 4,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    marginTop: 8,
  },
  bullet: {
    marginTop: 4,
    marginRight: 8,
  },
  text: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
});

export default PairPicker;
