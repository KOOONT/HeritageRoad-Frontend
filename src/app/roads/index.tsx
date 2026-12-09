import React, { useLayoutEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { useRoads } from '../../hooks/roads/useRoads';
import { formatDistance } from '../../utils/geo';
import { totalDistanceMeters } from '../../utils/road';

/** 나만의 국보로드: 내가 만든 코스 목록 */
const Roads = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { theme } = useTheme();
  const { items, loaded } = useRoads();

  const createRoad = () => router.push('/roads/edit');

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="새 코스 만들기"
          onPress={createRoad}
          style={styles.headerButton}
        >
          <Icon name="add" size={26} color={theme.colors.black} style={styles.headerIcon} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, theme.colors.black]);

  if (!loaded) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.grey5 }]}>
        <Icon name="trail-sign-outline" size={44} color={theme.colors.grey3} />
        <Text style={[styles.emptyTitle, { color: theme.colors.black }]}>아직 만든 코스가 없어요</Text>
        <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          {'가고 싶은 국보·보물·사적을 순서대로 묶어\n나만의 여행 코스를 만들고 친구에게 공유해 보세요.'}
        </Text>
        <Button containerStyle={styles.button} onPress={createRoad}>
          첫 코스 만들기
        </Button>
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: theme.colors.grey5 }}
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const names = item.stops.map((stop) => stop.name);
        const preview = names.slice(0, 3).join(' → ') + (names.length > 3 ? ' …' : '');
        const total = totalDistanceMeters(item.stops);
        return (
          <TouchableOpacity
            activeOpacity={0.85}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/roads/[id]', params: { id: item.id } })}
            style={[styles.card, { backgroundColor: theme.colors.background }]}
          >
            <View style={[styles.cardIcon, { backgroundColor: theme.colors.primary }]}>
              <Icon name="trail-sign" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.cardBody}>
              <Text numberOfLines={1} style={[styles.cardTitle, { color: theme.colors.black }]}>
                {item.title}
              </Text>
              <Text style={[styles.cardMeta, { color: theme.colors.primary }]}>
                {`${item.stops.length}곳${item.stops.length > 1 ? ` · 직선 ${formatDistance(total)}` : ''}`}
              </Text>
              {Boolean(preview) && (
                <Text numberOfLines={1} style={[styles.cardPreview, { color: theme.colors.grey0 }]}>
                  {preview}
                </Text>
              )}
            </View>
            <Icon name="chevron-forward" size={20} color={theme.colors.grey3} />
          </TouchableOpacity>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginTop: 18,
    borderRadius: 8,
  },
  headerButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    lineHeight: 26,
    textAlign: 'center',
  },
  list: {
    padding: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    marginHorizontal: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  cardMeta: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },
  cardPreview: {
    fontSize: 13,
    marginTop: 3,
  },
});

export default Roads;
