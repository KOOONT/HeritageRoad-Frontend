import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@rneui/themed';

/** 탭 화면 맨 위의 제목. 오른쪽에 버튼을 둘 수 있다. */
const ScreenTitle = ({ title, children }: { title: string; children?: React.ReactNode }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.6} style={[styles.title, { color: theme.colors.black }]}>
        {title}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 40,
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  title: {
    flexShrink: 1,
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default ScreenTitle;
