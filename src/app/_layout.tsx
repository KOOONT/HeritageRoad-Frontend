import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router/stack';
import { ThemeProvider } from '@rneui/themed';
import { Provider } from 'react-redux';
import { useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { store } from '../redux/store';
import { customTheme } from '../constants/ui';
import DailyNotifications from '../components/today/DailyNotifications';
import MissionTracker from '../components/missions/MissionTracker';

export const unstable_settings = {
  initialRouteName: 'index',
};

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,
      gcTime: 60 * 60 * 1000,
      retry: 1,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    },
  },
});

const Layout = () => {
  const colorScheme = useColorScheme(); // 시스템의 색상 모드 감지
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light'); // 초기값 설정

  useEffect(() => {
    // 시스템 설정에 따라 테마 모드 변경
    const mode = colorScheme === 'dark' ? 'dark' : 'light';
    setThemeMode(mode);
    customTheme.mode = mode;
  }, [colorScheme]);

  const headerOptions = {
    headerShown: true,
    headerBackTitle: '뒤로',
    headerStyle: {
      backgroundColor: themeMode === 'dark' ? 'black' : 'white'
    },
    headerTitleStyle: {
      color: themeMode === 'dark' ? 'white' : 'black'
    },
    headerTintColor: themeMode === 'dark' ? 'white' : 'black',
  };

  return (
    <Provider store={store}>
      {/* Provide the client to your App */}
      <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={customTheme}>
        <SafeAreaView 
          edges={['top']} 
          style={{ 
            flex: 1, 
            backfaceVisibility: 'hidden', 
            backgroundColor: themeMode === 'dark' ? 'black' : 'white' 
          }}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            <Stack>
              {/* Tabs */}
              <Stack.Screen 
                name="index"
                options={{ 
                  title: '홈',
                  headerShown: false 
                }}
              />
              {/* 상세 페이지 */}
              <Stack.Screen
                name="details/[id]"  
                options={{ 
                  headerShown: true,
                  headerStyle: {
                    backgroundColor: themeMode === 'dark' ? 'black' : 'white'
                  },
                  headerTitleStyle: {
                    color: themeMode === 'dark' ? 'white' : 'black'
                  },
                  headerTintColor: themeMode === 'dark' ? 'white' : 'black',
                  title: '' 
                }}
              />
              <Stack.Screen
                name="maps/[latP]"  
                options={{ 
                  headerShown: false,
                  title: '맵' 
                }}
              />
              <Stack.Screen
                name="search"  
                options={{ 
                  headerShown: false,
                  title: '검색' 
                }}
              />
              <Stack.Screen
                name="info"
                options={{
                  headerShown: false,
                  title: '앱 정보',
                }}
              />
              <Stack.Screen
                name="nearby"
                options={{
                  ...headerOptions,
                  title: '내 주변 국가유산',
                }}
              />
              <Stack.Screen
                name="saved"
                options={{
                  ...headerOptions,
                  title: '저장한 국가유산',
                }}
              />
              <Stack.Screen
                name="today"
                options={{
                  ...headerOptions,
                  title: '오늘의 국보',
                }}
              />
              <Stack.Screen
                name="missions"
                options={{
                  ...headerOptions,
                  title: '이번 주 미션',
                }}
              />
              <Stack.Screen
                name="stamps"
                options={{
                  ...headerOptions,
                  title: '국보 도장첩',
                }}
              />
              <Stack.Screen
                name="roads/index"
                options={{
                  ...headerOptions,
                  title: '나만의 국보로드',
                }}
              />
              <Stack.Screen
                name="roads/[id]"
                options={{
                  ...headerOptions,
                  title: '',
                }}
              />
              <Stack.Screen
                name="roads/edit"
                options={{
                  ...headerOptions,
                  title: '새 코스',
                }}
              />
              <Stack.Screen
                name="roads/guide"
                options={{
                  ...headerOptions,
                  title: '코스 따라가기',
                }}
              />
              <Stack.Screen
                name="roads/add"
                options={{
                  ...headerOptions,
                  title: '코스에 담기',
                }}
              />
              <Stack.Screen
                name="eras"
                options={{
                  ...headerOptions,
                  title: '시대별 둘러보기',
                }}
              />
              <Stack.Screen
                name="stories/[id]"
                options={{
                  ...headerOptions,
                  title: '숨은 이야기',
                }}
              />
              <Stack.Screen
                name="quests/[id]"
                options={{
                  ...headerOptions,
                  title: '이야기 속으로',
                }}
              />
              <Stack.Screen
                name="curated/[id]"
                options={{
                  ...headerOptions,
                  title: '',
                }}
              />
              <Stack.Screen
                name="road"
                options={{
                  ...headerOptions,
                  title: '',
                }}
              />
              <Stack.Screen
                name="viewAll/[kdcd]"  
                options={{ 
                  title: '전체보기',
                  headerShown: false,
                }}
              />
            </Stack>
            <DailyNotifications />
            <MissionTracker />
          </GestureHandlerRootView>
        </SafeAreaView>
      </ThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
};

export default Layout;
