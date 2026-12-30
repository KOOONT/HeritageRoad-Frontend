import React from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

type Props = {
  icon: string;
  color: string;
  title: string;
  text: string;
  onPress: () => void;
};

/** 홈에서 오늘 할 일로 들어가는 네모 카드. 두 개를 나란히 놓고, 글자가 커지면 아래로 내려간다. */
const TodayTile = ({ icon, color, title, text, onPress }: Props) => {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${text}`}
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.tile, fontScale > 1.4 && styles.wide, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.heading}>
        <Icon name={icon} size={18} color={color} />
        <Text style={[styles.title, { color: theme.colors.grey0 }]}>{title}</Text>
      </View>
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.text, { color: theme.colors.black }]}>
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 150,
    minHeight: 92,
    borderRadius: 14,
    padding: 14,
  },
  wide: {
    flexBasis: '100%',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
});

export default TodayTile;
