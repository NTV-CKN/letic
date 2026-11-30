import { configureStore } from '@reduxjs/toolkit'
import practiceReducer from './practiceSlice'

export const store = configureStore({
  reducer: {
    practice: practiceReducer,
  },
})

store.subscribe(() => {
  window.localStorage.setItem(
    'letic-practice-stats',
    JSON.stringify(store.getState().practice.stats),
  )
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
