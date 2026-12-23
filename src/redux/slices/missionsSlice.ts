import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { MissionsState } from '../../types';

const initialState: MissionsState = {
  weeks: {},
  loaded: false,
};

export const missionsSlice = createSlice({
  name: 'missions',
  initialState,
  reducers: {
    setMissionWeeks: (state, action: PayloadAction<MissionsState['weeks']>) => {
      state.weeks = action.payload;
      state.loaded = true;
    },
  },
});

export const { setMissionWeeks } = missionsSlice.actions;

export default missionsSlice.reducer;
