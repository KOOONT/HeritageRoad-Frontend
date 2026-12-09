import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS } from '../common/HeritageRow';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { useSaved } from '../../hooks/saved/useSaved';
import { RoadStop } from '../../types';
import { stopKey } from '../../utils/road';

type Props = {
  visible: boolean;
  selectedKeys: Set<string>;
  onToggle: (stop: RoadStop) => void;
  onClose: () => void;
};

const SEARCH_LIMIT = 50;
const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase();

/** 코스에 넣을 장소 고르기. 검색어가 없으면 저장(♡)한 국가유산을, 있으면 국보·보물·사적 전체에서 찾는다. */
const StopPicker = ({ visible, selectedKeys, onToggle, onClose }: Props) => {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const { data, isPending, isError, refetch } = useHeritageLocations();
  const { items: savedItems } = useSaved();

  const locations = data?.items;
  const trimmed = normalize(query);

  const results = useMemo(() => {
    if (!locations) return [];
    if (!trimmed) {
      const byKey = new Map(locations.map((item) => [stopKey(item), item]));
      return savedItems.map((saved) => byKey.get(stopKey(saved))).filter((item): item is RoadStop => Boolean(item));
    }
    return locations.filter((item) => normalize(item.name).includes(trimmed)).slice(0, SEARCH_LIMIT);
  }, [locations, savedItems, trimmed]);

  let empty: React.ReactNode = null;
  if (isPending) {
    empty = <ActivityIndicator style={styles.emptyBox} color={theme.colors.primary} />;
  } else if (isError) {
    empty = (
      <TouchableOpacity style={styles.emptyBox} onPress={() => refetch()}>
        <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          목록을 불러오지 못했어요. 눌러서 다시 시도
        </Text>
      </TouchableOpacity>
    );
  } else if (results.length === 0) {
    empty = (
      <Text style={[styles.emptyBox, styles.emptyText, { color: theme.colors.grey0 }]}>
        {trimmed
          ? '찾는 국가유산이 없어요. 국보·보물·사적 중 위치가 있는 곳만 넣을 수 있어요.'
          : '저장(♡)한 국가유산이 없어요. 위 검색창에서 이름으로 찾아보세요.'}
      </Text>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.black }]}>장소 추가</Text>
          <TouchableOpacity accessibilityRole="button" onPress={onClose} hitSlop={8}>
            <Text style={[styles.done, { color: theme.colors.primary }]}>{`완료 (${selectedKeys.size})`}</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.searchBox, { backgroundColor: theme.colors.grey4 }]}>
          <Icon name="search" size={18} color={theme.colors.grey3} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="국보·보물·사적 이름으로 찾기"
            placeholderTextColor={theme.colors.grey3}
            style={[styles.searchInput, { color: theme.colors.black }]}
            autoCorrect={false}
            clearButtonMode="while-editing"
            returnKeyType="search"
          />
        </View>
        <Text style={[styles.sectionLabel, { color: theme.colors.grey0 }]}>
          {trimmed ? `검색 결과${results.length >= SEARCH_LIMIT ? ` (앞 ${SEARCH_LIMIT}개)` : ''}` : '저장한 국가유산'}
        </Text>
        <FlatList
          data={results}
          keyExtractor={stopKey}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={empty ? <>{empty}</> : null}
          renderItem={({ item }) => {
            const selected = selectedKeys.has(stopKey(item));
            return (
              <TouchableOpacity
                activeOpacity={0.7}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${item.name}, ${item.kind}`}
                onPress={() => onToggle(item)}
                style={[styles.row, { borderColor: theme.colors.grey4 }]}
              >
                <View style={styles.rowBody}>
                  <Text numberOfLines={1} style={[styles.rowName, { color: theme.colors.black }]}>
                    {item.name}
                  </Text>
                  <Text numberOfLines={1} style={[styles.rowMeta, { color: theme.colors.grey0 }]}>
                    <Text style={{ color: KIND_COLORS[item.kdcd] ?? theme.colors.primary }}>{item.kind}</Text>
                    {`  ${[item.city, item.district].filter(Boolean).join(' ')}`}
                  </Text>
                </View>
                <Icon
                  name={selected ? 'checkmark-circle' : 'add-circle-outline'}
                  size={26}
                  color={selected ? theme.colors.primary : theme.colors.grey3}
                />
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  done: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  sectionLabel: {
    fontSize: 13,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowBody: {
    flex: 1,
    marginRight: 12,
  },
  rowName: {
    fontSize: 16,
    fontWeight: '600',
  },
  rowMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  emptyBox: {
    marginTop: 40,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});

export default StopPicker;
