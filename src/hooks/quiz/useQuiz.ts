import { useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';

import { QUIZ_LENGTH } from '../../constants/quiz';
import { STORAGE_KEYS } from '../../constants/storageKeys';
import { setQuizDays } from '../../redux/slices/quizSlice';
import { RootState } from '../../redux/store';
import { QuizState } from '../../types';
import { onRestore } from '../../utils/restore';

const STORAGE_KEY = STORAGE_KEYS.quiz;

type Days = QuizState['days'];

// 항상 마지막으로 저장한 내용을 가리킨다. 바꿀 때는 뒤에 이어 붙인다.
let latest: Promise<Days> | null = null;
onRestore(() => {
  latest = null;
});
const loadFromStorage = () => {
  if (!latest) {
    latest = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Days) : {}))
      .catch(() => ({}));
  }
  return latest;
};

/** 다 풀지 못하고 지나간 날은 지운다. */
const tidy = (days: Days, today: number): Days =>
  Object.fromEntries(
    Object.entries(days).filter(([day, { picks }]) => Number(day) >= today || picks.length === QUIZ_LENGTH),
  );

/** 국보 퀴즈 기록. 로그인 없이 이 휴대폰에만 저장한다. */
export const useQuiz = () => {
  const dispatch = useDispatch();
  const { days, loaded } = useSelector((state: RootState) => state.quiz);

  useEffect(() => {
    if (!loaded) {
      loadFromStorage().then((stored) => dispatch(setQuizDays(stored)));
    }
  }, [loaded, dispatch]);

  /** 그날의 index번째 문제에 답한다. 이미 답한 문제는 바꾸지 않는다. */
  const answer = useCallback(
    async (day: number, index: number, pick: number, right: boolean) => {
      latest = loadFromStorage().then((stored) => {
        const { picks, score } = stored[day] ?? { picks: [], score: 0 };
        if (picks.length !== index) return stored;
        return tidy({ ...stored, [day]: { picks: [...picks, pick], score: score + (right ? 1 : 0) } }, day);
      });
      const next = await latest;
      dispatch(setQuizDays(next));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [dispatch],
  );

  return { days, loaded, answer };
};
