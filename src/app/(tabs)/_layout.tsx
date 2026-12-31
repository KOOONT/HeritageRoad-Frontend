import React from 'react';
import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';
import { t } from '../../i18n';

/** 아래쪽 탭. 새 기능은 홈에 쌓지 말고 성격에 맞는 탭에 넣는다. */
const TABS = [
  { name: 'index', title: t('홈'), icon: 'home' },
  { name: 'nearby', title: t('내 주변'), icon: 'navigate' },
  { name: 'explore', title: t('둘러보기'), icon: 'compass' },
  { name: 'my', title: t('내 기록'), icon: 'ribbon' },
];

export const unstable_settings = {
  initialRouteName: 'index',
};

const TabsLayout = () => {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: theme.colors.background },
        // 제목 줄의 높이가 정해져 있어서, 글자는 이만큼까지만 키운다.
        headerTitle: ({ children }) => (
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            maxFontSizeMultiplier={1.5}
            style={{ color: theme.colors.black, fontSize: 20, fontWeight: 'bold' }}
          >
            {children}
          </Text>
        ),
        headerTitleAlign: 'left',
        headerTitleContainerStyle: { marginLeft: 20 },
        headerRightContainerStyle: { paddingRight: 14 },
        headerShadowVisible: false,
        headerStatusBarHeight: 0,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.grey0,
        tabBarStyle: { backgroundColor: theme.colors.background, borderTopColor: theme.colors.grey4 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        // 탭의 폭이 정해져 있어서, 큰 글자 설정에서도 이름이 잘리지 않게 크기를 고정한다.
        tabBarAllowFontScaling: false,
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarLabel: title,
            headerShown: name === 'nearby',
            tabBarIcon: ({ color, focused }) => (
              <Icon name={focused ? icon : `${icon}-outline`} size={24} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
};

export default TabsLayout;
