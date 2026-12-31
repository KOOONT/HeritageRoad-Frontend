import React from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { useSaved } from '../hooks/saved/useSaved';
import { useVisits } from '../hooks/visits/useVisits';
import HeritageRow, { openHeritageDetail } from '../components/common/HeritageRow';
import { SavedHeritage } from '../types';
import { t } from '../i18n';
import { heritageName } from '../i18n/heritage';

const Saved = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { items, loaded, remove } = useSaved();
  const { items: visits, isVisited } = useVisits();

  const confirmRemove = (item: SavedHeritage) => {
    Alert.alert(t('저장 취소'), t("'{name}'을(를) 저장 목록에서 뺄까요?", { name: heritageName(item) }), [
      { text: t('취소'), style: 'cancel' },
      { text: t('빼기'), style: 'destructive', onPress: () => remove(item) },
    ]);
  };

  let body: React.ReactNode;
  if (!loaded) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  } else if (items.length === 0) {
    body = (
      <View style={styles.center}>
        <Icon name="heart-outline" size={44} color={theme.colors.grey3} />
        <Text style={[styles.emptyTitle, { color: theme.colors.black }]}>{t('아직 저장한 국가유산이 없어요')}</Text>
        <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          {t('상세 화면이나 내 주변 목록에서 ♡를 누르면 여기에 모여요.')}
        </Text>
        <Button containerStyle={styles.button} onPress={() => router.navigate('/nearby')}>
          {t('내 주변 국가유산 보기')}
        </Button>
      </View>
    );
  } else {
    body = (
      <FlashList
        data={items}
        extraData={visits}
        keyExtractor={(item) => `${item.kdcd}-${item.asno}-${item.ctcd}`}
        estimatedItemSize={97}
        ListHeaderComponent={
          <Text style={[styles.countText, { color: theme.colors.grey0 }]}>
            {t('{count}곳 · 최근 저장 순', { count: items.length })}
          </Text>
        }
        renderItem={({ item }) => (
          <HeritageRow
            item={item}
            imageUrl={item.imageUrl}
            visited={isVisited(item)}
            onPress={() => openHeritageDetail(router, item)}
            right={
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={t('{name} 저장 취소', { name: heritageName(item) })}
                hitSlop={8}
                onPress={() => confirmRemove(item)}
              >
                <Icon name="heart" size={22} color="#E5484D" />
              </TouchableOpacity>
            }
          />
        )}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <Stack.Screen options={{ title: t('저장한 국가유산') }} />
      {body}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginTop: 18,
    borderRadius: 8,
  },
  countText: {
    fontSize: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
});

export default Saved;
