import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { Road, RoadsState } from '../../types';

const initialState: RoadsState = {
  items: [],
  loaded: false,
};

export const roadsSlice = createSlice({
  name: 'roads',
  initialState,
  reducers: {
    setRoads: (state, action: PayloadAction<Road[]>) => {
      state.items = action.payload;
      state.loaded = true;
    },
  },
});

export const { setRoads } = roadsSlice.actions;

export default roadsSlice.reducer;
