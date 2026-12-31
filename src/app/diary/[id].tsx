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
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import DiaryPhoto from '../../components/diary/DiaryPhoto';
import { openHeritageDetail } from '../../components/common/HeritageRow';
import { heritageKey } from '../../hooks/nearby/useThumbnails';
import { useVisits } from '../../hooks/visits/useVisits';
import { choosePhoto } from '../../utils/choosePhoto';
import { keepPhoto } from '../../utils/photos';
import { formatVisitDate, MAX_DIARY_NOTE } from '../../utils/visit';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

/** 방문 일기 쓰기. params.id는 heritageKey(kdcd-asno-ctcd)이고, 고치는 대로 바로 저장한다. */
const DiaryEdit = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { items, loaded, saveDiary } = useVisits();
  const visit = items.find((item) => heritageKey(item) === id);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loaded) setNote(visit?.note ?? '');
  }, [loaded, id]);

  if (!loaded || !visit) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Stack.Screen options={{ title: t('방문 일기') }} />
        {loaded ? (
          <Text style={[styles.missing, { color: theme.colors.grey0 }]}>
            {t('도장을 찍은 곳에만 일기를 쓸 수 있어요.')}
          </Text>
        ) : (
          <ActivityIndicator color={theme.colors.primary} />
        )}
      </View>
    );
  }

  const changeNote = (text: string) => {
    setNote(text);
    saveDiary(visit, { note: text });
  };

  const addPhoto = async () => {
    const uri = await choosePhoto();
    if (!uri) return;
    setBusy(true);
    try {
      await saveDiary(visit, { photo: await keepPhoto(uri) });
    } catch {
      Alert.alert(t('사진을 넣지 못했어요'), t('다른 사진을 고르거나 잠시 뒤에 다시 시도해 주세요.'));
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = () => {
    Alert.alert(t('사진 빼기'), t('일기에서 사진을 뺄까요? 앨범의 원본은 그대로 있어요.'), [
      { text: t('취소'), style: 'cancel' },
      { text: t('빼기'), style: 'destructive', onPress: () => saveDiary(visit, { photo: undefined }) },
    ]);
  };

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.content}
    >
      <Stack.Screen
        options={{
          title: t('방문 일기'),
          headerRight: () => (
            <TouchableOpacity accessibilityRole="button" hitSlop={8} onPress={() => router.back()}>
              <Text maxFontSizeMultiplier={1.3} style={[styles.done, { color: theme.colors.primary }]}>
                {t('완료')}
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityHint={t('국가유산 자세히 보기')}
        activeOpacity={0.7}
        onPress={() => openHeritageDetail(router, visit)}
        style={styles.header}
      >
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.name, { color: theme.colors.black }]}>
          {heritageName(visit)}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.date, { color: theme.colors.grey0 }]}>
          {t('{date}에 다녀왔어요', { date: formatVisitDate(visit.visitedAt) })}
        </Text>
      </TouchableOpacity>

      {visit.photo ? (
        <View>
          <DiaryPhoto name={visit.photo} style={styles.photo} />
          <View style={styles.photoButtons}>
            <TouchableOpacity accessibilityRole="button" hitSlop={8} disabled={busy} onPress={addPhoto}>
              <Text style={[styles.photoButton, { color: theme.colors.primary }]}>{t('사진 바꾸기')}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" hitSlop={8} disabled={busy} onPress={removePhoto}>
              <Text style={[styles.photoButton, { color: theme.colors.grey0 }]}>{t('사진 빼기')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.8}
          disabled={busy}
          onPress={addPhoto}
          style={[
            styles.photo,
            styles.empty,
            { backgroundColor: theme.colors.background, borderColor: theme.colors.grey3 },
          ]}
        >
          {busy ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : (
            <>
              <Icon name="camera-outline" size={34} color={theme.colors.primary} />
              <Text style={[styles.emptyText, { color: theme.colors.black }]}>{t('그날의 사진 한 장 넣기')}</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      <TextInput
        multiline
        scrollEnabled={false}
        value={note}
        onChangeText={changeNote}
        accessibilityLabel={t('한 줄 글')}
        placeholder={t('무엇이 가장 기억에 남았나요?')}
        placeholderTextColor={theme.colors.grey3}
        maxLength={MAX_DIARY_NOTE}
        style={[styles.note, { color: theme.colors.black, backgroundColor: theme.colors.background }]}
      />
      <View style={styles.footer}>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.hint, { color: theme.colors.grey0 }]}>
          {t('쓰는 대로 이 휴대폰에만 저장돼요.')}
        </Text>
        <Text style={[styles.hint, styles.length, { color: theme.colors.grey0 }]}>
          {`${note.length} / ${MAX_DIARY_NOTE}`}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  missing: {
    fontSize: 15,
    textAlign: 'center',
  },
  content: {
    padding: 12,
    paddingBottom: 40,
  },
  done: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  header: {
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 16,
  },
  name: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '800',
  },
  date: {
    fontSize: 14,
    marginTop: 4,
  },
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 14,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
  },
  photoButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  photoButton: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 18,
    marginRight: 4,
  },
  note: {
    minHeight: 110,
    fontSize: 17,
    lineHeight: 25,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    marginTop: 14,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginHorizontal: 6,
  },
  hint: {
    flexShrink: 1,
    fontSize: 12,
  },
  length: {
    flexShrink: 0,
    marginLeft: 10,
  },
});

export default DiaryEdit;
