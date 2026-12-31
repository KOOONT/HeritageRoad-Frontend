import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '@rneui/themed';

import LookalikeIntro from '../components/lookalike/LookalikeIntro';
import LookalikeQuestions from '../components/lookalike/LookalikeQuestions';
import LookalikeResult from '../components/lookalike/LookalikeResult';
import { findLookalike } from '../constants/lookalikes';
import { useProfile } from '../hooks/profile/useProfile';
import { lookalikeOf } from '../utils/lookalike';
import { t } from '../i18n';

/** 닮은꼴 국보: 질문에 답해 나와 닮은 국보를 찾는다. 답은 남기지 않고 결과만 프로필에 저장한다. */
const LookalikeScreen = () => {
  const { theme } = useTheme();
  const { profile, loaded, updateProfile } = useProfile();
  const [asking, setAsking] = useState(false);
  const mine = findLookalike(profile.lookalike);

  const finish = async (picks: number[]) => {
    // 저장된 다음에 넘겨서, 첫 화면이나 지난 결과가 잠깐 보이지 않게 한다.
    await updateProfile({ lookalike: lookalikeOf(picks).id });
    setAsking(false);
  };

  const page = () => {
    if (!loaded) return <ActivityIndicator color={theme.colors.primary} style={styles.loading} />;
    if (asking) return <LookalikeQuestions onFinish={finish} />;
    if (mine) return <LookalikeResult mine={mine} onRetry={() => setAsking(true)} />;
    return <LookalikeIntro onStart={() => setAsking(true)} />;
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: loaded && mine && !asking ? theme.colors.grey5 : theme.colors.background },
      ]}
    >
      <Stack.Screen options={{ title: t('닮은꼴 국보') }} />
      {page()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    flex: 1,
  },
});

export default LookalikeScreen;
