import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { QuestRecords, QuestsState } from '../../types';

const initialState: QuestsState = {
  progress: {},
  done: {},
  loaded: false,
};

export const questsSlice = createSlice({
  name: 'quests',
  initialState,
  reducers: {
    setQuests: (state, action: PayloadAction<QuestRecords>) => {
      state.progress = action.payload.progress;
      state.done = action.payload.done;
      state.loaded = true;
    },
  },
});

export const { setQuests } = questsSlice.actions;

export default questsSlice.reducer;
