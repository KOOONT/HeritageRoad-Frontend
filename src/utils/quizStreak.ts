import { QUIZ_LENGTH } from '../constants/quiz';
import { QuizDay } from '../types';

const isQuizDone = (record?: QuizDay) => record?.picks.length === QUIZ_LENGTH;

/** 며칠째 이어서 풀었는지. 오늘 아직 풀지 않았으면 어제까지를 센다. */
export const quizStreak = (days: Record<string, QuizDay>, today: number) => {
  let day = isQuizDone(days[today]) ? today : today - 1;
  let count = 0;
  while (isQuizDone(days[day])) {
    count += 1;
    day -= 1;
  }
  return count;
};
