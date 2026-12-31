import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';
import { t } from '../../i18n';

type Props = {
  labels: string[];
  /** 고른 답(0부터) */
  picked?: number;
  /** 골랐지만 틀린 답 */
  wrong?: number[];
  /** 답을 정한 뒤에는 바꿀 수 없다 */
  locked?: boolean;
  textScale: number;
  onPick: (index: number) => void;
};

/** 미션의 보기. 걸으면서 누르기 쉽게 크게 둔다. */
const QuestChoices = ({ labels, picked, wrong = [], locked = false, textScale, onPick }: Props) => {
  const { theme } = useTheme();

  return (
    <View style={styles.list}>
      {labels.map((label, index) => {
        const selected = picked === index;
        const missed = wrong.includes(index);
        const dimmed = !selected && (locked || missed);
        return (
          <TouchableOpacity
            key={label}
            accessibilityRole="button"
            accessibilityLabel={missed ? t('{label}, 정답이 아니에요', { label }) : label}
            accessibilityState={{ selected, disabled: locked || missed }}
            activeOpacity={0.8}
            disabled={locked || missed}
            onPress={() => onPick(index)}
            style={[
              styles.choice,
              {
                backgroundColor: selected ? theme.colors.primary : theme.colors.grey5,
                borderColor: selected ? theme.colors.primary : theme.colors.grey3,
                opacity: dimmed ? 0.45 : 1,
              },
            ]}
          >
            <Text
              lineBreakStrategyIOS="hangul-word"
              style={[
                styles.label,
                {
                  color: selected ? '#FFFFFF' : theme.colors.black,
                  fontSize: 17 * textScale,
                  lineHeight: 24 * textScale,
                },
              ]}
            >
              {label}
            </Text>
            {selected && <Icon name="checkmark-circle" size={22} color="#FFFFFF" />}
            {missed && <Icon name="close" size={22} color={theme.colors.black} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    marginTop: 18,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  label: {
    flex: 1,
    fontWeight: '600',
  },
});

export default QuestChoices;
