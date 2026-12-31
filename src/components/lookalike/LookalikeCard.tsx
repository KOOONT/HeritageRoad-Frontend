import React from 'react';
import { useRouter } from 'expo-router';

import { findLookalike, LOOKALIKE_QUESTIONS } from '../../constants/lookalikes';
import { useProfile } from '../../hooks/profile/useProfile';
import { t } from '../../i18n';
import MenuCard from '../home/MenuCard';

/** 닮은꼴 국보로 들어가는 카드. onlyNew면 아직 해 보지 않은 사람에게만 보여준다. */
const LookalikeCard = ({ onlyNew = false }: { onlyNew?: boolean }) => {
  const router = useRouter();
  const { profile, loaded } = useProfile();
  const mine = findLookalike(profile.lookalike);

  if (onlyNew && (!loaded || mine)) return null;
  return (
    <MenuCard
      icon="sparkles"
      color="#C2417C"
      title={t('닮은꼴 국보')}
      text={
        mine
          ? `${mine.name} · ${mine.title}`
          : t('{count}가지 질문으로 나와 닮은 국보를 찾아요', { count: LOOKALIKE_QUESTIONS.length })
      }
      onPress={() => router.push('/lookalike')}
    />
  );
};

export default LookalikeCard;
