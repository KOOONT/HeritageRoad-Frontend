import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Button, useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../common/NetworkImage';
import { QuestChapter } from '../../constants/quests';
import { STAMP_COLOR } from '../../constants/ui';
import { useWatchLocation } from '../../hooks/guide/useWatchLocation';
import { useVisits } from '../../hooks/visits/useVisits';
import { openDirections } from '../../utils/directions';
import { distanceMeters, formatDistance } from '../../utils/geo';
import { isWithin } from '../../utils/visit';
import { t } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

type Props = {
  chapter: QuestChapter;
  label: string;
  first: boolean;
  onOpen: () => void;
};

/** 이 안에 들어오면 도착으로 본다. 도장 반경(사적 500m)으로 하면 옆 장소에서 미리 열린다. */
const ARRIVED_M = 200;
/** 오차가 이보다 크면 '정확한 위치'가 꺼진 것으로 보고 알려준다. */
const ROUGH_ACCURACY_M = 1000;

/** 이야기 속으로: 다음 장소로 가는 길. 도착하면 방문 도장을 찍고 이야기를 연다. */
const QuestTravelPage = ({ chapter, label, first, onOpen }: Props) => {
  const { theme } = useTheme();
  const { height } = useWindowDimensions();
  const { status, position } = useWatchLocation();
  const { addVisit, isVisited } = useVisits();
  const { stop } = chapter;

  const rough = position !== null && (position.accuracy ?? 0) > ROUGH_ACCURACY_M;
  const distance =
    position && !rough ? distanceMeters(position, { latitude: stop.lat, longitude: stop.lng }) : null;
  const arrived = distance !== null && isWithin(distance, position?.accuracy, ARRIVED_M);
  const visited = isVisited(stop);

  let headline = t('거리를 알 수 없어요');
  let caption = t('길찾기는 그대로 쓸 수 있어요');
  if (arrived) {
    headline = t('도착했어요');
    caption = visited ? t('이제 이야기를 열 수 있어요') : t('방문 도장도 함께 찍혀요');
  } else if (distance !== null) {
    headline = formatDistance(distance);
    caption = t('여기서 직선거리예요. 실제 길은 조금 더 멀어요');
  } else if (rough) {
    caption = t('휴대폰 설정에서 이 앱의 \'정확한 위치\'를 켜 주세요');
  } else if (status === 'locating') {
    headline = t('위치 찾는 중…');
    caption = t('하늘이 보이는 곳에서 더 빨라요');
  }

  const open = async () => {
    if (arrived && !visited) {
      await addVisit({
        kdcd: stop.kdcd,
        asno: stop.asno,
        ctcd: stop.ctcd,
        name: stop.name,
        kind: stop.kind,
        city: stop.city,
        district: stop.district,
        imageUrl: chapter.photo,
      });
    }
    onOpen();
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <NetworkImage uri={chapter.photo} proxyWidth={900} style={{ height: Math.round(height * 0.3) }} />
      <View style={styles.body}>
        <Text style={[styles.label, { color: theme.colors.primary }]}>{label}</Text>
        <Text
          accessibilityRole="header"
          lineBreakStrategyIOS="hangul-word"
          style={[styles.title, { color: theme.colors.black }]}
        >
          {first
            ? t('{name}에서 첫 이야기가 열려요', { name: heritageName(stop) })
            : t('{name}에서 다음 이야기가 열려요', { name: heritageName(stop) })}
        </Text>

        <View style={[styles.distance, { backgroundColor: theme.colors.grey5 }]}>
          <Text
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1}
            numberOfLines={1}
            style={[styles.headline, { color: arrived ? STAMP_COLOR : theme.colors.black }]}
          >
            {headline}
          </Text>
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.caption, { color: theme.colors.grey0 }]}>
            {caption}
          </Text>
        </View>

        {arrived ? (
          <Button
            onPress={open}
            color={STAMP_COLOR}
            containerStyle={styles.button}
            buttonStyle={styles.buttonBody}
            titleStyle={styles.buttonText}
          >
            {visited ? t('이야기 열기') : t('도장 찍고 이야기 열기')}
          </Button>
        ) : (
          <>
            <Button
              onPress={() => openDirections(stop.name, stop.lat, stop.lng)}
              containerStyle={styles.button}
              buttonStyle={styles.buttonBody}
              titleStyle={styles.buttonText}
            >
              {t('길찾기')}
            </Button>
            <TouchableOpacity accessibilityRole="button" hitSlop={8} onPress={open} style={styles.skip}>
              <Text lineBreakStrategyIOS="hangul-word" style={[styles.skipText, { color: theme.colors.grey0 }]}>
                {t('도착 확인 없이 이야기 열기')}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {status === 'denied' && (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.8}
            onPress={() => Linking.openSettings()}
            style={[styles.notice, { backgroundColor: theme.colors.grey5 }]}
          >
            <Text style={[styles.noticeTitle, { color: theme.colors.black }]}>{t('위치를 켜면 도착을 알려드려요')}</Text>
            <Text lineBreakStrategyIOS="hangul-word" style={[styles.noticeText, { color: theme.colors.grey0 }]}>
              {t('이 화면을 보는 동안에만 위치를 쓰고, 저장하거나 서버로 보내지 않아요. 눌러서 설정을 열 수 있어요.')}
            </Text>
          </TouchableOpacity>
        )}

        {(arrived ? [] : [chapter.travelNote, t('걸을 때는 화면 대신 길을 봐 주세요.')]).map(
          (note) =>
            note && (
              <View key={note} style={styles.note}>
                <Icon name="information-circle-outline" size={17} color={theme.colors.grey0} />
                <Text lineBreakStrategyIOS="hangul-word" style={[styles.noteText, { color: theme.colors.grey0 }]}>
                  {note}
                </Text>
              </View>
            ),
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 28,
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '800',
    marginTop: 8,
  },
  distance: {
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 18,
    marginTop: 18,
  },
  headline: {
    fontSize: 36,
    // 숫자와 한글의 높이가 달라서, 글자가 바뀔 때 버튼이 움직이지 않게 고정한다.
    height: 48,
    lineHeight: 48,
    fontWeight: '800',
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  button: {
    borderRadius: 12,
    marginTop: 14,
  },
  buttonBody: {
    minHeight: 54,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
  },
  skip: {
    alignSelf: 'center',
    paddingVertical: 16,
  },
  skipText: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  notice: {
    borderRadius: 12,
    padding: 16,
    marginTop: 4,
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  note: {
    flexDirection: 'row',
    marginTop: 12,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 6,
  },
});

export default QuestTravelPage;
