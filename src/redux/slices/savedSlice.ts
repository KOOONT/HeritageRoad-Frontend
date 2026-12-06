import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { SavedHeritage, SavedState } from '../../types'

const initialState: SavedState = {
  items: [],
  loaded: false,
}

export const savedSlice = createSlice({
  name: 'saved',
  initialState,
  reducers: {
    setSavedItems: (state, action: PayloadAction<SavedHeritage[]>) => {
      state.items = action.payload;
      state.loaded = true;
    },
  },
})

export const { setSavedItems } = savedSlice.actions

export default savedSlice.reducer
