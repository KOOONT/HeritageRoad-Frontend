import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';

type Props = {
  label: string;
  selected?: boolean;
  /** 글자 앞에 붙이는 색 점 (예: 국보 빨강) */
  dotColor?: string;
  onPress: () => void;
};

const Chip = ({ label, selected = false, dotColor, onPress }: Props) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
          : { backgroundColor: theme.colors.background, borderColor: theme.colors.grey3 },
      ]}
    >
      {dotColor && <View style={[styles.dot, { backgroundColor: selected ? '#FFFFFF' : dotColor }]} />}
      <Text style={[styles.label, { color: selected ? '#FFFFFF' : theme.colors.black }]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default Chip;
