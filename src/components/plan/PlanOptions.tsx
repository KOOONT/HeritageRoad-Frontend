import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { PLAN_TIMES, PlanTime, PlanTravel } from '../../utils/coursePlan';
import { t } from '../../i18n';

const TRAVELS: { id: PlanTravel; label: string; icon: string }[] = [
  { id: 'walk', label: t('걸어서'), icon: 'walk' },
  { id: 'car', label: t('차로'), icon: 'car' },
];

type SegmentProps<T extends string> = {
  items: { id: T; label: string; icon?: string }[];
  value: T;
  onChange: (id: T) => void;
};

const Segment = <T extends string>({ items, value, onChange }: SegmentProps<T>) => {
  const { theme } = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.segment, { backgroundColor: theme.colors.grey5 }]}>
      {items.map((item) => {
        const on = item.id === value;
        const color = on ? theme.colors.primary : theme.colors.grey0;
        return (
          <TouchableOpacity
            key={item.id}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: on }}
            activeOpacity={0.8}
            onPress={() => onChange(item.id)}
            style={[styles.item, on && [styles.itemOn, { backgroundColor: theme.colors.background }]]}
          >
            {item.icon && <Icon name={item.icon} size={16} color={color} style={styles.icon} />}
            <Text maxFontSizeMultiplier={1.6} style={[styles.text, { color }, on && styles.textOn]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

type Props = {
  /** 출발하는 곳 */
  from: string;
  time: PlanTime;
  travel: PlanTravel;
  onChangeTime: (time: PlanTime) => void;
  onChangeTravel: (travel: PlanTravel) => void;
};

/** 코스를 만드는 조건: 쓸 수 있는 시간과 이동 방법 */
const PlanOptions = ({ from, time, travel, onChangeTime, onChangeTravel }: Props) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.question, { color: theme.colors.black }]}>
        {t('{from}에서 출발해요. 시간이 얼마나 있나요?', { from })}
      </Text>
      <Segment items={PLAN_TIMES} value={time} onChange={onChangeTime} />
      <Segment items={TRAVELS} value={travel} onChange={onChangeTravel} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    // 머리글이 내용 위를 조금 덮어서 넉넉히 띄운다.
    paddingTop: 22,
    paddingBottom: 12,
  },
  question: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    marginTop: 8,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 8,
  },
  itemOn: {
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  icon: {
    marginRight: 5,
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
  },
  textOn: {
    fontWeight: 'bold',
  },
});

export default PlanOptions;
