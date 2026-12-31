import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';

import { TEXT_SCALES, useTextScale } from '../../hooks/settings/useTextScale';
import { pick, t } from '../../i18n';

/** 글자 크기를 한 단계씩 줄이고 키우는 버튼. 고른 크기는 다음에도 유지된다. */
const TextSizeControl = () => {
  const { theme } = useTheme();
  const { textScale, changeTextScale } = useTextScale();
  const index = Math.max(0, TEXT_SCALES.findIndex((scale) => scale.value === textScale));
  const current = TEXT_SCALES[index];

  const step = (delta: number) => {
    const next = TEXT_SCALES[index + delta];
    if (next) changeTextScale(next.value);
  };

  const button = (delta: number, size: number, label: string) => {
    const disabled = !TEXT_SCALES[index + delta];
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={6}
        onPress={() => step(delta)}
        style={[styles.button, { borderColor: theme.colors.grey3, opacity: disabled ? 0.35 : 1 }]}
      >
        <Text allowFontScaling={false} style={[styles.buttonText, { fontSize: size, color: theme.colors.black }]}>
          {pick('가', 'A')}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.row} accessibilityLabel={t('글자 크기 {label}', { label: current.label })}>
      {button(-1, 13, t('글자 작게'))}
      <Text allowFontScaling={false} style={[styles.label, { color: theme.colors.grey0 }]}>
        {current.label}
      </Text>
      {button(1, 18, t('글자 크게'))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    minWidth: 52,
    textAlign: 'center',
  },
});

export default TextSizeControl;
