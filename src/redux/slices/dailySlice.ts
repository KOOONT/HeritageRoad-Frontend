import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type DailySettings = {
  /** 오늘의 국보 알림을 켰는지 */
  enabled: boolean;
  /** 알림을 받는 시각 (0~23시) */
  hour: number;
};

export type DailyState = DailySettings & { loaded: boolean };

const initialState: DailyState = {
  enabled: false,
  hour: 9,
  loaded: false,
};

export const dailySlice = createSlice({
  name: 'daily',
  initialState,
  reducers: {
    setDaily: (state, action: PayloadAction<DailySettings>) => {
      state.enabled = action.payload.enabled;
      state.hour = action.payload.hour;
      state.loaded = true;
    },
  },
});

export const { setDaily } = dailySlice.actions;

export default dailySlice.reducer;
