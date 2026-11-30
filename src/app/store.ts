import { configureStore } from '@reduxjs/toolkit'
import listeningReducer from './listeningSlice'
import practiceReducer from './practiceSlice'

export const store = configureStore({
  reducer: {
    listening: listeningReducer,
    practice: practiceReducer,
  },
})

store.subscribe(() => {
  window.localStorage.setItem(
    'letic-skipped-audio-groups',
    JSON.stringify(store.getState().listening.skippedGroups),
  )
  window.localStorage.setItem(
    'letic-practice-stats',
    JSON.stringify(store.getState().practice.stats),
  )
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
