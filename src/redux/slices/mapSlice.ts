import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { HeritageDetails, MapState } from '../../types'

const initialState: MapState = {
  selectedData: null,
}

export const mapSlice = createSlice({
  name: 'map',
  initialState,
  reducers: {
    setSelectedData : (state, action: PayloadAction<HeritageDetails>) => {
      state.selectedData = action.payload
    },
  },
})

// Action creators are generated for each case reducer function
export const { setSelectedData } = mapSlice.actions

export default mapSlice.reducer
