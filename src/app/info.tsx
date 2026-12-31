import React from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';
import Chip from '../components/common/Chip';
import { canChangeLanguage, changeLanguage, Language, language, t } from '../i18n';

const DATA_SOURCES = [
  {
    label: t('국가유산청 국가유산 정보'),
    url: 'https://www.khs.go.kr',
  },
  {
    label: t('한국관광공사 TourAPI'),
    url: 'https://api.visitkorea.or.kr',
  },
  {
    label: t('공공데이터포털'),
    url: 'https://www.data.go.kr',
  },
];

// 언어 이름은 어느 언어로 보고 있어도 알아볼 수 있게 그 언어로 쓴다.
const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
];

const SUPPORT_EMAIL = 'gkwk56@gmail.com';
const PRIVACY_POLICY_URL = 'https://api.heritageload.store/privacy.html';
const SUPPORT_URL = 'https://api.heritageload.store/support.html';

const Info = () => {
  const { theme } = useTheme();

  const openUrl = (url: string) => {
    Linking.openURL(url);
  };

  const chooseLanguage = (next: Language) => {
    if (next === language) return;
    changeLanguage(next).catch(() => Alert.alert(t('언어를 바꿨어요'), t('앱을 완전히 닫았다가 다시 열어 주세요.')));
  };

  const openMail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Heritage%20Road%20Support`);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.grey5 }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.background }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('뒤로가기')}
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Icon name="chevron-back" size={24} color={theme.colors.black} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.black }]}>{t('앱 정보')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {canChangeLanguage && (
          <View style={[styles.section, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('언어')}</Text>
            <View style={styles.languages}>
              {LANGUAGES.map((item) => (
                <Chip
                  key={item.code}
                  label={item.label}
                  selected={item.code === language}
                  onPress={() => chooseLanguage(item.code)}
                />
              ))}
            </View>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>Heritage Road</Text>
          <Text style={[styles.body, { color: theme.colors.black }]}>
            {t('Heritage Road는 국보·보물·사적·명승·천연기념물 등 국가유산 정보를 공공데이터로 정리해 보여주고, 가까운 국가유산을 찾아 저장할 수 있는 앱입니다.')}
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('개인정보 처리방침')}</Text>
          <Text style={[styles.body, { color: theme.colors.black }]}>
            {t('이 앱은 회원가입을 받지 않으며 이름, 전화번호, 이메일, 현재 위치와 같은 개인정보를 서버에 저장하지 않습니다. 검색 기록, 저장한 국가유산 목록, 만든 코스, 방문 도장은 사용자의 기기 내부 저장소에만 저장되며, 앱에서 삭제할 수 있습니다. \'이야기 속으로\', \'이번 주 미션\', \'국보 퀴즈\', \'궁궐 산책\', \'닮은꼴 국보\'의 기록도 기기에만 저장되며, 앱을 삭제하면 지워집니다.')}
          </Text>
          <Text style={[styles.body, { color: theme.colors.black }]}>
            {t('프로필의 별명과 사진, 방문 일기의 글과 사진도 기기에만 저장되며 서버로 전송되지 않습니다. 사진은 사용자가 직접 고르거나 찍은 것만 쓰고, 앨범의 다른 사진은 읽지 않습니다. 백업 파일은 기기 안에서 만들어지며 사용자가 고른 곳에만 저장되거나 전달됩니다.')}
          </Text>
          <Text style={[styles.body, { color: theme.colors.black }]}>
            {t('\'내 주변 국가유산\'을 보거나 \'시간에 맞춘 코스\'를 만들거나 코스를 따라가거나 \'이야기 속으로\'를 걸으며 하거나 방문 도장을 찍을 때만 앱 사용 중 위치 권한을 요청합니다. 현재 위치는 기기 안에서 국가유산까지의 거리를 계산하고 가까운 곳을 묶어 코스를 만드는 데만 쓰이며 서버로 전송되거나 저장되지 않습니다. 위치 권한을 허용하지 않아도 지역을 직접 골라 국가유산을 둘러볼 수 있습니다. 지도는 플랫폼의 기본 지도 기능(iOS에서는 Apple Maps)을 사용합니다.')}
          </Text>
          <Text style={[styles.body, { color: theme.colors.black }]}>
            {t('\'오늘의 국보\' 알림은 사용자가 켰을 때만 휴대폰 안에서 예약되며, 알림을 위해 서버로 보내는 정보는 없습니다.')}
          </Text>
          <TouchableOpacity
            accessibilityRole="link"
            activeOpacity={0.7}
            onPress={() => openUrl(PRIVACY_POLICY_URL)}
            style={styles.linkRow}
          >
            <Text style={[styles.linkText, { color: theme.colors.primary }]}>{t('개인정보 처리방침 전문')}</Text>
            <Icon name="open-outline" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('데이터 출처')}</Text>
          {DATA_SOURCES.map((source) => (
            <TouchableOpacity
              key={source.url}
              accessibilityRole="link"
              activeOpacity={0.7}
              onPress={() => openUrl(source.url)}
              style={styles.linkRow}
            >
              <Text style={[styles.linkText, { color: theme.colors.primary }]}>{source.label}</Text>
              <Icon name="open-outline" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.black }]}>{t('문의 및 지원')}</Text>
          <TouchableOpacity
            accessibilityRole="link"
            activeOpacity={0.7}
            onPress={() => openUrl(SUPPORT_URL)}
            style={styles.linkRow}
          >
            <Text style={[styles.linkText, { color: theme.colors.primary }]}>{t('지원 페이지')}</Text>
            <Icon name="open-outline" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="link"
            activeOpacity={0.7}
            onPress={openMail}
            style={styles.linkRow}
          >
            <Text style={[styles.linkText, { color: theme.colors.primary }]}>{SUPPORT_EMAIL}</Text>
            <Icon name="mail-outline" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  languages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  container: {
    flex: 1,
  },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    paddingVertical: 10,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
  },
  linkRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 10,
  },
});

export default Info;
