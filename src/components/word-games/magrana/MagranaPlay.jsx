import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import {
  loadIdentity,
  overallScoreboard,
  saveIdentity,
  startGame,
  submitRound,
  upsertIdentity,
} from '../../../api/word-games/magranaApi'

import '../../../styles/word-games/magrana/MagranaPlay.css'

const ACTIVE_ROUND_STORAGE_KEY = 'magrana_active_round'
const BOX_SIZE_CLASS = 'gp-box'

function buildRoundFromWord({ word }) {
  const w = String(word || '')
    .trim()
    .toUpperCase()

  const tiles = w
    .split('')
    .map((char, index) => ({
      id: `${char}-${index}-${Date.now()}`,
      char,
    }))
    .sort(() => Math.random() - 0.5)

  return { word: w, tiles }
}

function checkWin(tilesState, word) {
  const formedWord = tilesState.map((t) => t.char).join('')
  return formedWord === word
}

function LetterTile({ id, char, isOverlay, disabled }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  }

  if (isOverlay) {
    return <div className={`${BOX_SIZE_CLASS} gp-letterTile gp-letterTileOverlay`}>{char}</div>
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`${BOX_SIZE_CLASS} gp-letterTile ${disabled ? 'gp-letterTileDisabled' : 'gp-letterTileEnabled'}`}
    >
      {char}
    </div>
  )
}

function IdentityModal({ isOpen, values, isBusy, errorMessage, onClose, onChange, onSubmit }) {
  if (!isOpen) return null

  return (
    <div className="gp-modal-overlay" role="dialog" aria-modal="true">
      <div className="gp-modal-card">
        <div className="gp-modal-header">
          <h5 className="gp-modal-title">Player Details</h5>
          <button type="button" className="gp-modal-close" onClick={onClose} disabled={isBusy}>
            ×
          </button>
        </div>

        <div className="gp-modal-body">
          <div className="gp-form-grid">
            <div className="gp-form-field">
              <label className="gp-form-label">Rider ID</label>
              <input
                className="form-control"
                value={values?.rider_id || ''}
                onChange={(e) => onChange?.({ rider_id: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">Which App</label>
              <input
                className="form-control"
                value={values?.whichapp || ''}
                onChange={(e) => onChange?.({ whichapp: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">Event ID</label>
              <input
                className="form-control"
                value={values?.event_id || ''}
                onChange={(e) => onChange?.({ event_id: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">Department ID</label>
              <input
                className="form-control"
                value={values?.department_id || ''}
                onChange={(e) => onChange?.({ department_id: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">First Name</label>
              <input
                className="form-control"
                value={values?.first_name || ''}
                onChange={(e) => onChange?.({ first_name: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">Last Name</label>
              <input
                className="form-control"
                value={values?.last_name || ''}
                onChange={(e) => onChange?.({ last_name: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">Mobile Number</label>
              <input
                className="form-control"
                value={values?.mobile_number || ''}
                onChange={(e) => onChange?.({ mobile_number: e.target.value })}
                disabled={isBusy}
              />
            </div>

            <div className="gp-form-field">
              <label className="gp-form-label">Email</label>
              <input
                className="form-control"
                value={values?.email || ''}
                onChange={(e) => onChange?.({ email: e.target.value })}
                disabled={isBusy}
              />
            </div>
          </div>

          {errorMessage ? <div className="gp-modal-error">{errorMessage}</div> : null}
        </div>

        <div className="gp-modal-footer">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={isBusy}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              onSubmit({
                rider_id: String(values?.rider_id || '').trim(),
                whichapp: String(values?.whichapp || '').trim(),
                event_id: String(values?.event_id || '').trim(),
                department_id: String(values?.department_id || '').trim(),
              })
            }
            disabled={
              isBusy
              || !String(values?.rider_id || '').trim()
              || !String(values?.whichapp || '').trim()
              || !String(values?.event_id || '').trim()
              || !String(values?.department_id || '').trim()
            }
          >
            {isBusy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ResultEmbed({ payload, wordsSolved, hintsUsed, timeLeftSeconds, onNext, onRetry, onBack }) {
  const roundText = String(payload?.round_text || '')
  const score = Number(payload?.score || 0)
  const status = roundText.toLowerCase().includes('time') ? 'timeout' : score > 0 ? 'correct' : 'wrong'

  return (
    <div className={`gp-result-card gp-result-${status}`}>
      <div className="gp-result-top">
        <div className="gp-result-title">{roundText || 'Result'}</div>
        <div className="gp-result-score">+{score}</div>
      </div>

      <div className="gp-result-meta">
        <div className="gp-meta-item">
          <div className="gp-meta-label">Words</div>
          <div className="gp-meta-value">{wordsSolved}</div>
        </div>
        <div className="gp-meta-item">
          <div className="gp-meta-label">Hints Used</div>
          <div className="gp-meta-value">{hintsUsed}</div>
        </div>
        <div className="gp-meta-item">
          <div className="gp-meta-label">Time Left</div>
          <div className="gp-meta-value">{Math.max(0, Number(timeLeftSeconds) || 0)}s</div>
        </div>
      </div>

      {String(payload?.definition || '').trim() ? (
        <div className="gp-result-definition">
          <div className="gp-definitionLabel">DEFINITION</div>
          <div className="gp-definitionText">{String(payload?.definition || '')}</div>
        </div>
      ) : null}

      <div className="gp-result-actions">
        <button type="button" className="btn btn-primary" onClick={score > 0 ? onNext : onRetry}>
          {score > 0 ? 'Next' : 'Retry'}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  )
}

export default function MagranaPlay({ onBack }) {
  const [identity, setIdentity] = useState(() => loadIdentity())
  const [showIdentityModal, setShowIdentityModal] = useState(() => !loadIdentity())
  const [identityBusy, setIdentityBusy] = useState(false)
  const [identityError, setIdentityError] = useState('')

  const [isLoadingWord, setIsLoadingWord] = useState(false)
  const [gameError, setGameError] = useState('')

  const [identityForm, setIdentityForm] = useState(() => ({
    rider_id: loadIdentity()?.rider_id || '',
    whichapp: loadIdentity()?.whichapp || '',
    event_id: '',
    department_id: '',
    first_name: '',
    last_name: '',
    mobile_number: '',
    email: '',
  }))

  const [activeWordId, setActiveWordId] = useState(null)
  const [round, setRound] = useState(() => buildRoundFromWord({ word: '' }))
  const [activeId, setActiveId] = useState(null)
  const [roundTime, setRoundTime] = useState(30)
  const [timeLeft, setTimeLeft] = useState(30)
  const [gameOver, setGameOver] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [resultPayload, setResultPayload] = useState(null)

  const roundStartedAtMsRef = useRef(null)
  const submitInFlightRef = useRef(false)

  const [score, setScore] = useState(0)
  const [wordsSolved, setWordsSolved] = useState(0)
  const [hintsRemaining, setHintsRemaining] = useState(0)
  const [hintLimit, setHintLimit] = useState(0)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } })
  )

  const activeTileChar = useMemo(() => {
    if (!activeId) return null
    return round.tiles.find((i) => i.id === activeId)?.char || null
  }, [activeId, round.tiles])

  const showSolvedDefinition =
    gameOver && Number(resultPayload?.score || 0) > 0 && String(resultPayload?.definition || '').trim().length > 0

  const fetchNextWord = async (ident) => {
    setIsLoadingWord(true)
    setGameError('')

    try {
      const payload = await startGame({
        rider_id: ident.rider_id,
        whichapp: ident.whichapp,
      })

      const data = payload?.data && typeof payload.data === 'object' ? payload.data : payload

      setActiveWordId(data?.word_id)
      setRound(buildRoundFromWord({ word: data?.word }))

      const t = Number(data?.timer_seconds || 30)
      setRoundTime(t)
      setTimeLeft(t)

      const hl = Number(data?.hint_limit || 0)
      setHintLimit(hl)
      setHintsRemaining(hl)

      setScore(Number(data?.score || 0))
      setGameOver(false)
      setResultPayload(null)
      setIsSubmitting(false)
      submitInFlightRef.current = false

      const startedAtMs = data?.started_at ? Date.parse(data.started_at) : Date.now()
      roundStartedAtMsRef.current = Number.isFinite(startedAtMs) ? startedAtMs : Date.now()

      try {
        sessionStorage.setItem(
          ACTIVE_ROUND_STORAGE_KEY,
          JSON.stringify({
            word_id: data?.word_id,
            word: data?.word,
            timer_seconds: data?.timer_seconds,
            started_at: data?.started_at,
            hint_limit: data?.hint_limit,
            score: data?.score,
          })
        )
      } catch {
        // ignore
      }

      if (!String(data?.word || '').trim()) {
        setGameError('No word received from backend.')
      }
    } catch (err) {
      setGameError(err?.message || 'Failed to start game.')
      throw err
    } finally {
      setIsLoadingWord(false)
    }
  }

  const submitCurrentRound = async ({ enteredAnswer }) => {
    if (!identity || !activeWordId) return
    if (isSubmitting) return
    if (submitInFlightRef.current) return

    submitInFlightRef.current = true
    setIsSubmitting(true)
    setGameOver(true)

    try {
      const startedAt = Number(roundStartedAtMsRef.current || 0)
      const elapsedSeconds = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0
      const timeUsed = Math.max(0, Math.min(Number(roundTime) || 0, elapsedSeconds))
      const usedHints = Math.max(0, Number(hintLimit) - Number(hintsRemaining))

      const resPayload = await submitRound({
        rider_id: identity.rider_id,
        whichapp: identity.whichapp,
        word_id: activeWordId,
        entered_answer: String(enteredAnswer || '')
          .trim()
          .toUpperCase(),
        time_used: timeUsed,
        hints_used: usedHints,
      })

      const res = resPayload?.data && typeof resPayload.data === 'object' ? resPayload.data : resPayload

      setResultPayload(res)
      setWordsSolved((prev) => prev + 1)

      const isCorrect = Number(res?.score || 0) > 0
      if (isCorrect) {
        try {
          const overallPayload = await overallScoreboard({
            rider_id: identity.rider_id,
            whichapp: identity.whichapp,
          })

          const overall = overallPayload?.data && typeof overallPayload.data === 'object' ? overallPayload.data : overallPayload
          const cumulative = Number(overall?.overall?.cumulative_score || overall?.cumulative_score || 0)
          setScore(cumulative)

          try {
            const raw = sessionStorage.getItem(ACTIVE_ROUND_STORAGE_KEY)
            const saved = raw ? JSON.parse(raw) : null
            if (saved) {
              sessionStorage.setItem(ACTIVE_ROUND_STORAGE_KEY, JSON.stringify({ ...saved, score: cumulative }))
            }
          } catch {
            // ignore
          }
        } catch {
          // ignore
        }
      }

      try {
        sessionStorage.removeItem(ACTIVE_ROUND_STORAGE_KEY)
      } catch {
        // ignore
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const endGameAsTimeout = useCallback(() => {
    if (submitInFlightRef.current) return
    if (gameOver) return
    setGameOver(true)
    setResultPayload({
      round_text: 'Time up.',
      word: round.word,
      entered_word: round.tiles.map((t) => t.char).join(''),
      definition: '',
      score: 0,
    })
  }, [gameOver, round.word, round.tiles])

  useEffect(() => {
    if (timeLeft > 0 && !gameOver) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            endGameAsTimeout()
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [timeLeft, gameOver, endGameAsTimeout])

  useEffect(() => {
    if (!identity) {
      setShowIdentityModal(true)
      return
    }

    if (!showIdentityModal && !activeWordId) {
      let restored = false
      try {
        const raw = sessionStorage.getItem(ACTIVE_ROUND_STORAGE_KEY)
        const saved = raw ? JSON.parse(raw) : null
        if (saved && saved.word_id && saved.word && saved.timer_seconds && saved.started_at) {
          const startedAtMs = Date.parse(saved.started_at)
          if (Number.isFinite(startedAtMs)) {
            const elapsed = Math.floor((Date.now() - startedAtMs) / 1000)
            const t = Number(saved.timer_seconds || 30)
            const remaining = Math.max(0, t - elapsed)
            if (remaining > 0) {
              setActiveWordId(saved.word_id)
              setRound(buildRoundFromWord({ word: saved.word }))
              setRoundTime(t)
              setTimeLeft(remaining)
              setHintLimit(Number(saved.hint_limit || 0))
              setHintsRemaining(Number(saved.hint_limit || 0))
              setScore(Number(saved.score || 0))
              setGameOver(false)
              setResultPayload(null)
              setIsSubmitting(false)
              submitInFlightRef.current = false
              roundStartedAtMsRef.current = startedAtMs
              restored = true
            }
          }
        }
      } catch {
        // ignore
      }

      if (!restored) {
        fetchNextWord(identity).catch((err) => {
          setIsLoadingWord(false)
          setGameError(err?.message || 'Failed to start game.')
        })
      }
    }
  }, [identity, showIdentityModal, activeWordId])

  const handleDragStart = (event) => {
    if (gameOver) return
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    if (gameOver) return
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const oldIndex = round.tiles.findIndex((t) => t.id === active.id)
    const newIndex = round.tiles.findIndex((t) => t.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    if (oldIndex === newIndex) return

    const nextTiles = arrayMove(round.tiles, oldIndex, newIndex)
    setRound((prev) => ({ ...prev, tiles: nextTiles }))
    if (checkWin(nextTiles, round.word)) submitCurrentRound({ enteredAnswer: round.word })
  }

  const handleHint = () => {
    if (hintsRemaining <= 0 || gameOver) return

    const targetChars = round.word.split('')

    let fixIndex = -1
    for (let i = 0; i < targetChars.length; i++) {
      if (!round.tiles[i] || round.tiles[i].char !== targetChars[i]) {
        fixIndex = i
        break
      }
    }
    if (fixIndex === -1) return

    const neededChar = targetChars[fixIndex]
    const sourceIndex = round.tiles.findIndex((t, idx) => idx !== fixIndex && t.char === neededChar)
    if (sourceIndex === -1) return

    const nextTiles = arrayMove(round.tiles, sourceIndex, fixIndex)
    setRound((prev) => ({ ...prev, tiles: nextTiles }))
    setHintsRemaining((prev) => prev - 1)
    if (checkWin(nextTiles, round.word)) submitCurrentRound({ enteredAnswer: round.word })
  }

  return (
    <div className="gp-root">
      <IdentityModal
        isOpen={showIdentityModal}
        values={identityForm}
        isBusy={identityBusy}
        errorMessage={identityError}
        onClose={() => {
          if (!identity) {
            onBack?.()
            return
          }
          setShowIdentityModal(false)
        }}
        onChange={(patch) => setIdentityForm((prev) => ({ ...prev, ...(patch || {}) }))}
        onSubmit={async (val) => {
          setIdentityBusy(true)
          setIdentityError('')
          try {
            const riderIdClean = String(val?.rider_id || '').trim()
            if (!(riderIdClean.length === 7 && /^[0-9]+$/.test(riderIdClean))) {
              throw new Error('Invalid rider_id. Must be a 7-digit number.')
            }

            const whichappClean = String(val?.whichapp || '').trim()
            const eventIdClean = String(val?.event_id || '').trim()
            const departmentIdClean = String(val?.department_id || '').trim()

            const upsertPayload = {
              rider_id: riderIdClean,
              whichapp: whichappClean,
              event_id: eventIdClean,
              department_id: departmentIdClean,
              ...(String(identityForm?.first_name || '').trim()
                ? { first_name: String(identityForm.first_name).trim() }
                : {}),
              ...(String(identityForm?.last_name || '').trim()
                ? { last_name: String(identityForm.last_name).trim() }
                : {}),
              ...(String(identityForm?.mobile_number || '').trim()
                ? { mobile_number: String(identityForm.mobile_number).trim() }
                : {}),
              ...(String(identityForm?.email || '').trim()
                ? { email: String(identityForm.email).trim() }
                : {}),
            }

            await upsertIdentity(upsertPayload)

            const savedIdentity = { rider_id: riderIdClean, whichapp: whichappClean }
            saveIdentity(savedIdentity)
            setIdentity(savedIdentity)

            setIdentityForm((prev) => ({
              ...prev,
              rider_id: riderIdClean,
              whichapp: whichappClean,
              event_id: eventIdClean,
              department_id: departmentIdClean,
            }))
            setShowIdentityModal(false)
            try {
              await fetchNextWord(savedIdentity)
            } catch (err) {
              setGameError(err?.message || 'Failed to start game.')
            }
          } catch (e) {
            setIdentityError(e?.message || 'Unable to save player details.')
          } finally {
            setIdentityBusy(false)
          }
        }}
      />

      <header className="gp-header">
        <button type="button" onClick={() => onBack?.()} className="gp-backBtn" aria-label="Back">
          <svg className="gp-iconSm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>

        <div className="gp-timerWrap">
          <div className="gp-timerPill">
            <svg className="gp-iconXs gp-iconPulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="gp-timerText">
              {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="gp-right">
          <button
            type="button"
            onClick={handleHint}
            disabled={hintsRemaining <= 0 || gameOver}
            className="gp-hintBtn"
            aria-label="Hint"
          >
            <svg
              className="gp-iconSm gp-hintIcon"
              fill={hintsRemaining > 0 ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
            <span className="gp-hintBadge">{hintsRemaining}</span>
          </button>

          <div className="gp-scorePill" aria-label="Score">
            <svg className="gp-iconXs gp-scoreIcon" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="gp-scoreText">{score}</span>
          </div>
        </div>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <main className="gp-main">
          <div className="gp-content">
            <div className="gp-panel">
              {gameError ? <div className="gp-modal-error">{gameError}</div> : null}

              {isLoadingWord ? <div className="gp-submitting">Loading…</div> : null}

              <SortableContext items={round.tiles} strategy={rectSortingStrategy} id="tiles-area" disabled={gameOver}>
                <div className="gp-tiles">
                  {round.tiles.map((tile) => (
                    <LetterTile key={tile.id} id={tile.id} char={tile.char} disabled={gameOver} />
                  ))}
                </div>
              </SortableContext>

              {!gameOver ? <p className="gp-boardHint">Rearrange letters</p> : null}

              {showSolvedDefinition ? (
                <div className="gp-definition">
                  <div className="gp-definitionLabel">DEFINITION</div>
                  <div className="gp-definitionText">{String(resultPayload?.definition || '')}</div>
                </div>
              ) : null}
            </div>

            {gameOver && resultPayload ? (
              <div className="gp-resultEmbed">
                <ResultEmbed
                  payload={resultPayload}
                  wordsSolved={wordsSolved}
                  hintsUsed={Math.max(0, Number(hintLimit) - Number(hintsRemaining))}
                  timeLeftSeconds={timeLeft}
                  onNext={() => fetchNextWord(identity).catch(() => {})}
                  onRetry={() => fetchNextWord(identity).catch(() => {})}
                  onBack={() => onBack?.()}
                />
              </div>
            ) : null}

            {isSubmitting ? <div className="gp-submitting">Submitting…</div> : null}
          </div>
        </main>

        <DragOverlay>{activeId ? <LetterTile char={activeTileChar} isOverlay /> : null}</DragOverlay>
      </DndContext>
    </div>
  )
}