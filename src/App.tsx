import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Headphones,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import questionSets from './data/part3_questions.json'
import {
  clearMistakes,
  nextRound,
  recordAnswer,
  returnHome,
  setMode,
  startRound,
  startVerification,
} from './app/practiceSlice'
import {
  type AppDispatch,
  type RootState,
} from './app/store'

type TranslationChoice = {
  text: string
  reason?: string
  correct: boolean
}

function usePractice() {
  const dispatch = useDispatch<AppDispatch>()
  const practice = useSelector((state: RootState) => state.practice)
  return { dispatch, practice }
}

function Header() {
  return (
    <header className="topbar">
      <Link aria-label="Leti trang chủ" className="brand" to="/">
        <span className="brand-mark"><BookOpenCheck size={19} strokeWidth={2.2} /></span>
        <span>leti<span className="brand-period">.</span></span>
      </Link>
      <nav className="top-nav" aria-label="Điều hướng chính">
        <Link className="top-link active" to="/">Luyện tập</Link>
        <Link className="top-link" to="/mistakes">Ôn câu sai</Link>
      </nav>
      <div className="topbar-note"><span className="online-dot" /> Học một chút, tiến bộ mỗi ngày</div>
    </header>
  )
}

function HomePage() {
  const { dispatch, practice } = usePractice()
  const navigate = useNavigate()
  const accuracy = practice.stats.totalAnswers
    ? Math.round((practice.stats.correctAnswers / practice.stats.totalAnswers) * 100)
    : 0

  function beginPractice() {
    dispatch(startRound())
    navigate('/practice')
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="home-main">
        <div className="welcome-row">
          <div>
            <p className="eyebrow"><Sparkles size={14} /> KHÔNG GIAN LUYỆN TẬP CỦA BẠN</p>
            <h1>Chào bạn, <span>sẵn sàng chưa?</span></h1>
            <p className="welcome-subtitle">Luyện phản xạ mỗi ngày để nghe tiếng Anh tự tin hơn.</p>
          </div>
          <div className="streak-chip"><Zap size={16} fill="currentColor" /> Bắt đầu phiên hôm nay</div>
        </div>

        <section className="hero-card">
          <div className="hero-copy">
            <div className="hero-tag"><Headphones size={14} /> TOEIC LISTENING · PART 3</div>
            <h2>Đọc nhanh.<br /><span>Hiểu đúng.</span></h2>
            <p>Rèn khả năng nắm ý chính và dịch nhanh dưới áp lực thời gian. Mỗi lượt chỉ mất vài phút.</p>
            <button className="button button-light" onClick={beginPractice} type="button">
              Bắt đầu luyện tập <ArrowRight size={17} />
            </button>
            <div className="hero-shortcut"><kbd>SPACE</kbd> Chuyển bước bất cứ lúc nào</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="hero-disc"><Headphones size={71} strokeWidth={1.35} /></div>
            <div className="floating-card float-card-top"><span className="float-icon"><Clock3 size={15} /></span><span><b>25 giây</b><small>Mỗi cụm câu hỏi</small></span></div>
            <div className="floating-card float-card-bottom"><span className="float-check"><Check size={15} /></span><span><b>Đọc lướt</b><small>Phản xạ dịch nhanh</small></span></div>
            <span className="hero-sparkle sparkle-one">✳</span><span className="hero-sparkle sparkle-two">✦</span>
          </div>
          <div className="hero-index">01 <span>/ 04</span></div>
        </section>

        <section className="dashboard-grid">
          <div className="section-heading">
            <div><p className="eyebrow muted-eyebrow">LỘ TRÌNH HỌC</p><h2>Chọn cách bạn muốn luyện</h2></div>
            <span className="progress-caption">01 kỹ năng đang mở</span>
          </div>
          <div className="mode-grid">
            <button className={`mode-card ${practice.mode === 'questions' ? 'mode-selected' : ''}`} onClick={() => dispatch(setMode('questions'))} type="button">
              <span className="mode-icon mode-icon-lilac"><CircleHelp size={20} /></span>
              <span className="mode-label">CHẾ ĐỘ 01 · DỄ</span>
              <strong>Chỉ câu hỏi</strong>
              <span className="mode-description">Tập trung đọc nhanh 3 câu hỏi tiếng Anh.</span>
              <span className="mode-footer">{practice.mode === 'questions' ? 'Đang chọn' : 'Chọn chế độ'} <ChevronRight size={15} /></span>
            </button>
            <button className={`mode-card ${practice.mode === 'full' ? 'mode-selected' : ''}`} onClick={() => dispatch(setMode('full'))} type="button">
              <span className="mode-icon mode-icon-green"><ListChecks size={20} /></span>
              <span className="mode-label">CHẾ ĐỘ 02 · THỰC CHIẾN</span>
              <strong>Câu hỏi + đáp án</strong>
              <span className="mode-description">Đọc toàn bộ 3 câu hỏi cùng 12 đáp án.</span>
              <span className="mode-footer">{practice.mode === 'full' ? 'Đang chọn' : 'Chọn chế độ'} <ChevronRight size={15} /></span>
            </button>
            <Link className="mode-card mode-review" to="/mistakes">
              <span className="mode-icon mode-icon-peach"><RotateCcw size={19} /></span>
              <span className="mode-label">ÔN TẬP CÁ NHÂN</span>
              <strong>Câu cần xem lại</strong>
              <span className="mode-description">Quay lại những câu bạn từng dịch nhầm.</span>
              <span className="mode-footer">Xem danh sách <ChevronRight size={15} /></span>
            </Link>
          </div>
        </section>

        <section className="stats-strip" aria-label="Thống kê luyện tập">
          <div className="stats-heading"><span className="stats-icon"><Target size={19} /></span><span><b>Tiến độ của bạn</b><small>Cứ đều đặn là sẽ tiến bộ</small></span></div>
          <div className="stat-item"><b>{practice.stats.completedRounds}</b><span>Cụm đã luyện</span></div>
          <div className="stat-item"><b>{accuracy}<small>%</small></b><span>Tỷ lệ trả lời đúng</span></div>
          <div className="stat-item"><b>{practice.stats.mistakes.length}</b><span>Câu cần ôn lại</span></div>
        </section>

        <footer className="home-footer"><span>ĐỌC LƯỚT · NGHE CHỦ ĐỘNG · TIẾN BỘ TỪNG NGÀY</span><span>Phím tắt <kbd>1–4</kbd> hoặc <kbd>A–D</kbd> để chọn nhanh</span></footer>
      </main>
    </div>
  )
}

function PracticePage() {
  const { dispatch, practice } = usePractice()
  const navigate = useNavigate()
  const [secondsLeft, setSecondsLeft] = useState(25)
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null)
  const group = questionSets[practice.groupIndex % questionSets.length]
  const question = group.questions[practice.questionIndex]
  const choices = useMemo<TranslationChoice[]>(() => {
    if (!question) return []
    const allChoices: TranslationChoice[] = [
      { text: question.prompt.vi_correct, correct: true },
      ...question.prompt.vi_distractors.map((item) => ({
        text: item.text,
        reason: item.reason,
        correct: false,
      })),
    ]
    return allChoices.sort(() => Math.random() - 0.5)
  }, [question])

  useEffect(() => {
    if (practice.phase !== 'skim') return
    let remaining = 25
    setSecondsLeft(remaining)
    const timer = window.setInterval(() => {
      remaining -= 1
      setSecondsLeft(remaining)
      if (remaining <= 0) {
        window.clearInterval(timer)
        dispatch(startVerification())
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [dispatch, practice.phase])

  useEffect(() => {
    setSelectedChoice(null)
  }, [practice.questionIndex, practice.phase])

  function submitAnswer() {
    if (selectedChoice === null) return
    const selected = choices[selectedChoice]
    dispatch(recordAnswer({
      questionNumber: question.number,
      selectedText: selected.text,
      mistakeLabel: `${group.exam} · Câu ${question.number}`,
      isCorrect: selected.correct,
      isLastQuestion: practice.questionIndex === group.questions.length - 1,
    }))
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code === 'Space' && !event.repeat) {
        if (practice.phase === 'skim') {
          event.preventDefault()
          dispatch(startVerification())
        } else if (practice.phase === 'verify' && selectedChoice !== null) {
          event.preventDefault()
          submitAnswer()
        }
      }

      if (practice.phase === 'verify') {
        const keyIndex = /^[1-4]$/.test(event.key)
          ? Number(event.key) - 1
          : ['a', 'b', 'c', 'd'].indexOf(event.key.toLowerCase())
        if (keyIndex >= 0 && keyIndex < choices.length) {
          event.preventDefault()
          setSelectedChoice(keyIndex)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [choices, dispatch, practice.phase, selectedChoice, submitAnswer])

  if (practice.phase === 'home') return <Navigate to="/" replace />

  if (practice.phase === 'review') {
    return (
      <ReviewPage
        group={group}
        answers={practice.answers}
        onHome={() => { dispatch(returnHome()); navigate('/') }}
        onNext={() => {
          setSecondsLeft(25)
          dispatch(nextRound((practice.groupIndex + 1) % questionSets.length))
        }}
      />
    )
  }

  const isSkimming = practice.phase === 'skim'
  const isUrgent = secondsLeft <= 5 && isSkimming
  const progress = isSkimming ? ((25 - secondsLeft) / 25) * 100 : ((practice.questionIndex + 1) / group.questions.length) * 100

  return (
    <div className="practice-shell">
      <header className="practice-topbar">
        <Link aria-label="Trở về trang chủ" className="practice-brand" to="/" onClick={() => dispatch(returnHome())}>
          <span className="brand-mark"><BookOpenCheck size={18} /></span><span>leti<span className="brand-period">.</span></span>
        </Link>
        <div className="practice-breadcrumb"><span>TOEIC LISTENING</span><ChevronRight size={13} /><b>PART 3</b><span className="crumb-dot">·</span><span>{group.exam}</span></div>
        <button className="exit-button" onClick={() => { dispatch(returnHome()); navigate('/') }} type="button"><X size={17} /><span>Thoát</span></button>
      </header>

      <main className="practice-main">
        <div className="practice-phase-row">
          <div className="phase-label">
            <span className={`phase-icon ${isSkimming ? 'phase-icon-read' : 'phase-icon-check'}`}>{isSkimming ? <Zap size={16} /> : <Target size={16} />}</span>
            <span><b>{isSkimming ? 'Đọc lướt' : 'Kiểm tra phản xạ'}</b><small>{isSkimming ? 'Nắm ý chính trước khi hết giờ' : 'Chọn bản dịch khớp với câu đã đọc'}</small></span>
          </div>
          <div className={`timer ${isUrgent ? 'timer-urgent' : ''}`}>
            <Clock3 size={17} /><span>{isSkimming ? `00:${String(secondsLeft).padStart(2, '0')}` : `${practice.questionIndex + 1} / ${group.questions.length}`}</span>
          </div>
        </div>
        <div className="progress-track"><div className={`progress-fill ${!isSkimming ? 'progress-verify' : ''}`} style={{ width: `${progress}%` }} /></div>

        {isSkimming ? (
          <section className="skim-stage">
            <div className="stage-intro"><span className="stage-kicker">CỤM {practice.groupIndex + 1} <span>—</span> 3 CÂU HỎI</span><h1>Đọc nhanh, bắt lấy <span>từ khóa.</span></h1><p>{practice.mode === 'full' ? 'Lướt câu hỏi và các lựa chọn. Đừng cố dịch từng chữ.' : 'Tập trung vào câu hỏi: xác định nhanh chủ đề và từ để hỏi.'}</p></div>
            <div className="skim-question-list">
              {group.questions.map((item) => (
                <article className="skim-question" key={item.number}>
                  <div className="question-number">Q{item.number}</div>
                  <div className="skim-question-content">
                    <h2>{item.prompt.en}</h2>
                    {practice.mode === 'full' && (
                      <div className="skim-options">
                        {item.options.map((option) => <div key={option.label}><span>{option.label}</span>{option.en}</div>)}
                      </div>
                    )}
                  </div>
                  <div className="question-mark"><CircleHelp size={17} /></div>
                </article>
              ))}
            </div>
            <div className="skim-actions">
              <div className="tip"><Lightbulb size={17} /><span>Hãy chú ý từ để hỏi: <b>Who, Where, Why, What</b></span></div>
              <button className="button button-primary" onClick={() => dispatch(startVerification())} type="button">Đã đọc xong <ArrowRight size={16} /></button>
            </div>
            <div className="space-hint"><kbd>SPACE</kbd> Chuyển sang kiểm tra bất cứ lúc nào</div>
          </section>
        ) : (
          <section className="verify-stage">
            <div className="stage-intro verify-intro"><span className="stage-kicker">CÂU {question.number} <span>—</span> CHỌN MỘT ĐÁP ÁN</span><h1>Bản dịch nào <span>đúng nghĩa?</span></h1><p>Chọn cách diễn đạt tiếng Việt khớp nhất với câu tiếng Anh bạn vừa đọc.</p></div>
            <div className="verify-card">
              <div className="verify-card-head"><span className="verify-mini-icon"><BookOpenCheck size={17} /></span><span>Bạn nhớ câu này như thế nào?</span><span className="verify-counter">{practice.questionIndex + 1} / 3</span></div>
              <div className="translation-list">
                {choices.map((choice, index) => (
                  <button
                    className={`translation-choice ${selectedChoice === index ? 'translation-selected' : ''}`}
                    key={`${choice.text}-${index}`}
                    onClick={() => setSelectedChoice(index)}
                    type="button"
                  >
                    <span className="choice-key">{index + 1}</span><span className="choice-copy">{choice.text}</span>
                    <span className={`choice-radio ${selectedChoice === index ? 'choice-radio-selected' : ''}`} />
                  </button>
                ))}
              </div>
              <div className="verify-card-foot"><span><kbd>1–4</kbd> hoặc <kbd>A–D</kbd> để chọn</span><button className="button button-primary" disabled={selectedChoice === null} onClick={submitAnswer} type="button">{practice.questionIndex === 2 ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight size={16} /></button></div>
            </div>
            <div className="space-hint"><kbd>SPACE</kbd> Tiếp tục sau khi chọn đáp án</div>
          </section>
        )}
      </main>
    </div>
  )
}

type ReviewGroup = (typeof questionSets)[number]

function highlightKeywords(text: string, keywords: string[]) {
  const expression = new RegExp(`(${[...keywords].sort((a, b) => b.length - a.length).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return text.split(expression).map((part, index) =>
    keywords.some((word) => part.toLowerCase() === word.toLowerCase())
      ? <mark key={`${part}-${index}`}>{part}</mark>
      : part,
  )
}

function ReviewPage({ group, answers, onHome, onNext }: {
  group: ReviewGroup
  answers: { questionNumber: number; selectedText: string; isCorrect: boolean }[]
  onHome: () => void
  onNext: () => void
}) {
  const correctCount = answers.filter((answer) => answer.isCorrect).length

  return (
    <div className="review-shell">
      <header className="practice-topbar">
        <button aria-label="Về trang chủ" className="practice-brand brand-button" onClick={onHome} type="button"><span className="brand-mark"><BookOpenCheck size={18} /></span><span>leti<span className="brand-period">.</span></span></button>
        <div className="practice-breadcrumb"><span>TOEIC LISTENING</span><ChevronRight size={13} /><b>PART 3</b><span className="crumb-dot">·</span><span>REVIEW</span></div>
        <span className="review-complete"><Check size={15} /> Đã hoàn thành</span>
      </header>
      <main className="review-main">
        <div className="review-title-row">
          <div><p className="eyebrow muted-eyebrow">TỔNG KẾT PHIÊN LUYỆN · {group.exam.toUpperCase()}</p><h1>{correctCount === 3 ? 'Làm tốt lắm!' : 'Cùng xem lại nhé.'}</h1><p>Ghi nhớ từ khóa và cách diễn đạt để phản xạ nhanh hơn lần tới.</p></div>
          <div className={`score-ring ${correctCount === 3 ? 'score-perfect' : ''}`}><span>{correctCount}<small>/ 3</small></span><i>câu đúng</i></div>
        </div>
        <div className="review-list">
          {group.questions.map((question, index) => {
            const answer = answers[index]
            const trap = question.prompt.vi_distractors.find((item) => item.text === answer?.selectedText)
            return (
              <article className="review-card" key={question.number}>
                <div className="review-card-top"><span className="review-q-number">CÂU {question.number}</span><span className={`answer-status ${answer?.isCorrect ? 'answer-correct' : 'answer-wrong'}`}>{answer?.isCorrect ? <><Check size={13} /> Chính xác</> : <><X size={13} /> Cần ôn lại</>}</span></div>
                <h2>{highlightKeywords(question.prompt.en, question.prompt.keywords)}</h2>
                <p className="correct-translation"><Check size={14} /><span>{question.prompt.vi_correct}</span></p>
                {!answer?.isCorrect && trap && <div className="trap-explanation"><Lightbulb size={15} /><span><b>Bẫy dịch:</b> “{trap.text}” — {trap.reason}</span></div>}
                <div className="review-keywords"><span>TỪ KHÓA</span>{question.prompt.keywords.map((keyword) => <b key={keyword}>{keyword}</b>)}</div>
                <details className="answer-review"><summary>Xem đáp án và bản dịch <ChevronRight size={14} /></summary><div className="answer-review-list">{question.options.map((option) => <div className={option.correct ? 'correct-option' : ''} key={option.label}><span>{option.label}</span><span>{option.en}<small>{option.vi_correct}</small></span>{option.correct && <Check size={14} />}</div>)}</div></details>
              </article>
            )
          })}
        </div>
        <div className="review-actions"><button className="back-home-button" onClick={onHome} type="button"><ArrowLeft size={16} /> Về trang chủ</button><button className="button button-primary" onClick={onNext} type="button">Sang cụm 3 câu tiếp theo <ArrowRight size={16} /></button></div>
      </main>
    </div>
  )
}

function MistakesPage() {
  const { dispatch, practice } = usePractice()
  const mistakes = practice.stats.mistakes

  return (
    <div className="app-shell">
      <Header />
      <main className="mistakes-main">
        <Link className="back-link" to="/"><ArrowLeft size={15} /> Trang chủ</Link>
        <p className="eyebrow muted-eyebrow">ÔN TẬP CÁ NHÂN</p>
        <h1>Những câu cần xem lại</h1>
        <p className="mistakes-intro">Các câu trả lời chưa chính xác được lưu tại thiết bị này để bạn ôn tập sau.</p>
        {mistakes.length === 0 ? (
          <div className="empty-mistakes"><span><Sparkles size={23} /></span><h2>Chưa có câu nào cần ôn</h2><p>Hoàn thành một lượt luyện tập, những câu trả lời sai sẽ xuất hiện ở đây.</p><Link className="button button-primary" to="/practice" onClick={() => dispatch(startRound())}>Bắt đầu luyện tập <ArrowRight size={16} /></Link></div>
        ) : (
          <div className="mistake-panel"><div className="mistake-panel-head"><span><b>{mistakes.length} câu</b> đang chờ bạn ôn lại</span><button onClick={() => dispatch(clearMistakes())} type="button">Xóa danh sách</button></div><ul>{mistakes.map((mistake, index) => <li key={`${mistake}-${index}`}><span className="mistake-dot"><RotateCcw size={14} /></span><span>{mistake}<small>TOEIC Listening · Part 3</small></span><ChevronRight size={16} /></li>)}</ul><Link className="button button-primary" to="/practice" onClick={() => dispatch(startRound())}>Luyện thêm một lượt <ArrowRight size={16} /></Link></div>
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<HomePage />} path="/" />
      <Route element={<PracticePage />} path="/practice" />
      <Route element={<MistakesPage />} path="/mistakes" />
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  )
}
