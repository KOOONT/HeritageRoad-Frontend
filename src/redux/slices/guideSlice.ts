import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { GuideState, RoadGuide } from '../../types';

const initialState: GuideState = {
  active: null,
  loaded: false,
};

export const guideSlice = createSlice({
  name: 'guide',
  initialState,
  reducers: {
    setGuide: (state, action: PayloadAction<RoadGuide | null>) => {
      state.active = action.payload;
      state.loaded = true;
    },
  },
});

export const { setGuide } = guideSlice.actions;

export default guideSlice.reducer;
