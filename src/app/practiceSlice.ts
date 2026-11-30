import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type PracticeMode = 'questions' | 'full'
export type PracticePhase = 'home' | 'skim' | 'verify' | 'review'

export interface PracticeStats {
  completedRounds: number
  correctAnswers: number
  totalAnswers: number
  mistakes: string[]
}

interface RecordedAnswer {
  questionNumber: number
  selectedText: string
  isCorrect: boolean
}

interface PracticeState {
  phase: PracticePhase
  mode: PracticeMode
  groupIndex: number
  questionIndex: number
  answers: RecordedAnswer[]
  stats: PracticeStats
}

const initialStats: PracticeStats = {
  completedRounds: 0,
  correctAnswers: 0,
  totalAnswers: 0,
  mistakes: [],
}

function readStats(): PracticeStats {
  const saved = window.localStorage.getItem('letic-practice-stats')
  if (!saved) return initialStats

  let parsed: unknown
  try {
    parsed = JSON.parse(saved)
  } catch (error) {
    console.error('Không thể đọc thống kê luyện tập đã lưu.', error)
    return initialStats
  }
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    'completedRounds' in parsed &&
    'correctAnswers' in parsed &&
    'totalAnswers' in parsed &&
    'mistakes' in parsed &&
    typeof parsed.completedRounds === 'number' &&
    typeof parsed.correctAnswers === 'number' &&
    typeof parsed.totalAnswers === 'number' &&
    Array.isArray(parsed.mistakes) &&
    parsed.mistakes.every((item) => typeof item === 'string')
  ) {
    return {
      completedRounds: parsed.completedRounds,
      correctAnswers: parsed.correctAnswers,
      totalAnswers: parsed.totalAnswers,
      mistakes: parsed.mistakes,
    }
  }

  console.error('Không thể đọc thống kê luyện tập đã lưu: dữ liệu không hợp lệ.')
  return initialStats
}

const initialState: PracticeState = {
  phase: 'home',
  mode: 'full',
  groupIndex: 0,
  questionIndex: 0,
  answers: [],
  stats: readStats(),
}

const practiceSlice = createSlice({
  name: 'practice',
  initialState,
  reducers: {
    setMode(state, action: PayloadAction<PracticeMode>) {
      state.mode = action.payload
    },
    startRound(state) {
      state.phase = 'skim'
      state.questionIndex = 0
      state.answers = []
    },
    startVerification(state) {
      state.phase = 'verify'
    },
    recordAnswer(
      state,
      action: PayloadAction<{
        questionNumber: number
        selectedText: string
        mistakeLabel: string
        isCorrect: boolean
        isLastQuestion: boolean
      }>,
    ) {
      const { questionNumber, selectedText, mistakeLabel, isCorrect, isLastQuestion } = action.payload
      state.answers[state.questionIndex] = { questionNumber, selectedText, isCorrect }
      state.stats.totalAnswers += 1

      if (isCorrect) {
        state.stats.correctAnswers += 1
      } else if (!state.stats.mistakes.includes(mistakeLabel)) {
        state.stats.mistakes = [...state.stats.mistakes, mistakeLabel].slice(-30)
      }

      if (isLastQuestion) {
        state.phase = 'review'
        state.stats.completedRounds += 1
      } else {
        state.questionIndex += 1
      }
    },
    nextRound(state, action: PayloadAction<number>) {
      state.groupIndex = action.payload
      state.phase = 'skim'
      state.questionIndex = 0
      state.answers = []
    },
    returnHome(state) {
      state.phase = 'home'
    },
    clearMistakes(state) {
      state.stats.mistakes = []
    },
  },
})

export const {
  clearMistakes,
  nextRound,
  recordAnswer,
  returnHome,
  setMode,
  startRound,
  startVerification,
} = practiceSlice.actions

export default practiceSlice.reducer
