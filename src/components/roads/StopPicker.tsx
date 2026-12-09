import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS } from '../common/HeritageRow';
import StopPickerMap from './StopPickerMap';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { useSaved } from '../../hooks/saved/useSaved';
import useDebounce from '../../hooks/search/useDebounce';
import { RoadStop } from '../../types';
import { matchesHeritage, searchWords } from '../../utils/heritageSearch';
import { stopKey } from '../../utils/road';

type Props = {
  visible: boolean;
  /** 코스에 넣은 장소 (순서대로) */
  selected: RoadStop[];
  onToggle: (stop: RoadStop) => void;
  onClose: () => void;
};

const SEARCH_LIMIT = 100;

/**
 * 코스에 넣을 장소 고르기.
 * - 목록: 검색어가 없으면 저장(♡)한 국가유산을, 있으면 이름·지역으로 국보·보물·사적 전체에서 찾는다.
 * - 지도: 사진 핀을 눌러 고른다. 검색어를 넣으면 찾은 곳으로 지도가 옮겨 간다.
 */
const StopPicker = ({ visible, selected, onToggle, onClose }: Props) => {
  const { theme } = useTheme();
  const [mode, setMode] = useState<'list' | 'map'>('list');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);
  const { data, isPending, isError, refetch } = useHeritageLocations();
  const { items: savedItems } = useSaved();

  const locations = data?.items;
  const selectedKeys = useMemo(() => new Set(selected.map(stopKey)), [selected]);
  const words = useMemo(() => searchWords(debouncedQuery), [debouncedQuery]);
  const trimmed = words.join(' ');

  // 이름·지역으로 찾은 곳 전체 (지도는 이것을 다 쓰고, 목록은 앞부분만 보여준다)
  const matches = useMemo(() => {
    if (!locations) return [];
    if (words.length === 0) return locations;
    return locations.filter((item) => matchesHeritage(item, words));
  }, [locations, words]);

  const results = useMemo(() => {
    if (!locations) return [];
    if (!trimmed) {
      const byKey = new Map(locations.map((item) => [stopKey(item), item]));
      return savedItems.map((saved) => byKey.get(stopKey(saved))).filter((item): item is RoadStop => Boolean(item));
    }
    return matches.slice(0, SEARCH_LIMIT);
  }, [locations, savedItems, trimmed, matches]);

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
          : '저장(♡)한 국가유산이 없어요. 위 검색창에서 이름이나 지역으로 찾거나, 지도에서 골라 보세요.'}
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
            placeholder="이름이나 지역으로 찾기 (예: 경주 석탑)"
            placeholderTextColor={theme.colors.grey3}
            style={[styles.searchInput, { color: theme.colors.black }]}
            autoCorrect={false}
            clearButtonMode="while-editing"
            returnKeyType="search"
          />
        </View>
        <View style={[styles.segment, { backgroundColor: theme.colors.grey4 }]}>
          {(['list', 'map'] as const).map((value) => {
            const on = mode === value;
            return (
              <TouchableOpacity
                key={value}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                activeOpacity={0.8}
                onPress={() => setMode(value)}
                style={[styles.segmentItem, on && { backgroundColor: theme.colors.background }]}
              >
                <Icon
                  name={value === 'list' ? 'list' : 'map-outline'}
                  size={15}
                  color={on ? theme.colors.black : theme.colors.grey0}
                />
                <Text style={[styles.segmentText, { color: on ? theme.colors.black : theme.colors.grey0 }]}>
                  {value === 'list' ? '목록' : '지도에서 고르기'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {mode === 'map' ? (
          locations ? (
            <StopPickerMap candidates={matches} query={trimmed} selected={selected} onToggle={onToggle} />
          ) : (
            <>{empty}</>
          )
        ) : (
          <>
            <Text style={[styles.sectionLabel, { color: theme.colors.grey0 }]}>
              {trimmed
                ? `검색 결과 ${matches.length.toLocaleString()}곳${matches.length > SEARCH_LIMIT ? ` 중 앞 ${SEARCH_LIMIT}곳 · 지도에서 모두 보기` : ''}`
                : '저장한 국가유산'}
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
          </>
        )}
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
  segment: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 9,
    padding: 2,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    paddingVertical: 7,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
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
