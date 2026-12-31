import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { QuizState } from '../../types';

const initialState: QuizState = {
  days: {},
  loaded: false,
};

export const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    setQuizDays: (state, action: PayloadAction<QuizState['days']>) => {
      state.days = action.payload;
      state.loaded = true;
    },
  },
});

export const { setQuizDays } = quizSlice.actions;

export default quizSlice.reducer;
