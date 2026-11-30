import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import skippedAudioGroups from '../data/skipped_audio_groups.json'

export interface SkippedAudioGroup {
  id: string
  skippedAt: string
}

interface ListeningState {
  skippedGroups: SkippedAudioGroup[]
}

function isSkippedAudioGroup(value: unknown): value is SkippedAudioGroup {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'skippedAt' in value &&
    typeof value.id === 'string' &&
    typeof value.skippedAt === 'string'
  )
}

function readSkippedGroups(): SkippedAudioGroup[] {
  const saved = window.localStorage.getItem('letic-skipped-audio-groups')
  if (!saved) return skippedAudioGroups as SkippedAudioGroup[]

  try {
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.every(isSkippedAudioGroup)) return parsed
  } catch (error) {
    console.error('Không thể đọc danh sách cụm nghe đã bỏ qua.', error)
  }

  console.error('Không thể đọc danh sách cụm nghe đã bỏ qua: dữ liệu không hợp lệ.')
  return skippedAudioGroups as SkippedAudioGroup[]
}

const initialState: ListeningState = {
  skippedGroups: readSkippedGroups(),
}

const listeningSlice = createSlice({
  name: 'listening',
  initialState,
  reducers: {
    skipListeningGroup(state, action: PayloadAction<SkippedAudioGroup>) {
      if (!state.skippedGroups.some((group) => group.id === action.payload.id)) {
        state.skippedGroups.push(action.payload)
      }
    },
  },
})

export const { skipListeningGroup } = listeningSlice.actions
export default listeningSlice.reducer
