import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { PalacesState } from '../../types';

const initialState: PalacesState = {
  found: {},
  loaded: false,
};

export const palacesSlice = createSlice({
  name: 'palaces',
  initialState,
  reducers: {
    setPalaceFound: (state, action: PayloadAction<PalacesState['found']>) => {
      state.found = action.payload;
      state.loaded = true;
    },
  },
});

export const { setPalaceFound } = palacesSlice.actions;

export default palacesSlice.reducer;
