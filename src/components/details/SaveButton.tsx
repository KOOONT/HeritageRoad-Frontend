import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { useSaved } from '../../hooks/saved/useSaved';
import { SavedHeritage } from '../../types';
import { t } from '../../i18n';

type Props = {
  item: Omit<SavedHeritage, 'savedAt'>;
  size?: number;
  /** 상세 화면 헤더처럼 동그란 배경을 깔지 여부 */
  circle?: boolean;
};

/** 저장(찜) 토글 버튼. */
const SaveButton = ({ item, size = 19, circle = true }: Props) => {
  const { theme } = useTheme();
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(item);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={saved ? t('저장 취소') : t('저장하기')}
      accessibilityState={{ selected: saved }}
      hitSlop={8}
      style={
        circle
          ? [styles.circle, { backgroundColor: theme.colors.grey5, borderColor: theme.colors.grey4 }]
          : styles.plain
      }
      onPress={() => toggle(item)}
    >
      <Icon
        name={saved ? 'heart' : 'heart-outline'}
        size={size}
        color={saved ? '#E5484D' : theme.colors.black}
        style={styles.icon}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  plain: {
    padding: 4,
  },
  icon: {
    textAlign: 'center',
  },
});

export default SaveButton;
