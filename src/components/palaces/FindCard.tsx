import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@rneui/themed';
import Icon from 'react-native-vector-icons/Ionicons';

import NetworkImage from '../common/NetworkImage';
import { PalaceSpot } from '../../constants/palaces';
import { STAMP_COLOR } from '../../constants/ui';
import { t } from '../../i18n';

type Props = {
  spot: PalaceSpot;
  found: boolean;
  textScale: number;
  onToggle: () => void;
};

/** 찾아보세요: 가서 직접 찾을 것, 힌트, 찾았어요 */
const FindCard = ({ spot, found, textScale, onToggle }: Props) => {
  const { theme } = useTheme();
  const [showHint, setShowHint] = useState(false);
  const open = showHint || found;
  const size = 16 * textScale;
  const text = { color: theme.colors.black, fontSize: size, lineHeight: Math.round(size * 1.55) };

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.grey5 }]}>
      <View style={styles.heading}>
        <Icon name="eye" size={18} color={STAMP_COLOR} />
        <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.black }]}>
          {t('찾아보세요')}
        </Text>
      </View>
      <Text lineBreakStrategyIOS="hangul-word" style={text}>
        {spot.find}
      </Text>

      {open && (
        <View style={[styles.hint, { borderTopColor: theme.colors.grey4 }]}>
          {spot.hint.photo && <NetworkImage uri={spot.hint.photo} style={styles.photo} />}
          <Text lineBreakStrategyIOS="hangul-word" style={text}>
            {spot.hint.text}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        {!open && (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.7}
            onPress={() => setShowHint(true)}
            style={[styles.button, styles.outline, { borderColor: theme.colors.grey3 }]}
          >
            <Text style={[styles.buttonText, { color: theme.colors.black }]}>{t('힌트 보기')}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          accessibilityRole="checkbox"
          accessibilityState={{ checked: found }}
          accessibilityLabel={t('찾았어요')}
          activeOpacity={0.8}
          onPress={() => {
            setShowHint(true); // 표시를 지워도 읽던 힌트가 닫히지 않게 한다.
            onToggle();
          }}
          style={[
            styles.button,
            found ? [styles.outline, { borderColor: STAMP_COLOR }] : { backgroundColor: STAMP_COLOR },
          ]}
        >
          <Icon name={found ? 'checkmark-circle' : 'checkmark'} size={18} color={found ? STAMP_COLOR : '#FFFFFF'} />
          <Text style={[styles.buttonText, styles.foundText, { color: found ? theme.colors.black : '#FFFFFF' }]}>
            {t('찾았어요')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 16,
    marginTop: 22,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 6,
  },
  hint: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 14,
    paddingTop: 14,
  },
  photo: {
    width: '100%',
    aspectRatio: 1.7,
    borderRadius: 10,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap', // 큰 글자에서는 버튼이 아래로 내려간다.
    gap: 10,
    marginTop: 16,
  },
  button: {
    flexGrow: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  outline: {
    borderWidth: 1,
  },
  buttonText: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  foundText: {
    marginLeft: 6,
  },
});

export default FindCard;
