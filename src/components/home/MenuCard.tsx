import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

type Props = {
  icon: string;
  color: string;
  title: string;
  text: string;
  onPress: () => void;
  first?: boolean;
};

/** 홈과 내 기록에서 주요 기능으로 들어가는 카드 */
const MenuCard = ({ icon, color, title, text, onPress, first = false }: Props) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, first && styles.first, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.icon, { backgroundColor: color }]}>
        <Icon name={icon} size={20} color="#FFFFFF" />
      </View>
      <View style={styles.body}>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.title, { color: theme.colors.black }]}>{title}</Text>
        <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.grey0 }]}>{text}</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={theme.colors.grey3} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
  },
  first: {
    marginTop: 20,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  text: {
    fontSize: 13,
    marginTop: 2,
  },
});

export default MenuCard;
