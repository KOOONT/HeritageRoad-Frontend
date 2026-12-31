import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { honorOf } from '../../constants/profile';
import { STAMP_COLOR } from '../../constants/ui';
import { useProfile } from '../../hooks/profile/useProfile';
import { t } from '../../i18n';
import Avatar from './Avatar';

/** 내 기록 맨 위의 프로필. 누르면 고치는 화면으로 간다. */
const ProfileCard = ({ visits }: { visits: number }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { profile } = useProfile();
  const honor = honorOf(visits);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityHint={t('프로필 고치기')}
      activeOpacity={0.85}
      onPress={() => router.push('/profile')}
      style={[styles.card, { backgroundColor: theme.colors.background }]}
    >
      <Avatar profile={profile} size={64} />
      <View style={styles.body}>
        <Text style={styles.honor}>{honor.title}</Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.name, { color: theme.colors.black }]}>
          {profile.nickname || t('별명을 정해 보세요')}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.next, { color: theme.colors.grey0 }]}>
          {honor.next
            ? t("'{title}'까지 도장 {count}개", { title: honor.next.title, count: honor.next.min - visits })
            : t('가장 높은 칭호를 받았어요')}
        </Text>
      </View>
      <Icon name="create-outline" size={20} color={theme.colors.grey3} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 6,
    padding: 16,
    borderRadius: 12,
  },
  body: {
    flex: 1,
    marginHorizontal: 14,
  },
  honor: {
    fontSize: 13,
    fontWeight: 'bold',
    color: STAMP_COLOR,
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
  },
  next: {
    fontSize: 13,
    marginTop: 3,
  },
});

export default ProfileCard;
