import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, useTheme } from '@rneui/themed';

import { LOOKALIKE_QUESTIONS, LOOKALIKES } from '../../constants/lookalikes';
import { t } from '../../i18n';
import HeritagePicture from '../profile/HeritagePicture';

/** 닮은꼴 국보의 첫 화면 */
const LookalikeIntro = ({ onStart }: { onStart: () => void }) => {
  const { theme } = useTheme();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.pictures}>
        {LOOKALIKES.map(({ id, picture }) => (
          <View key={id} style={styles.picture}>
            <HeritagePicture id={picture} size={64} />
          </View>
        ))}
      </View>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.8}
        lineBreakStrategyIOS="hangul-word"
        style={[styles.title, { color: theme.colors.black }]}
      >
        {t('나와 닮은 국보는 무엇일까요?')}
      </Text>
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
        {t('{count}가지 질문에 마음이 가는 대로 답해 보세요. 재미로 하는 테스트라 정답은 없어요.', {
          count: LOOKALIKE_QUESTIONS.length,
        })}
      </Text>
      <Button
        onPress={onStart}
        containerStyle={styles.button}
        buttonStyle={styles.buttonBody}
        titleStyle={styles.buttonText}
      >
        {t('시작하기')}
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  pictures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignSelf: 'center',
    width: 304,
    gap: 12,
  },
  picture: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 32,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 12,
  },
  button: {
    borderRadius: 10,
    marginTop: 32,
  },
  buttonBody: {
    paddingVertical: 14,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default LookalikeIntro;
