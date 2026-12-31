import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import StopPicker from '../../components/roads/StopPicker';
import { KIND_COLORS } from '../../components/common/HeritageRow';
import { DEFAULT_ROAD_TITLE, MAX_ROAD_STOPS, MAX_ROAD_TITLE, useRoads } from '../../hooks/roads/useRoads';
import { useHeritageLocations } from '../../hooks/nearby/useHeritageLocations';
import { RoadStop } from '../../types';
import { resolveStops, stopKey } from '../../utils/road';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';
import { formatRegion } from '../../utils/region';

/**
 * 코스 만들기·고치기.
 * params.id가 있으면 그 코스를 고치고, 없으면 새로 만든다.
 * params.add(kdcd-asno-ctcd)가 있으면 그 장소를 넣은 채로 시작한다. (상세 화면의 "코스에 담기")
 */
const RoadEdit = () => {
  const { id, add } = useLocalSearchParams<{ id?: string; add?: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { theme } = useTheme();
  const { getRoad, saveRoad } = useRoads();
  const { data: locations } = useHeritageLocations();
  const existing = getRoad(id);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [stops, setStops] = useState<RoadStop[]>(existing?.stops ?? []);
  const [pickerVisible, setPickerVisible] = useState(false);

  // 상세 화면에서 "새 코스"로 왔으면 그 장소를 먼저 넣는다.
  useEffect(() => {
    if (!existing && add && stops.length === 0) {
      const initial = resolveStops(add, locations?.items);
      if (initial.length) setStops(initial);
    }
  }, [add, locations]);

  const selectedKeys = useMemo(() => new Set(stops.map(stopKey)), [stops]);

  const save = () => {
    if (stops.length === 0) {
      Alert.alert(t('장소를 추가해 주세요'), t('코스에는 한 곳 이상 들어가야 해요.'));
      return;
    }
    const saved = saveRoad({ id: existing?.id, title, stops });
    if (existing) {
      router.back();
    } else {
      router.replace({ pathname: '/roads/[id]', params: { id: saved.id } });
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: existing ? t('코스 편집') : t('새 코스'),
      headerRight: () => (
        <TouchableOpacity accessibilityRole="button" onPress={save} hitSlop={8} style={styles.headerButton}>
          <Text style={[styles.headerSave, { color: theme.colors.primary }]}>{t('저장')}</Text>
        </TouchableOpacity>
      ),
    });
  });

  const toggleStop = (stop: RoadStop) => {
    const key = stopKey(stop);
    if (selectedKeys.has(key)) {
      setStops((prev) => prev.filter((item) => stopKey(item) !== key));
      return;
    }
    if (stops.length >= MAX_ROAD_STOPS) {
      Alert.alert(t('더 넣을 수 없어요'), t('코스에는 최대 {max}곳까지 넣을 수 있어요.', { max: MAX_ROAD_STOPS }));
      return;
    }
    setStops((prev) => [...prev, stop]);
  };

  const move = (index: number, delta: number) => {
    setStops((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const remove = (index: number) => setStops((prev) => prev.filter((_, i) => i !== index));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.label, { color: theme.colors.grey0 }]}>{t('코스 이름')}</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={DEFAULT_ROAD_TITLE}
            placeholderTextColor={theme.colors.grey3}
            maxLength={MAX_ROAD_TITLE}
            style={[styles.titleInput, { color: theme.colors.black, borderColor: theme.colors.grey4 }]}
            returnKeyType="done"
          />
          <Text style={[styles.hint, { color: theme.colors.grey3 }]}>
            {t('공유하면 링크를 받은 사람 누구나 코스 이름을 볼 수 있어요.')}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('코스 순서')}</Text>
            <Text style={[styles.count, { color: theme.colors.grey0 }]}>{`${stops.length} / ${MAX_ROAD_STOPS}`}</Text>
          </View>

          {stops.length === 0 && (
            <Text style={[styles.emptyText, { color: theme.colors.grey0 }]}>
              {t('아래 버튼으로 가고 싶은 곳을 넣어 보세요. 넣은 순서대로 코스가 만들어져요.')}
            </Text>
          )}

          {stops.map((stop, index) => (
            <View key={stopKey(stop)} style={[styles.stopRow, { borderColor: theme.colors.grey4 }]}>
              <View style={[styles.number, { backgroundColor: theme.colors.primary }]}>
                <Text allowFontScaling={false} style={styles.numberText}>{index + 1}</Text>
              </View>
              <View style={styles.stopBody}>
                <Text numberOfLines={1} style={[styles.stopName, { color: theme.colors.black }]}>
                  {heritageName(stop)}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.stopMeta, { color: KIND_COLORS[stop.kdcd] ?? theme.colors.grey0 }]}
                >
                  {translate(stop.kind)}
                  <Text
                    style={{ color: theme.colors.grey0 }}
                  >{`  ${formatRegion(stop.city, stop.district)}`}</Text>
                </Text>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={t('{name} 앞으로', { name: heritageName(stop) })}
                disabled={index === 0}
                onPress={() => move(index, -1)}
                hitSlop={4}
                style={styles.iconButton}
              >
                <Icon name="arrow-up" size={20} color={index === 0 ? theme.colors.grey4 : theme.colors.black} />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={t('{name} 뒤로', { name: heritageName(stop) })}
                disabled={index === stops.length - 1}
                onPress={() => move(index, 1)}
                hitSlop={4}
                style={styles.iconButton}
              >
                <Icon
                  name="arrow-down"
                  size={20}
                  color={index === stops.length - 1 ? theme.colors.grey4 : theme.colors.black}
                />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={t('{name} 빼기', { name: heritageName(stop) })}
                onPress={() => remove(index)}
                hitSlop={4}
                style={styles.iconButton}
              >
                <Icon name="close-circle" size={22} color={theme.colors.grey3} />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.8}
            onPress={() => setPickerVisible(true)}
            style={[styles.addButton, { borderColor: theme.colors.primary }]}
          >
            <Icon name="add" size={20} color={theme.colors.primary} />
            <Text style={[styles.addText, { color: theme.colors.primary }]}>{t('장소 추가')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <StopPicker
        visible={pickerVisible}
        selected={stops}
        onToggle={toggleStop}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  headerButton: {
    paddingHorizontal: 6,
    height: 34,
    justifyContent: 'center',
  },
  headerSave: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  count: {
    fontSize: 13,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    marginVertical: 8,
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopBody: {
    flex: 1,
    marginRight: 4,
  },
  stopName: {
    fontSize: 15,
    fontWeight: '600',
  },
  stopMeta: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addText: {
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 4,
  },
});

export default RoadEdit;
