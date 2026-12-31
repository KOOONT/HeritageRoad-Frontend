import React, { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';
import { t } from '../../i18n';

type Props = {
  title: string;
  text: string;
  count: number;
  goal: number;
  done: boolean;
  children?: ReactNode;
};

/** 미션 하나: 할 일과 진행 상황, 그 아래에 할 수 있는 곳 */
const MissionCard = ({ title, text, count, goal, done, children }: Props) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View
          accessible
          accessibilityLabel={`${title}, ${done ? t('완료') : t('{goal}개 중 {count}개', { goal, count })}. ${text}`}
          style={styles.headerBody}
        >
          <View style={styles.titleRow}>
            <Text lineBreakStrategyIOS="hangul-word" style={[styles.title, { color: theme.colors.black }]}>
              {title}
            </Text>
            {done ? (
              <View style={styles.done}>
                <Icon name="checkmark-circle" size={20} color={theme.colors.primary} />
                <Text style={[styles.doneText, { color: theme.colors.primary }]}>{t('완료')}</Text>
              </View>
            ) : (
              <Text style={[styles.count, { color: theme.colors.primary }]}>{`${count} / ${goal}`}</Text>
            )}
          </View>
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>
            {text}
          </Text>
        </View>
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: 6,
  },
  header: {
    padding: 16,
    paddingBottom: 10,
  },
  headerBody: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '700',
    marginRight: 12,
  },
  count: {
    fontSize: 17,
    lineHeight: 25,
    fontWeight: '800',
  },
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 25,
  },
  doneText: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 3,
  },
  text: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
});

export default MissionCard;
