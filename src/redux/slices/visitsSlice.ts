import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { Visit, VisitsState } from '../../types';

const initialState: VisitsState = {
  items: [],
  loaded: false,
};

export const visitsSlice = createSlice({
  name: 'visits',
  initialState,
  reducers: {
    setVisits: (state, action: PayloadAction<Visit[]>) => {
      state.items = action.payload;
      state.loaded = true;
    },
  },
});

export const { setVisits } = visitsSlice.actions;

export default visitsSlice.reducer;
