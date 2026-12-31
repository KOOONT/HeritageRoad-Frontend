import React from 'react'
import { StyleSheet, TouchableOpacity, View, Text } from 'react-native'
import { useTheme } from '@rneui/themed'
import { pick } from '../../i18n';

interface TitleContainerProps {
  title: string;
  titleSize: number,
  sideButton?: string;
  buttonPress?: () => void;
}

const TitleContainer = ({title, titleSize, sideButton, buttonPress}: TitleContainerProps) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text
        accessibilityRole="header"
        lineBreakStrategyIOS="hangul-word"
        style={[styles.title, {color: theme.colors.black, fontSize: titleSize}]}>{title}
      </Text>
      {sideButton && (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={buttonPress}
          style={styles.sideButton}
          activeOpacity={0.7}
        >
          <Text style={[styles.clearText, { color: theme.colors.grey0 }]}>
            {sideButton}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    // 영어는 낱말 중간에서 끊기지 않게, 자리가 모자라면 버튼을 다음 줄로 내린다.
    flexWrap: pick('nowrap', 'wrap'),
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 15,
    paddingHorizontal: 20
  },
  title: {
    flexShrink: 1,
    fontWeight: 'bold',
  },
  sideButton: {
    marginLeft: 12,
  },
  clearText: {
    fontSize: 14,
  },
})
export default TitleContainer