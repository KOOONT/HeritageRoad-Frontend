import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { StoryBasis } from '../../constants/stories';
import { t } from '../../i18n';

const BASIS: Record<StoryBasis, { label: string; icon: string; color: string; darkColor: string }> = {
  record: { label: t('기록에 남은 이야기'), icon: 'document-text-outline', color: '#2E7D32', darkColor: '#66BB6A' },
  legend: { label: t('전해 오는 이야기'), icon: 'chatbubble-ellipses-outline', color: '#B7791F', darkColor: '#E0A84A' },
};

/** 기록인지 설화인지 알려주는 표시 */
const BasisLabel = ({ basis, style }: { basis: StoryBasis; style?: StyleProp<ViewStyle> }) => {
  const { theme } = useTheme();
  const { label, icon, color, darkColor } = BASIS[basis];
  const tint = theme.mode === 'dark' ? darkColor : color;

  return (
    <View style={[styles.row, style]}>
      <Icon name={icon} size={15} color={tint} />
      <Text style={[styles.text, { color: tint }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 5,
  },
});

export default BasisLabel;
