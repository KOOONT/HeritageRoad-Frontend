import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export type SettingsState = {
  /** 상세 화면 글자 크기 배율 (1 = 보통) */
  textScale: number;
  loaded: boolean;
}

const initialState: SettingsState = {
  textScale: 1,
  loaded: false,
}

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTextScale: (state, action: PayloadAction<number>) => {
      state.textScale = action.payload;
      state.loaded = true;
    },
  },
})

export const { setTextScale } = settingsSlice.actions

export default settingsSlice.reducer
