import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewToken,
} from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { KIND_COLORS } from '../common/HeritageRow';
import StopPickerMap from './StopPickerMap';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { useThumbnailMap, withImageWidth } from '../../hooks/nearby/useThumbnails';
import { useSaved } from '../../hooks/saved/useSaved';
import useDebounce from '../../hooks/search/useDebounce';
import { RoadStop } from '../../types';
import { matchesHeritage, searchWords } from '../../utils/heritageSearch';
import { stopKey } from '../../utils/road';
import { isVisitPlace } from '../../utils/visit';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

type Props = {
  visible: boolean;
  /** 코스에 넣은 장소 (순서대로) */
  selected: RoadStop[];
  onToggle: (stop: RoadStop) => void;
  onClose: () => void;
};

const SEARCH_LIMIT = 100;
/** 저장한 곳이 없을 때 눌러 볼 수 있는 검색어 */
const SUGGESTIONS = [t('경주'), t('종로구'), t('부여'), t('공주'), t('안동'), t('경북 석탑')];

/**
 * 코스에 넣을 장소 고르기.
 * - 목록: 검색어가 없으면 저장(♡)한 국가유산을, 있으면 이름·지역으로 전체에서 찾는다.
 * - 지도: 사진 핀을 눌러 고른다. 검색어를 넣으면 찾은 곳으로 지도가 옮겨 간다.
 */
const StopPicker = ({ visible, selected, onToggle, onClose }: Props) => {
  const { theme } = useTheme();
  const [mode, setMode] = useState<'list' | 'map'>('list');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);
  const { data, isPending, isError, refetch } = useHeritageLocations();
  const { items: savedItems } = useSaved();

  const locations = useMemo(() => data?.items.filter(isVisitPlace), [data]);
  const selectedKeys = useMemo(() => new Set(selected.map(stopKey)), [selected]);
  const words = useMemo(() => searchWords(debouncedQuery), [debouncedQuery]);
  const trimmed = words.join(' ');

  // 이름·지역으로 찾은 곳 전체 (지도는 이것을 다 쓰고, 목록은 앞부분만 보여준다)
  const matches = useMemo(() => {
    if (!locations) return [];
    if (words.length === 0) return locations;
    return locations.filter((item) => matchesHeritage(item, words));
  }, [locations, words]);

  // 목록에서 화면에 보이는 줄의 사진만 받아 온다.
  const [visibleKeys, setVisibleKeys] = useState<string[]>([]);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setVisibleKeys(viewableItems.map((token) => stopKey(token.item as RoadStop)));
  }).current;
  const thumbnailOf = useThumbnailMap(mode === 'list' ? visibleKeys : []);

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
          {t('목록을 불러오지 못했어요. 눌러서 다시 시도')}
        </Text>
      </TouchableOpacity>
    );
  } else if (results.length === 0) {
    empty = (
      <View style={styles.emptyBox}>
        <Icon name={trimmed ? 'search-outline' : 'heart-outline'} size={36} color={theme.colors.grey3} />
        <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
          {trimmed
            ? t('찾는 국가유산이 없어요.\n위치가 있고 찾아갈 수 있는 곳만 넣을 수 있어요.')
            : t('저장(♡)한 국가유산이 아직 없어요.\n이름이나 지역으로 찾거나, 지도에서 골라 보세요.')}
        </Text>
        <View style={styles.suggestions}>
          {SUGGESTIONS.map((word) => (
            <TouchableOpacity
              key={word}
              accessibilityRole="button"
              accessibilityLabel={t('{word} 찾기', { word })}
              activeOpacity={0.8}
              onPress={() => setQuery(word)}
              style={[styles.suggestion, { backgroundColor: theme.colors.grey5, borderColor: theme.colors.grey4 }]}
            >
              <Text style={[styles.suggestionText, { color: theme.colors.black }]}>{word}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.black }]}>{t('장소 추가')}</Text>
          <TouchableOpacity accessibilityRole="button" onPress={onClose} hitSlop={8}>
            <Text style={[styles.done, { color: theme.colors.primary }]}>
              {t('완료 ({count})', { count: selectedKeys.size })}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.searchBox, { backgroundColor: theme.colors.grey4 }]}>
          <Icon name="search" size={18} color={theme.colors.grey3} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('이름이나 지역으로 찾기 (예: 경주 석탑)')}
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
                  {value === 'list' ? t('목록') : t('지도에서 고르기')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {selected.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.strip}
            contentContainerStyle={styles.stripContent}
          >
            {selected.map((stop, index) => (
              <TouchableOpacity
                key={stopKey(stop)}
                accessibilityRole="button"
                accessibilityLabel={t('코스 {index}번째 {name}, 눌러서 빼기', {
                  index: index + 1,
                  name: heritageName(stop),
                })}
                activeOpacity={0.8}
                onPress={() => onToggle(stop)}
                style={[styles.stripChip, { backgroundColor: theme.colors.grey5, borderColor: theme.colors.grey4 }]}
              >
                <View style={[styles.stripNumber, { backgroundColor: theme.colors.primary }]}>
                  <Text style={styles.stripNumberText}>{index + 1}</Text>
                </View>
                <Text numberOfLines={1} style={[styles.stripName, { color: theme.colors.black }]}>
                  {heritageName(stop)}
                </Text>
                <Icon name="close" size={14} color={theme.colors.grey0} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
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
                ? matches.length > SEARCH_LIMIT
                  ? t('검색 결과 {count}곳 중 앞 {limit}곳 · 지도에서 모두 보기', {
                      count: matches.length.toLocaleString(),
                      limit: SEARCH_LIMIT,
                    })
                  : t('검색 결과 {count}곳', { count: matches.length.toLocaleString() })
                : t('저장한 국가유산')}
            </Text>
            <FlatList
              data={results}
              keyExtractor={stopKey}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={empty ? <>{empty}</> : null}
              onViewableItemsChanged={onViewableItemsChanged}
              renderItem={({ item }) => {
                const order = selected.findIndex((stop) => stopKey(stop) === stopKey(item)) + 1;
                const kindColor = KIND_COLORS[item.kdcd] ?? theme.colors.primary;
                const imageUrl = thumbnailOf(stopKey(item));
                return (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: order > 0 }}
                    accessibilityLabel={`${heritageName(item)}, ${translate(item.kind)}${order > 0 ? t(', 코스 {order}번째', { order }) : ''}`}
                    onPress={() => onToggle(item)}
                    style={[styles.row, order > 0 && { backgroundColor: theme.colors.grey5 }]}
                  >
                    {imageUrl ? (
                      <Image source={{ uri: withImageWidth(imageUrl, 160) }} style={styles.thumb} />
                    ) : (
                      <View style={[styles.thumb, styles.thumbEmpty, { backgroundColor: theme.colors.grey4 }]}>
                        <Icon name="image-outline" size={18} color={theme.colors.grey3} />
                      </View>
                    )}
                    <View style={styles.rowBody}>
                      <Text numberOfLines={1} style={[styles.rowName, { color: theme.colors.black }]}>
                        {heritageName(item)}
                      </Text>
                      <View style={styles.metaRow}>
                        <View style={[styles.kindBadge, { borderColor: kindColor }]}>
                          <Text style={[styles.kindText, { color: kindColor }]}>{translate(item.kind)}</Text>
                        </View>
                        <Text numberOfLines={1} style={[styles.rowMeta, { color: theme.colors.grey0 }]}>
                          {formatRegion(item.city, item.district)}
                        </Text>
                      </View>
                    </View>
                    {order > 0 ? (
                      <View style={[styles.orderBadge, { backgroundColor: theme.colors.primary }]}>
                        <Text style={styles.orderText}>{order}</Text>
                      </View>
                    ) : (
                      <View style={[styles.addBadge, { borderColor: theme.colors.grey3 }]}>
                        <Icon name="add" size={18} color={theme.colors.grey0} />
                      </View>
                    )}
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
  strip: {
    flexGrow: 0,
    marginTop: 10,
  },
  stripContent: {
    paddingHorizontal: 16,
  },
  stripChip: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 180,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingLeft: 4,
    paddingRight: 8,
    paddingVertical: 4,
    marginRight: 6,
  },
  stripNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripNumberText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  stripName: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
    marginRight: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
  },
  thumbEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  kindBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginRight: 6,
  },
  kindText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  rowMeta: {
    flex: 1,
    fontSize: 12,
  },
  orderBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  addBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 16,
  },
  suggestion: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
    margin: 4,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default StopPicker;
