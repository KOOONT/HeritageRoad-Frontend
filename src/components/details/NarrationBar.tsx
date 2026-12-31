import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import { NARRATION_RATES, NarrationStatus } from '../../hooks/narration/useNarration';
import { t } from '../../i18n';

type Props = {
  status: NarrationStatus;
  rate: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onChangeRate: () => void;
};

const MESSAGES: Partial<Record<NarrationStatus, string>> = {
  unsupported: t('이 휴대폰에 한국어 음성이 없어요. 휴대폰의 음성 설정에서 한국어를 추가하면 들을 수 있어요.'),
  error: t('소리를 재생하지 못했어요. 다시 눌러 주세요.'),
};

/** 해설 듣기: 재생·일시정지, 처음부터, 읽는 속도 */
const NarrationBar = ({ status, rate, onPlay, onPause, onReset, onChangeRate }: Props) => {
  const { theme } = useTheme();
  const playing = status === 'playing';
  const started = playing || status === 'paused';
  const label = playing ? t('일시정지') : status === 'paused' ? t('이어 듣기') : t('해설 듣기');
  const rateLabel = NARRATION_RATES.find(({ value }) => value === rate)?.label ?? t('보통');
  const message = MESSAGES[status];

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.8}
          onPress={playing ? onPause : onPlay}
          style={[styles.play, { backgroundColor: theme.colors.primary }]}
        >
          <Icon name={playing ? 'pause' : started ? 'play' : 'volume-high'} size={18} color="#FFFFFF" />
          <Text style={styles.playText}>{label}</Text>
        </TouchableOpacity>
        {started && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('해설 그만 듣기')}
            activeOpacity={0.7}
            onPress={onReset}
            style={[styles.side, { borderColor: theme.colors.grey3 }]}
          >
            <Icon name="stop" size={16} color={theme.colors.black} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t('읽는 속도 {rateLabel}', { rateLabel })}
          accessibilityHint={t('누르면 속도가 바뀝니다')}
          activeOpacity={0.7}
          onPress={onChangeRate}
          style={[styles.side, styles.rate, { borderColor: theme.colors.grey3 }]}
        >
          <Icon name="speedometer-outline" size={16} color={theme.colors.black} />
          <Text style={[styles.rateText, { color: theme.colors.black }]}>{t('속도 {rateLabel}', { rateLabel })}</Text>
        </TouchableOpacity>
      </View>
      {message && <Text style={[styles.message, { color: theme.colors.black }]}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  play: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 6,
  },
  side: {
    height: 44,
    minWidth: 44,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  rate: {
    minWidth: 112,
    paddingHorizontal: 10,
  },
  rateText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
});

export default NarrationBar;
