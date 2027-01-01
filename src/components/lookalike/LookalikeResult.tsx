import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';

import { Lookalike } from '../../constants/lookalikes';
import { useChoosePicture } from '../../hooks/profile/useChoosePicture';
import { useProfile } from '../../hooks/profile/useProfile';
import { shareImage } from '../../utils/shareImage';
import { t } from '../../i18n';
import HeritageRow, { openHeritageDetail } from '../common/HeritageRow';
import HeritagePicture from '../profile/HeritagePicture';
import PairPicker from './PairPicker';

type Props = {
  mine: Lookalike;
  onRetry: () => void;
};

/** 닮은꼴 국보 결과. 맨 위 카드만 이미지로 공유한다. 사진 대신 직접 그린 그림을 쓴다. */
const LookalikeResult = ({ mine, onRetry }: Props) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { profile } = useProfile();
  const choosePicture = useChoosePicture();
  const scrollRef = useRef<ScrollView>(null);
  const pickerY = useRef(0);
  const cardRef = useRef<View>(null);
  const [sharing, setSharing] = useState(false);
  const isMyPicture = !profile.photo && profile.picture === mine.picture;

  /** 친구를 고르면 결과의 첫 줄부터 보이게 내려간다. 아래에 남은 화면이 짧으면 끝까지만 내려간다. */
  const showPair = (y: number) => scrollRef.current?.scrollTo({ y: pickerY.current + y - 24, animated: true });

  const share = async () => {
    setSharing(true);
    await shareImage(cardRef, 'heritage-road-lookalike', t('닮은꼴 국보 공유'));
    setSharing(false);
  };

  return (
    <ScrollView ref={scrollRef} contentContainerStyle={styles.content}>
      <View ref={cardRef} collapsable={false} style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text
          maxFontSizeMultiplier={2}
          lineBreakStrategyIOS="hangul-word"
          style={[styles.owner, { color: theme.colors.grey0 }]}
        >
          {profile.nickname ? t('{name}의 닮은꼴 국보', { name: profile.nickname }) : t('나의 닮은꼴 국보')}
        </Text>
        <View style={styles.picture}>
          <HeritagePicture id={mine.picture} size={168} />
        </View>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.6}
          lineBreakStrategyIOS="hangul-word"
          style={[styles.name, { color: theme.colors.black }]}
        >
          {mine.name}
        </Text>
        <Text
          maxFontSizeMultiplier={2}
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.primary }]}
        >
          {mine.title}
        </Text>
        <View style={styles.words}>
          {mine.words.map((word) => (
            <Text key={word} style={[styles.word, { color: theme.colors.black, backgroundColor: theme.colors.grey5 }]}>
              {word}
            </Text>
          ))}
        </View>
        {mine.text.map((text) => (
          <Text key={text} lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.black }]}>
            {text}
          </Text>
        ))}
        <Text style={[styles.brand, { color: theme.colors.grey0 }]}>Heritage Road</Text>
      </View>

      <Button
        icon={{ name: 'share-outline', type: 'ionicon', color: '#FFFFFF', size: 18 }}
        disabled={sharing}
        disabledStyle={{ backgroundColor: theme.colors.primary, opacity: 0.6 }}
        disabledTitleStyle={styles.buttonDisabled}
        onPress={share}
        containerStyle={styles.button}
        buttonStyle={styles.buttonBody}
        titleStyle={styles.buttonText}
      >
        {t('이미지로 공유하기')}
      </Button>
      <Button
        type="outline"
        disabled={isMyPicture}
        onPress={() => choosePicture(mine.picture)}
        containerStyle={styles.button}
        buttonStyle={[styles.buttonBody, styles.outline, { borderColor: theme.colors.primary }]}
        titleStyle={[styles.buttonText, { color: theme.colors.primary }]}
      >
        {isMyPicture ? t('프로필 그림으로 쓰고 있어요') : t('프로필 그림으로 쓰기')}
      </Button>

      <Text accessibilityRole="header" style={[styles.heading, { color: theme.colors.black }]}>
        {t('이런 점이 닮았어요')}
      </Text>
      <View style={styles.fact}>
        <Text
          lineBreakStrategyIOS="hangul-word"
          style={[styles.factText, { color: theme.colors.black, backgroundColor: theme.colors.background }]}
        >
          {mine.fact}
        </Text>
        <HeritageRow item={mine.stop} imageUrl={mine.photo} onPress={() => openHeritageDetail(router, mine.stop)} />
      </View>

      <Text accessibilityRole="header" style={[styles.heading, { color: theme.colors.black }]}>
        {t('친구와 맞춰 보기')}
      </Text>
      <View
        onLayout={(event) => {
          pickerY.current = event.nativeEvent.layout.y;
        }}
      >
        <PairPicker mine={mine} onShow={showPair} />
      </View>

      <Button
        type="clear"
        onPress={onRetry}
        containerStyle={styles.retry}
        titleStyle={[styles.retryText, { color: theme.colors.grey0 }]}
      >
        {t('다시 해 보기')}
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  card: {
    alignItems: 'center',
    margin: 12,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 24,
  },
  owner: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  picture: {
    borderRadius: 84,
    overflow: 'hidden',
    marginTop: 16,
  },
  name: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 16,
  },
  title: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  words: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    marginBottom: 6,
  },
  word: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
  },
  text: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 25,
    marginTop: 10,
  },
  brand: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 20,
  },
  button: {
    marginHorizontal: 12,
    marginBottom: 10,
    borderRadius: 10,
  },
  buttonBody: {
    paddingVertical: 12,
  },
  outline: {
    borderRadius: 10,
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    color: '#FFFFFF',
  },
  heading: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 10,
    marginHorizontal: 16,
  },
  fact: {
    marginHorizontal: 12,
    borderRadius: 14,
    overflow: 'hidden',
  },
  factText: {
    fontSize: 16,
    lineHeight: 25,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  retry: {
    alignSelf: 'center',
    marginTop: 18,
  },
  retryText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default LookalikeResult;
