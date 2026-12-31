import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { Profile, ProfileState } from '../../types';

const initialState: ProfileState = {
  profile: {},
  loaded: false,
};

export const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<Profile>) => {
      state.profile = action.payload;
      state.loaded = true;
    },
  },
});

export const { setProfile } = profileSlice.actions;

export default profileSlice.reducer;
