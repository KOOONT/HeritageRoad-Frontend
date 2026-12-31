import { configureStore } from '@reduxjs/toolkit'
import mapReducer from './slices/mapSlice'
import searchSlice from './slices/searchSlice'
import savedReducer from './slices/savedSlice'
import settingsReducer from './slices/settingsSlice'
import roadsReducer from './slices/roadsSlice'
import visitsReducer from './slices/visitsSlice'
import guideReducer from './slices/guideSlice'
import dailyReducer from './slices/dailySlice'
import questsReducer from './slices/questsSlice'
import missionsReducer from './slices/missionsSlice'
import profileReducer from './slices/profileSlice'
import quizReducer from './slices/quizSlice'
import palacesReducer from './slices/palacesSlice'

export const store = configureStore({
  reducer: {
    map: mapReducer,
    search: searchSlice,
    saved: savedReducer,
    settings: settingsReducer,
    roads: roadsReducer,
    visits: visitsReducer,
    guide: guideReducer,
    daily: dailyReducer,
    quests: questsReducer,
    missions: missionsReducer,
    profile: profileReducer,
    quiz: quizReducer,
    palaces: palacesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // 직렬화 상태 체크 비활성화
    }),
})

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch