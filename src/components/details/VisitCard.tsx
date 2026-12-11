import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { STAMP_COLOR } from '../../constants/ui';
import { useVisits } from '../../hooks/visits/useVisits';
import { Visit } from '../../types';
import { formatDistance, LatLng } from '../../utils/geo';
import { checkVisit, formatVisitDate, visitRadiusMeters } from '../../utils/visit';

type Props = {
  item: Omit<Visit, 'visitedAt'>;
  location: LatLng;
};

/** 상세 화면의 방문 도장. 가까이 있을 때만 찍을 수 있다. */
const VisitCard = ({ item, location }: Props) => {
  const { theme } = useTheme();
  const router = useRouter();
  const { loaded, getVisit, addVisit, removeVisit } = useVisits();
  const [checking, setChecking] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const visit = getVisit(item);

  const stamp = async () => {
    if (checking) return;
    setChecking(true);
    const check = await checkVisit(location, item.kdcd);
    if (check.result === 'arrived') {
      await addVisit(item);
      // 도장을 꾹 찍는 느낌
      scale.setValue(1.8);
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
    }
    setChecking(false);

    if (check.result === 'far') {
      Alert.alert(
        '아직 조금 멀어요',
        `지금 위치에서 약 ${formatDistance(check.distance)} 떨어져 있어요. ${formatDistance(visitRadiusMeters(item.kdcd))} 안으로 가면 도장을 찍을 수 있어요.`,
        [{ text: '확인' }],
      );
    } else if (check.result === 'denied') {
      Alert.alert('위치 권한이 필요해요', '가까이 있는지 확인할 때만 위치를 쓰고, 저장하거나 서버로 보내지 않아요.', [
        { text: '닫기', style: 'cancel' },
        ...(check.canAskAgain ? [] : [{ text: '설정 열기', onPress: () => Linking.openSettings() }]),
      ]);
    } else if (check.result === 'unavailable') {
      Alert.alert('현재 위치를 확인하지 못했어요', '위치 서비스가 켜져 있는지 확인하고 다시 시도해 주세요.', [
        { text: '확인' },
      ]);
    }
  };

  const confirmRemove = () => {
    Alert.alert('도장 지우기', `'${item.name}' 방문 도장을 지울까요?`, [
      { text: '취소', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: () => removeVisit(item) },
    ]);
  };

  if (!loaded) return null;

  if (visit) {
    return (
      <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
        <Animated.View style={[styles.stamp, { transform: [{ scale }, { rotate: '-10deg' }] }]}>
          <Text style={styles.stampText}>방문</Text>
        </Animated.View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${formatVisitDate(visit.visitedAt)} 방문, 도장첩 보기`}
          activeOpacity={0.7}
          style={styles.body}
          onPress={() => router.push('/stamps')}
        >
          <Text style={[styles.title, { color: theme.colors.black }]}>다녀온 곳이에요</Text>
          <Text style={[styles.text, { color: theme.colors.grey0 }]}>
            {`${formatVisitDate(visit.visitedAt)} · 도장첩 보기`}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="방문 도장 지우기"
          hitSlop={10}
          onPress={confirmRemove}
        >
          <Icon name="trash-outline" size={19} color={theme.colors.grey3} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.stamp, styles.stampEmpty, { borderColor: theme.colors.grey3 }]}>
        <Icon name="footsteps-outline" size={22} color={theme.colors.grey3} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.colors.black }]}>지금 여기 계신가요?</Text>
        <Text style={[styles.text, { color: theme.colors.grey0 }]}>
          {`${formatDistance(visitRadiusMeters(item.kdcd))} 안에서 방문 도장을 찍어요`}
        </Text>
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="방문 도장 찍기"
        accessibilityState={{ busy: checking }}
        activeOpacity={0.8}
        disabled={checking}
        onPress={stamp}
        style={styles.button}
      >
        {checking ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>도장 찍기</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  stamp: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: STAMP_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stampEmpty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  stampText: {
    color: STAMP_COLOR,
    fontSize: 15,
    fontWeight: '900',
  },
  body: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  text: {
    fontSize: 13,
    marginTop: 2,
  },
  button: {
    minWidth: 84,
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: STAMP_COLOR,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default VisitCard;
