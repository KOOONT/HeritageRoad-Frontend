import React from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { useBackup } from '../hooks/profile/useBackup';
import { useRoads } from '../hooks/roads/useRoads';
import { useSaved } from '../hooks/saved/useSaved';
import { useVisits } from '../hooks/visits/useVisits';
import { Backup } from '../utils/backup';
import { formatVisitDate, hasDiary } from '../utils/visit';
import { t } from '../i18n';

/** 기록 백업: 휴대폰에만 있는 기록을 파일로 내보내고, 파일에서 불러와 합친다. */
const BackupScreen = () => {
  const { theme } = useTheme();
  const { busy, exportBackup, openBackup, restoreBackup } = useBackup();
  const { items: visits } = useVisits();
  const { items: saved } = useSaved();
  const { items: roads } = useRoads();

  const counts = [
    { icon: 'ribbon-outline', label: t('방문 도장'), count: visits.length },
    { icon: 'book-outline', label: t('방문 일기'), count: visits.filter(hasDiary).length },
    { icon: 'heart-outline', label: t('저장한 국가유산'), count: saved.length },
    { icon: 'trail-sign-outline', label: t('나만의 국보로드'), count: roads.length },
  ];

  const onExport = () =>
    exportBackup().catch(() => Alert.alert(t('백업 파일을 만들지 못했어요'), t('잠시 뒤에 다시 시도해 주세요.')));

  const restore = async (backup: Backup) => {
    try {
      await restoreBackup(backup);
      Alert.alert(t('기록을 불러왔어요'), t('지금 기록에 백업한 기록을 합쳤어요.'));
    } catch {
      Alert.alert(t('기록을 불러오지 못했어요'), t('잠시 뒤에 다시 시도해 주세요.'));
    }
  };

  const onImport = async () => {
    const parsed = await openBackup().catch(() => ({ result: 'invalid' }) as const);
    if (!parsed) return;
    if (parsed.result === 'newer') {
      Alert.alert(t('앱을 먼저 업데이트해 주세요'), t('새 버전의 앱에서 만든 백업 파일이에요.'));
      return;
    }
    if (parsed.result === 'invalid') {
      Alert.alert(t('백업 파일이 아니에요'), t("이름이 'heritage-road'로 시작하는 파일을 골라 주세요."));
      return;
    }
    const { backup } = parsed;
    const { records } = backup;
    Alert.alert(
      t('이 백업을 불러올까요?'),
      [
        ...(backup.createdAt ? [t('{date}에 만든 파일', { date: formatVisitDate(backup.createdAt) })] : []),
        t('도장 {visits}개 · 일기 {diaries}편 · 저장 {saved}곳 · 코스 {roads}개', {
          visits: records.visits.length,
          diaries: records.visits.filter(hasDiary).length,
          saved: records.saved.length,
          roads: records.roads.length,
        }),
        t('지금 기록은 지워지지 않고, 없는 것만 더해져요.'),
      ].join('\n'),
      [
        { text: t('취소'), style: 'cancel' },
        { text: t('불러오기'), onPress: () => restore(backup) },
      ],
    );
  };

  const button = {
    disabled: busy,
    disabledStyle: { backgroundColor: theme.colors.primary, opacity: 0.6 },
    disabledTitleStyle: styles.buttonDisabled,
    containerStyle: styles.button,
    buttonStyle: styles.buttonBody,
    titleStyle: styles.buttonText,
  };

  return (
    <ScrollView style={{ backgroundColor: theme.colors.grey5 }} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: t('기록 백업') }} />

      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.black }]}>
          {t('지금 이 휴대폰의 기록')}
        </Text>
        {counts.map(({ icon, label, count }) => (
          <View key={label} accessible style={styles.row}>
            <Icon name={icon} size={19} color={theme.colors.primary} />
            <Text style={[styles.label, { color: theme.colors.black }]}>{label}</Text>
            <Text style={[styles.count, { color: theme.colors.black }]}>{count.toLocaleString()}</Text>
          </View>
        ))}
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
          {t(
            '프로필과 이야기·미션 도장, 퀴즈와 궁궐 산책 기록도 함께 담겨요. 앱을 지우면 기록도 사라지니 가끔 백업해 두세요.',
          )}
        </Text>
        <Button {...button} onPress={onExport}>
          {t('백업 파일 만들기')}
        </Button>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
          {t(
            "공유 창에서 '파일에 저장'을 고르거나 나에게 보내 두세요. 파일에는 일기와 사진이 들어 있으니 다른 사람에게 보내지 않도록 주의해 주세요.",
          )}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.black }]}>
          {t('백업 불러오기')}
        </Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, styles.textFirst, { color: theme.colors.grey0 }]}>
          {t('새 휴대폰에서 백업 파일을 고르면 기록이 합쳐져요. 지금 기록은 지워지지 않아요.')}
        </Text>
        <Button {...button} onPress={onImport}>
          {t('백업 파일 고르기')}
        </Button>
      </View>

      {busy && <ActivityIndicator color={theme.colors.primary} style={styles.busy} />}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  label: {
    flex: 1,
    fontSize: 15,
    marginHorizontal: 10,
  },
  count: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  text: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  textFirst: {
    marginTop: 0,
  },
  button: {
    marginTop: 16,
    borderRadius: 10,
  },
  buttonBody: {
    paddingVertical: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    color: '#FFFFFF',
  },
  busy: {
    marginTop: 20,
  },
});

export default BackupScreen;
