import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import Avatar from '../components/profile/Avatar';
import HeritagePicture from '../components/profile/HeritagePicture';
import { DEFAULT_PICTURE, honorOf, HONORS, MAX_NICKNAME, PictureId, PROFILE_PICTURES } from '../constants/profile';
import { STAMP_COLOR } from '../constants/ui';
import { useProfile } from '../hooks/profile/useProfile';
import { useVisits } from '../hooks/visits/useVisits';
import { choosePhoto } from '../utils/choosePhoto';
import { keepPhoto } from '../utils/photos';
import { t } from '../i18n';

/** 내 프로필: 별명, 사진이나 유산 그림, 칭호. 고치는 대로 바로 저장한다. */
const ProfileScreen = () => {
  const { theme } = useTheme();
  const { profile, loaded, updateProfile } = useProfile();
  const { items: visits } = useVisits();
  const [nickname, setNickname] = useState('');
  const [busy, setBusy] = useState(false);
  const honor = honorOf(visits.length);

  useEffect(() => {
    if (loaded) setNickname(profile.nickname ?? '');
  }, [loaded]);

  const changeNickname = (text: string) => {
    setNickname(text);
    updateProfile({ nickname: text.trim() || undefined });
  };

  const addPhoto = async () => {
    const uri = await choosePhoto({ square: true });
    if (!uri) return;
    setBusy(true);
    try {
      await updateProfile({ photo: await keepPhoto(uri) });
    } catch {
      Alert.alert(t('사진을 넣지 못했어요'), t('다른 사진을 고르거나 잠시 뒤에 다시 시도해 주세요.'));
    } finally {
      setBusy(false);
    }
  };

  const choosePicture = (picture: PictureId) => {
    if (!profile.photo) {
      updateProfile({ picture });
      return;
    }
    Alert.alert(t('유산 그림으로 바꿀까요?'), t('지금 쓰는 사진은 앱에서 지워져요. 앨범의 원본은 그대로 있어요.'), [
      { text: t('취소'), style: 'cancel' },
      { text: t('바꾸기'), onPress: () => updateProfile({ picture, photo: undefined }) },
    ]);
  };

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: t('내 프로필') }} />

      <View style={[styles.card, styles.top, { backgroundColor: theme.colors.background }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('프로필 사진 바꾸기')}
          activeOpacity={0.8}
          disabled={busy}
          onPress={addPhoto}
        >
          <Avatar profile={profile} size={112} />
          <View
            style={[styles.camera, { backgroundColor: theme.colors.primary, borderColor: theme.colors.background }]}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Icon name="camera" size={17} color="#FFFFFF" />
            )}
          </View>
        </TouchableOpacity>
        <TextInput
          value={nickname}
          onChangeText={changeNickname}
          accessibilityLabel={t('별명')}
          placeholder={t('별명을 정해 보세요')}
          placeholderTextColor={theme.colors.grey3}
          maxLength={MAX_NICKNAME}
          maxFontSizeMultiplier={1.4}
          returnKeyType="done"
          style={[styles.nickname, { color: theme.colors.black, borderColor: theme.colors.grey3 }]}
        />
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.hint, { color: theme.colors.grey0 }]}>
          {t('이 휴대폰에만 저장돼요. 방문 지도를 공유하면 별명과 그림도 함께 나가요.')}
        </Text>
      </View>

      <Text accessibilityRole="header" style={[styles.sectionTitle, { color: theme.colors.black }]}>
        {t('유산 그림')}
      </Text>
      <View style={[styles.card, styles.pictures, { backgroundColor: theme.colors.background }]}>
        {PROFILE_PICTURES.map(({ id, label }) => {
          const selected = !profile.photo && (profile.picture ?? DEFAULT_PICTURE) === id;
          return (
            <TouchableOpacity
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              activeOpacity={0.8}
              onPress={() => choosePicture(id)}
              style={styles.picture}
            >
              <View style={[styles.ring, { borderColor: selected ? theme.colors.primary : 'transparent' }]}>
                <View style={styles.pictureCircle}>
                  <HeritagePicture id={id} size={72} />
                </View>
              </View>
              <Text style={[styles.pictureLabel, { color: selected ? theme.colors.primary : theme.colors.grey0 }]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text accessibilityRole="header" style={[styles.sectionTitle, { color: theme.colors.black }]}>
        {t('칭호')}
      </Text>
      <View style={[styles.card, styles.honors, { backgroundColor: theme.colors.background }]}>
        {HONORS.map(({ min, title }) => {
          const earned = visits.length >= min;
          const current = honor.min === min;
          return (
            <View key={min} accessible accessibilityState={{ selected: current }} style={styles.honor}>
              <Icon
                name={earned ? 'ribbon' : 'lock-closed-outline'}
                size={18}
                color={earned ? STAMP_COLOR : theme.colors.grey3}
              />
              <Text
                lineBreakStrategyIOS="hangul-word"
                style={[
                  styles.honorTitle,
                  { color: earned ? theme.colors.black : theme.colors.grey0 },
                  current && styles.honorCurrent,
                ]}
              >
                {title}
              </Text>
              <Text style={[styles.honorCount, { color: theme.colors.grey0 }]}>
                {min === 0 ? t('누구나') : t('도장 {count}개', { count: min })}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  card: {
    marginHorizontal: 12,
    borderRadius: 14,
    padding: 18,
  },
  top: {
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 24,
  },
  camera: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nickname: {
    alignSelf: 'stretch',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 16,
    marginHorizontal: 24,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  hint: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 10,
    marginHorizontal: 16,
  },
  pictures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  picture: {
    width: '33.33%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  ring: {
    padding: 3,
    borderWidth: 3,
    borderRadius: 42,
  },
  pictureCircle: {
    borderRadius: 36,
    overflow: 'hidden',
  },
  pictureLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 4,
  },
  honors: {
    paddingVertical: 8,
  },
  honor: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  honorTitle: {
    flex: 1,
    fontSize: 15,
    marginHorizontal: 10,
  },
  honorCurrent: {
    fontWeight: '800',
    color: STAMP_COLOR,
  },
  honorCount: {
    fontSize: 13,
  },
});

export default ProfileScreen;
