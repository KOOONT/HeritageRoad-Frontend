import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Skeleton, useTheme } from '@rneui/themed';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';

import { HeritageDetails, HeritageEnglish } from '../../types';
import { setSelectedData } from '../../redux/slices/mapSlice';
import Images from '../../components/details/Images';
import NarrationBar from '../../components/details/NarrationBar';
import SaveButton from '../../components/details/SaveButton';
import TextSizeControl from '../../components/details/TextSizeControl';
import VisitCard from '../../components/details/VisitCard';
import MissionNote from '../../components/missions/MissionNote';
import PalaceLink from '../../components/palaces/PalaceLink';
import PlaceStories from '../../components/stories/PlaceStories';
import { KIND_COLORS } from '../../components/common/HeritageRow';
import { useNarration } from '../../hooks/narration/useNarration';
import { useTextScale } from '../../hooks/settings/useTextScale';
import { openDirections } from '../../utils/directions';
import { toParagraphs } from '../../utils/narration';
import { formatRegion } from '../../utils/region';
import { isVisitPlace, isWildlife } from '../../utils/visit';
import { isEnglish, pick, t, translate } from '../../i18n';
import { districtName, heritageName, itemName } from '../../i18n/heritage';

const APP_STORE_URL = 'https://apps.apple.com/app/id6785554395';
const COLLAPSED_PARAGRAPHS = 2;

/** "19850108" → "1985년 1월 8일" */
const formatDate = (raw?: string) => {
  if (!raw || raw.length < 8) return '';
  const year = raw.substring(0, 4);
  const month = Number(raw.substring(4, 6));
  const day = Number(raw.substring(6, 8));
  if (!month || !day) return t('{year}년', { year });
  if (isEnglish) {
    return new Date(Number(year), month - 1, day).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  return `${year}년 ${month}월 ${day}일`;
};

/** 'science technology' → 'Science technology' */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const Details = () => {
  const [expanded, setExpanded] = useState(false);

  const { id, name, kdcd, ctcd } = useLocalSearchParams<{
    id: string;
    name: string;
    kdcd: string;
    ctcd: string;
  }>();

  const { theme } = useTheme();
  const { textScale } = useTextScale();
  const router = useRouter();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const { isPending, isError, isSuccess, data } = useQuery({
    // 지정번호(id)는 종목마다 겹친다. (국보 1호 숭례문, 보물 1호 흥인지문)
    queryKey: ['details', kdcd, id, ctcd],
    queryFn: async (): Promise<HeritageDetails> => {
      const response = await fetch(`${apiBaseUrl}/api/heritage-detail/${id}/${kdcd}/${ctcd}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
  });

  // 영어 이름과 설명. 아직 영어가 없는 곳이 있어서, 없는 값은 한국어로 보여준다.
  const { data: english, isLoading: isEnglishLoading } = useQuery({
    queryKey: ['details-english', kdcd, id, ctcd],
    queryFn: async (): Promise<HeritageEnglish> => {
      const response = await fetch(`${apiBaseUrl}/api/heritage-detail-english/${id}/${kdcd}/${ctcd}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    enabled: isEnglish,
  });

  const hasLocation = Boolean(data) && Number(data?.latitude) !== 0 && Number(data?.longitude) !== 0;
  const content = english?.content || data?.content;
  const contentLanguage = english?.content ? 'en' : 'ko';
  const paragraphs = useMemo(() => toParagraphs(content, contentLanguage), [content, contentLanguage]);
  const sentences = useMemo(() => paragraphs.flat(), [paragraphs]);
  const narration = useNarration(sentences, contentLanguage);
  const narrating = narration.status === 'playing' || narration.status === 'paused';

  const startNarration = () => {
    setExpanded(true); // 읽는 문장이 접힌 곳에 있으면 보이지 않는다.
    narration.play();
  };

  useEffect(() => {
    navigation.setOptions({ title: heritageName({ kdcd, asno: id, name }) });
  }, [kdcd, id, name]);

  // 저장(♡)과 방문 도장에 남기는 정보
  const summary = data && {
    // 목록·주변 화면과 같은 키가 되도록 이동할 때 받은 코드를 우선 쓴다.
    kdcd: kdcd || data.ccbaKdcd,
    asno: id || data.ccbaAsno,
    ctcd: ctcd || data.ccbaCtcd,
    name: data.ccbaMnm1 || name,
    kind: data.ccmaName,
    city: data.ccbaCtcdNm,
    district: data.ccsiName,
    imageUrl: data.images?.[0]?.imageUrl ?? data.imageUrl ?? undefined,
  };

  useEffect(() => {
    if (!isSuccess || !summary) return;
    if (hasLocation) {
      dispatch(setSelectedData(data));
    }
    navigation.setOptions({
      headerRight: () => <SaveButton item={summary} circle={false} size={24} />,
    });
  }, [data]);

  if (isPending || isEnglishLoading) {
    return (
      <View style={[styles.skeletonContainer, { backgroundColor: theme.colors.background }]}>
        <Skeleton animation="pulse" height={300} style={styles.skeleton} />
        <Skeleton animation="pulse" height={110} style={styles.skeleton} />
        <Skeleton animation="pulse" height={56} style={styles.skeleton} />
        <Skeleton animation="pulse" height={180} style={styles.skeleton} />
      </View>
    );
  }

  if (isError || !data || !summary) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.black }]}>{t('국가유산 상세 정보를 불러오지 못했습니다.')}</Text>
      </View>
    );
  }

  // 좌표 목록에 있고 찾아가도 되는 곳만 코스에 담거나 도장을 찍을 수 있다.
  const isRoadPlace = hasLocation && isVisitPlace(summary);

  const wildlife = isWildlife(summary);

  const detailImages = data.images?.length
    ? data.images
    : data.imageUrl
      ? [{ imageUrl: data.imageUrl, description: data.ccbaMnm1 }]
      : [];

  const kindColor = KIND_COLORS[data.ccbaKdcd] ?? theme.colors.primary;
  const title = english?.name || itemName(data);
  const address = english?.address || data.ccbaLcad;
  const kind = translate(data.ccmaName);
  const kindLabel = data.crltsnoNm ? t('{kind} 제{number}호', { kind, number: data.crltsnoNm }) : kind;
  const region = formatRegion(data.ccbaCtcdNm, data.ccsiName);
  const category = english?.categories.length
    ? english.categories.map(capitalize).join(' · ')
    : pick([data.gcodeName, data.bcodeName, data.mcodeName, data.scodeName].filter(Boolean).join(' · '), '');
  const designatedAt = formatDate(data.ccbaAsdt);

  // 영어 자료가 없으면 옮길 수 있는 값만 옮기고, 분류와 수량처럼 한국어로만 있는 값은 뺀다.
  const infoRows = [
    { icon: 'time-outline', label: t('시대'), value: english?.era || translate(data.ccceName ?? '') },
    { icon: 'pricetag-outline', label: t('분류'), value: category },
    { icon: 'ribbon-outline', label: t('지정일'), value: designatedAt },
    { icon: 'location-outline', label: t('소재지'), value: address },
    { icon: 'cube-outline', label: t('수량'), value: english?.quantity || pick(data.ccbaQuan, '') },
    { icon: 'business-outline', label: t('관리'), value: english?.admin || districtName(data.ccbaCtcdNm, data.ccbaAdmin) },
  ].filter((row) => row.value && row.value.trim());

  const visibleParagraphs = expanded ? paragraphs : paragraphs.slice(0, COLLAPSED_PARAGRAPHS);
  const canExpand = paragraphs.length > COLLAPSED_PARAGRAPHS;
  // 문단마다 첫 문장이 전체에서 몇 번째인지
  const sentenceOffset = (paragraphIndex: number) =>
    paragraphs.slice(0, paragraphIndex).reduce((sum, paragraph) => sum + paragraph.length, 0);

  const openMap = () => {
    router.push({
      pathname: '/maps/[latP]',
      params: {
        latP: data.latitude,
        lngP: data.longitude,
        idP: data.ccbaAsno,
        titleP: title,
        subTitleP: translate(data.ccmaName),
        imageP: data.images?.[0]?.imageUrl ?? data.imageUrl ?? '',
      },
    });
  };

  const share = () => {
    const lines = [`${title} (${kindLabel})`, address, '', t('Heritage Road에서 보기: {url}', { url: APP_STORE_URL })];
    Share.share({ message: lines.filter((line) => line !== undefined).join('\n') }).catch(() => {});
  };

  const actions = [
    ...(hasLocation
      ? [
          { icon: 'map-outline', label: t('지도'), onPress: openMap },
        ]
      : []),
    ...(hasLocation && !wildlife
      ? [
          {
            icon: 'navigate-outline',
            label: t('길찾기'),
            onPress: () => openDirections(data.ccbaMnm1, data.latitude, data.longitude),
          },
        ]
      : []),
    // 공유 링크도 좌표 목록으로 장소를 찾는다.
    ...(isRoadPlace
      ? [
          {
            icon: 'trail-sign-outline',
            label: t('코스에 담기'),
            onPress: () =>
              router.push({
                pathname: '/roads/add',
                params: {
                  key: `${summary.kdcd}-${summary.asno}-${summary.ctcd}`,
                  name: title,
                },
              }),
          },
        ]
      : []),
    { icon: 'share-outline', label: t('공유'), onPress: share },
  ];

  const bodySize = 17 * textScale;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {detailImages.length > 0 && <Images imageArr={detailImages} videoUrl={data.videoUrl ? data.videoUrl : null} />}

        {/* 이름 */}
        <View style={[styles.card, styles.headerCard, { backgroundColor: theme.colors.background }]}>
          <View style={styles.badgeRow}>
            <View style={[styles.kindBadge, { backgroundColor: kindColor }]}>
              <Text style={styles.kindText}>{kindLabel}</Text>
            </View>
            {data.ccbaCncl === 'Y' && (
              <View style={[styles.kindBadge, { backgroundColor: theme.colors.grey3 }]}>
                <Text style={styles.kindText}>{t('지정 해제')}</Text>
              </View>
            )}
          </View>
          <Text
            // 'Cheomseongdae'처럼 긴 영어 이름이 낱말 중간에서 끊기지 않게 한다.
            maxFontSizeMultiplier={pick(undefined, 1.4)}
            style={[styles.name, { color: theme.colors.black, fontSize: 25 * textScale, lineHeight: 33 * textScale }]}
          >
            {title}
          </Text>
          {!isEnglish && Boolean(data.ccbaMnm2) && (
            <Text style={[styles.subName, { color: theme.colors.grey0, fontSize: 14 * textScale }]}>
              {data.ccbaMnm2}
            </Text>
          )}
          {Boolean(region) && (
            <View style={styles.regionRow}>
              <Icon name="location-sharp" size={15} color={theme.colors.primary} />
              <Text style={[styles.regionText, { color: theme.colors.black, fontSize: 15 * textScale }]}>{region}</Text>
            </View>
          )}

          <View style={[styles.actions, { borderTopColor: theme.colors.grey4 }]}>
            {actions.map((action) => (
              <TouchableOpacity
                key={action.label}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                activeOpacity={0.7}
                style={styles.action}
                onPress={action.onPress}
              >
                <View style={[styles.actionIcon, { backgroundColor: theme.colors.grey5 }]}>
                  <Icon name={action.icon} size={21} color={theme.colors.primary} />
                </View>
                <Text
                  lineBreakStrategyIOS="hangul-word"
                  maxFontSizeMultiplier={pick(1.5, 1.2)}
                  style={[styles.actionLabel, { color: theme.colors.black }]}
                >
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {isRoadPlace && (
          <VisitCard item={summary} location={{ latitude: Number(data.latitude), longitude: Number(data.longitude) }} />
        )}

        {wildlife && (
          <View style={[styles.wildlife, { backgroundColor: theme.colors.background }]}>
            <Icon name="paw-outline" size={20} color={theme.colors.primary} />
            <Text lineBreakStrategyIOS="hangul-word" style={[styles.wildlifeText, { color: theme.colors.black }]}>
              {t('동물이 사는 곳이에요. 직접 찾아가기보다 사진과 소개로 만나 주세요.')}
            </Text>
          </View>
        )}

        {isRoadPlace && <MissionNote item={summary} />}

        <PalaceLink placeId={`${summary.kdcd}-${summary.asno}-${summary.ctcd}`} style={styles.stories} />
        <PlaceStories placeId={`${summary.kdcd}-${summary.asno}-${summary.ctcd}`} style={styles.stories} />

        {/* 기본 정보 */}
        {infoRows.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('기본 정보')}</Text>
            {infoRows.map((row, index) => (
              <View
                key={row.label}
                style={[
                  styles.infoRow,
                  index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.grey4 },
                ]}
              >
                <Icon name={row.icon} size={18} color={theme.colors.grey0} style={styles.infoIcon} />
                <Text style={[styles.infoLabel, { color: theme.colors.grey0, fontSize: 14 * textScale }]}>
                  {row.label}
                </Text>
                <Text
                  selectable
                  lineBreakStrategyIOS="hangul-word"
                  style={[
                    styles.infoValue,
                    { color: theme.colors.black, fontSize: 15 * textScale, lineHeight: 22 * textScale },
                  ]}
                >
                  {row.value}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* 소개 */}
        {paragraphs.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.colors.background }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, styles.sectionTitleInline, { color: theme.colors.black }]}>{t('소개')}</Text>
              <TextSizeControl />
            </View>
            <NarrationBar
              status={narration.status}
              rate={narration.rate}
              onPlay={startNarration}
              onPause={narration.pause}
              onReset={narration.reset}
              onChangeRate={narration.changeRate}
            />
            {isEnglish && contentLanguage === 'ko' && (
              <Text style={[styles.koreanOnly, { color: theme.colors.grey0, fontSize: 14 * textScale }]}>
                {t('아직 영어 소개가 없어서 한국어 소개를 보여드려요.')}
              </Text>
            )}
            {visibleParagraphs.map((paragraph, index) => (
              <Text
                key={index}
                selectable
                lineBreakStrategyIOS="hangul-word"
                style={[
                  styles.paragraph,
                  { color: theme.colors.black, fontSize: bodySize, lineHeight: Math.round(bodySize * 1.7) },
                ]}
              >
                {paragraph.map((sentence, sentenceIndex) => {
                  const current = narrating && sentenceOffset(index) + sentenceIndex === narration.index;
                  return (
                    <React.Fragment key={sentenceIndex}>
                      {sentenceIndex > 0 && ' '}
                      <Text style={current && styles.currentSentence}>{sentence}</Text>
                    </React.Fragment>
                  );
                })}
              </Text>
            ))}
            {canExpand && (
              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.7}
                style={[styles.moreButton, { borderColor: theme.colors.grey4 }]}
                onPress={() => setExpanded(!expanded)}
              >
                <Text style={[styles.moreText, { color: theme.colors.primary }]}>
                  {expanded ? t('접기') : t('소개 전체 보기')}
                </Text>
                <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        )}

        <Text style={[styles.source, { color: theme.colors.grey3 }]}>{t('자료 출처: 국가유산청')}</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  koreanOnly: {
    marginTop: 12,
    lineHeight: 20,
  },
  wildlife: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  wildlifeText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    lineHeight: 20,
  },
  container: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 14,
    padding: 18,
  },
  stories: {
    marginHorizontal: 12,
    marginTop: 12,
  },
  headerCard: {
    paddingBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  kindBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
  },
  kindText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  name: {
    fontWeight: '800',
  },
  subName: {
    marginTop: 4,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  regionText: {
    marginLeft: 4,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  action: {
    alignItems: 'center',
    paddingVertical: 4,
    minWidth: 72,
    flexShrink: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionTitleInline: {
    marginBottom: 0,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  infoIcon: {
    marginTop: 1,
    marginRight: 8,
  },
  infoLabel: {
    width: pick(56, 86),
    marginTop: 1,
  },
  infoValue: {
    flex: 1,
    fontWeight: '500',
  },
  paragraph: {
    marginBottom: 14,
  },
  currentSentence: {
    backgroundColor: 'rgba(2, 203, 221, 0.28)',
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 14,
    marginTop: 2,
  },
  moreText: {
    fontSize: 15,
    fontWeight: '600',
    marginRight: 4,
  },
  source: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 18,
  },
  skeletonContainer: {
    flex: 1,
    alignItems: 'center',
  },
  skeleton: {
    width: '100%',
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 15,
    textAlign: 'center',
  },
});

export default Details;
