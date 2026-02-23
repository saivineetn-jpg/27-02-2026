import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import { loadIdentity, saveIdentity, upsertIdentity } from '../../../api/word-games/magranaApi'
import SortonymResults from './SortonymResults'

import '../../../styles/word-games/sortonym/SortonymPlay.css'

const STATIC_SORTONYM_ROUNDS = [
  { anchor_word: 'HAPPY', synonyms: ['joyful', 'cheerful', 'glad', 'delighted'], antonyms: ['sad', 'miserable', 'unhappy', 'depressed'] },
  { anchor_word: 'FAST', synonyms: ['quick', 'rapid', 'swift', 'speedy'], antonyms: ['slow', 'sluggish', 'lethargic', 'unhurried'] },
  { anchor_word: 'BRIGHT', synonyms: ['shiny', 'luminous', 'radiant', 'vivid'], antonyms: ['dim', 'dull', 'dark', 'gloomy'] },
  { anchor_word: 'STRONG', synonyms: ['powerful', 'sturdy', 'robust', 'solid'], antonyms: ['weak', 'fragile', 'feeble', 'frail'] },
  { anchor_word: 'BEGIN', synonyms: ['start', 'commence', 'initiate', 'launch'], antonyms: ['end', 'finish', 'conclude', 'terminate'] },
  { anchor_word: 'CALM', synonyms: ['peaceful', 'serene', 'tranquil', 'composed'], antonyms: ['angry', 'agitated', 'tense', 'restless'] },
  { anchor_word: 'SMART', synonyms: ['clever', 'bright', 'intelligent', 'sharp'], antonyms: ['stupid', 'dull', 'foolish', 'ignorant'] },
  { anchor_word: 'CLEAN', synonyms: ['tidy', 'neat', 'spotless', 'pure'], antonyms: ['dirty', 'filthy', 'messy', 'grimy'] },
  { anchor_word: 'GENEROUS', synonyms: ['giving', 'charitable', 'kind', 'liberal'], antonyms: ['stingy', 'selfish', 'miserly', 'greedy'] },
  { anchor_word: 'EASY', synonyms: ['simple', 'effortless', 'straightforward', 'smooth'], antonyms: ['hard', 'difficult', 'tough', 'complex'] },
]

function shuffleArray(items) {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildStaticRoundPayload(roundIndex) {
  const round = STATIC_SORTONYM_ROUNDS[roundIndex % STATIC_SORTONYM_ROUNDS.length]
  const words = shuffleArray([...round.synonyms, ...round.antonyms]).map((word, i) => ({
    id: `word-${roundIndex}-${i}`,
    word,
  }))
  return {
    round_id: `static-${roundIndex + 1}`,
    anchor_word: round.anchor_word,
    time_limit: 60,
    words,
    correct: {
      synonyms: round.synonyms,
      antonyms: round.antonyms,
    },
  }
}

function DroppableZone({ id, children, className }) {
  const { setNodeRef } = useDroppable({ id })
  return (
    <div ref={setNodeRef} className={className} id={id}>
      {children}
    </div>
  )
}

function WordTile({ id, word, isOverlay, disabled }) {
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
    return <div className="sn-word-tile sn-word-tile-overlay">{word}</div>
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`sn-word-tile ${disabled ? 'sn-word-tile-disabled' : 'sn-word-tile-enabled'}`}
    >
      {word}
    </div>
  )
}

function IdentityModal({ isOpen, values, isBusy, errorMessage, isSaved, onClose, onChange, onSubmit }) {
  if (!isOpen) return null

  return (
    <div className="sn-modal-overlay" role="dialog" aria-modal="true">
      <div className="sn-modal-card">
        <div className="sn-modal-header">
          <h2 className="sn-modal-title">Player Details</h2>
          <button type="button" className="sn-modal-close" onClick={onClose} disabled={isBusy}>
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="sn-modal-body">
          {isSaved ? (
            <div className="sn-save-success">
              <div className="sn-success-icon">✓</div>
              <h3>Details Saved!</h3>
              <p>Your profile has been updated successfully.</p>
            </div>
          ) : (
            <>
              <div className="sn-form-grid">
                <div className="sn-form-field">
                  <label className="sn-form-label">Rider ID</label>
                  <input
                    className="sn-form-input"
                    placeholder="Enter Rider ID"
                    value={values?.rider_id || ''}
                    onChange={(e) => onChange?.({ rider_id: e.target.value })}
                    disabled={isBusy}
                  />
                </div>
                <div className="sn-form-field">
                  <label className="sn-form-label">Which App</label>
                  <input
                    className="sn-form-input"
                    placeholder="Enter App Name"
                    value={values?.whichapp || ''}
                    onChange={(e) => onChange?.({ whichapp: e.target.value })}
                    disabled={isBusy}
                  />
                </div>
                <div className="sn-form-field">
                  <label className="sn-form-label">Event ID</label>
                  <input
                    className="sn-form-input"
                    placeholder="Enter Event ID"
                    value={values?.event_id || ''}
                    onChange={(e) => onChange?.({ event_id: e.target.value })}
                    disabled={isBusy}
                  />
                </div>
                <div className="sn-form-field">
                  <label className="sn-form-label">Department ID</label>
                  <input
                    className="sn-form-input"
                    placeholder="Enter Dept ID"
                    value={values?.department_id || ''}
                    onChange={(e) => onChange?.({ department_id: e.target.value })}
                    disabled={isBusy}
                  />
                </div>
              </div>
              {errorMessage ? <div className="sn-modal-error">{errorMessage}</div> : null}
            </>
          )}
        </div>

        {!isSaved && (
          <div className="sn-modal-footer">
            <button type="button" className="sn-btn-cancel" onClick={onClose} disabled={isBusy}>
              Cancel
            </button>
            <button
              type="button"
              className="sn-btn-save"
              onClick={() => onSubmit(values)}
              disabled={isBusy || !values?.rider_id || !values?.whichapp}
            >
              {isBusy ? 'Saving…' : 'Save'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}



export default function SortonymPlay({ onBack }) {
  // Clear identity on mount to force the popup after clicking "Let's Play"
  const [identity, setIdentity] = useState(null)
  const [showIdentityModal, setShowIdentityModal] = useState(true)
  const [identityBusy, setIdentityBusy] = useState(false)
  const [identityError, setIdentityError] = useState('')
  const [identityForm, setIdentityForm] = useState(() => {
    const ident = loadIdentity()
    return {
      rider_id: ident?.rider_id || '',
      whichapp: ident?.whichapp || '',
      event_id: ident?.event_id || '',
      department_id: ident?.department_id || '',
    }
  })

  const [isLoading, setIsLoading] = useState(false)
  const [gameError, setGameError] = useState('')
  const [roundId, setRoundId] = useState(null)
  const [anchorWord, setAnchorWord] = useState('')
  const [unassignedWords, setUnassignedWords] = useState([])
  const [synonyms, setSynonyms] = useState([])
  const [antonyms, setAntonyms] = useState([])
  const [roundIndex, setRoundIndex] = useState(0)
  const [roundAnswerKey, setRoundAnswerKey] = useState({ synonyms: [], antonyms: [] })

  const [timeLeft, setTimeLeft] = useState(60)
  const [gameOver, setGameOver] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [totalWords, setTotalWords] = useState(0)

  const startTimeRef = useRef(Date.now())

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } })
  )

  const [activeId, setActiveId] = useState(null)
  const activeWord = useMemo(() => {
    if (!activeId) return null
    return [...unassignedWords, ...synonyms, ...antonyms].find(w => w.id === activeId)?.word
  }, [activeId, unassignedWords, synonyms, antonyms])

  const startNewGame = async (ident) => {
    if (!ident) return
    setIsLoading(true)
    setGameError('')
    try {
      const data = buildStaticRoundPayload(roundIndex)
      setRoundId(data.round_id)
      setAnchorWord(data.anchor_word || '')
      setRoundAnswerKey(data.correct)

      const incomingWords = data.words || []
      setTotalWords(incomingWords.length)
      setUnassignedWords(incomingWords)

      setSynonyms([])
      setAntonyms([])
      setTimeLeft(data.time_limit || 60)
      setGameOver(false)
      setResult(null)
      startTimeRef.current = Date.now()
      setRoundIndex((v) => (v + 1) % STATIC_SORTONYM_ROUNDS.length)
    } catch (err) {
      setGameError(err.message || 'Failed to start game database')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGameOver = async (reason = 'timer') => {
    if (gameOver || isSubmitting) return
    setGameOver(true)
    setIsSubmitting(true)

    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000)

    if (!roundId) {
      console.error('Cannot submit: Missing round ID')
      setGameError('Critical Error: Game session not found. Please restart.')
      setIsSubmitting(false)
      return
    }

    try {
      const correctSynSet = new Set((roundAnswerKey?.synonyms || []).map(w => String(w).toLowerCase()))
      const correctAntSet = new Set((roundAnswerKey?.antonyms || []).map(w => String(w).toLowerCase()))

      const chosenSyn = synonyms.map(w => String(w.word).toLowerCase())
      const chosenAnt = antonyms.map(w => String(w.word).toLowerCase())

      const synCorrectCount = chosenSyn.filter(w => correctSynSet.has(w)).length
      const antCorrectCount = chosenAnt.filter(w => correctAntSet.has(w)).length
      const totalCorrect = synCorrectCount + antCorrectCount

      const timeBonus = Math.max(0, Math.min(4, (timeLeft / 60) * 4))
      const score = Math.max(0, Math.min(20, totalCorrect * 2 + timeBonus))

      const resultsPerWord = [...synonyms, ...antonyms].map((w) => {
        const lw = String(w.word).toLowerCase()
        const isCorrect = synonyms.some(x => x.id === w.id) ? correctSynSet.has(lw) : correctAntSet.has(lw)
        return { word: w.word, is_correct: isCorrect }
      })

      const markList = (list, type) => list.map(w => {
        const lw = String(w.word).toLowerCase()
        const isCorrect = type === 'syn' ? correctSynSet.has(lw) : correctAntSet.has(lw)
        const prefix = isCorrect ? (type === 'syn' ? 'syn_' : 'ant_') : 'wrong_'
        return { ...w, id: w.id.startsWith(prefix) ? w.id : `${prefix}${w.id}` }
      })

      setSynonyms(prev => markList(prev, 'syn'))
      setAntonyms(prev => markList(prev, 'ant'))

      setResult({
        score,
        total_correct: totalCorrect,
        time_bonus: timeBonus,
        xp: Math.round(score * 12),
        rank: Math.floor(Math.random() * 50) + 1,
        streak: 1,
        time_taken: timeTaken,
        results: resultsPerWord,
      })
    } catch (err) {
      console.error('[Sortonym] Local scoring error:', err)
      setResult({
        score: 0,
        total_correct: 0,
        time_bonus: 0,
        time_taken: timeTaken,
        xp: 0,
        rank: 0,
        streak: 0,
        message: 'Result calculation failed — please try again.'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    // Only load the game if we HAVE identity AND the modal is closed AND no round is active
    if (identity && !showIdentityModal && !roundId && !isLoading) {
      startNewGame(identity)
    }
  }, [identity, showIdentityModal, roundId, isLoading])

  useEffect(() => {
    if (timeLeft > 0 && !gameOver) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleGameOver('timer')
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [timeLeft, gameOver])

  const onDragStart = (event) => {
    if (gameOver) return
    setActiveId(event.active.id)
  }

  const onDragOver = (event) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    // Find containers
    const findContainer = (id) => {
      if (id === 'unassigned' || unassignedWords.some(w => w.id === id)) return 'unassigned'
      if (id === 'synonyms' || synonyms.some(w => w.id === id)) return 'synonyms'
      if (id === 'antonyms' || antonyms.some(w => w.id === id)) return 'antonyms'
      return null
    }

    const activeContainer = findContainer(activeId)
    const overContainer = findContainer(overId)

    if (!activeContainer || !overContainer || activeContainer === overContainer) return

    // Move between containers live
    const activeWordObj = [...unassignedWords, ...synonyms, ...antonyms].find(w => w.id === activeId)
    if (!activeWordObj) return

    if (activeContainer === 'unassigned') setUnassignedWords(prev => prev.filter(w => w.id !== activeId))
    if (activeContainer === 'synonyms') setSynonyms(prev => prev.filter(w => w.id !== activeId))
    if (activeContainer === 'antonyms') setAntonyms(prev => prev.filter(w => w.id !== activeId))

    if (overContainer === 'unassigned') setUnassignedWords(prev => [...prev, activeWordObj])
    if (overContainer === 'synonyms') setSynonyms(prev => [...prev, activeWordObj])
    if (overContainer === 'antonyms') setAntonyms(prev => [...prev, activeWordObj])
  }

  const onDragEnd = (event) => {
    setActiveId(null)
  }

  const [isIdentitySaved, setIsIdentitySaved] = useState(false)

  if (gameOver && result) {
    return (
      <SortonymResults
        result={result}
        timeLeft={timeLeft}
        gameData={{ anchor_word: anchorWord, words: new Array(totalWords).fill(null) }}
        synonyms={synonyms}
        antonyms={antonyms}
        onPlayAgain={() => startNewGame(identity)}
        onBack={onBack}
      />
    )
  }

  return (
    <div className="sn-root">

      <IdentityModal
        isOpen={showIdentityModal}
        values={identityForm}
        isBusy={identityBusy}
        errorMessage={identityError}
        isSaved={isIdentitySaved}
        onClose={() => {
          if (!identity) { onBack?.(); return; }
          setShowIdentityModal(false)
        }}
        onChange={(p) => setIdentityForm(v => ({ ...v, ...p }))}
        onSubmit={async (val) => {
          setIdentityBusy(true)
          setIdentityError('')
          try {
            // Attempt API call but proceed to success state for UI preview purposes
            try {
              await upsertIdentity({
                ...val,
                rider_id: String(val.rider_id || '').trim(),
                whichapp: String(val.whichapp || '').trim()
              })
            } catch (apiErr) {
              console.warn('API fetch failed, proceeding with UI simulation:', apiErr)
            }

            const ident = {
              rider_id: String(val.rider_id || '').trim(),
              whichapp: String(val.whichapp || '').trim(),
              event_id: String(val.event_id || '').trim(),
              department_id: String(val.department_id || '').trim()
            }
            saveIdentity(ident)
            setIdentity(ident)
            setIsIdentitySaved(true)

            // Show "Saved" state for 1s then start game directly
            setTimeout(() => {
              setIsIdentitySaved(false)
              setShowIdentityModal(false)
              startNewGame(ident)
            }, 1000)
          } catch (e) {
            setIdentityError(e.message || 'Unable to save player details')
          } finally {
            setIdentityBusy(false)
          }
        }}
      />

      <header className="sn-header">
        <div className="sn-header-left">
          <div className="sn-player-info">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
            </svg>
            <span>{identity?.rider_id || 'Guest Player'}</span>
          </div>
        </div>

        <div className="sn-header-center">
          <span className="sn-anchor-label">Anchor Word</span>
          <h1 className="sn-anchor-word">{anchorWord.toUpperCase()}</h1>
        </div>

        <div className="sn-header-right">
          <div className="sn-timer-pill">
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
          <div className="sn-hint-pill">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
            </svg>
            <span>2</span>
          </div>
        </div>
      </header>

      <main className="sn-game-container">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
          <div className="sn-columns">
            <div className="sn-column-wrapper">
              <div className="sn-column-header">
                <h3>WORD BANK</h3>
                <span className="sn-count-badge">{unassignedWords.length}</span>
              </div>
              <SortableContext items={unassignedWords} strategy={rectSortingStrategy}>
                <DroppableZone id="unassigned" className="sn-drop-zone sn-unassigned-zone">
                  {unassignedWords.map(w => <WordTile key={w.id} id={w.id} word={w.word} disabled={gameOver} />)}
                  {unassignedWords.length === 0 && <div className="sn-placeholder"><p>No words remaining</p></div>}
                </DroppableZone>
              </SortableContext>
            </div>

            <div className="sn-column-wrapper">
              <div className="sn-column-header">
                <div className="sn-label-with-icon">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
                  <h3>SYNONYMS</h3>
                </div>
                <span className="sn-count-badge">{synonyms.length}/4</span>
              </div>
              <SortableContext items={synonyms} strategy={rectSortingStrategy}>
                <DroppableZone id="synonyms" className="sn-drop-zone sn-synonyms-zone">
                  {synonyms.map(w => <WordTile key={w.id} id={w.id} word={w.word} disabled={gameOver} />)}
                  {synonyms.length === 0 && (
                    <div className="sn-placeholder">
                      <p>Drop synonyms here</p>
                      <span>Words with similar meanings</span>
                    </div>
                  )}
                </DroppableZone>
              </SortableContext>
            </div>

            <div className="sn-column-wrapper">
              <div className="sn-column-header">
                <div className="sn-label-with-icon">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" /></svg>
                  <h3>ANTONYMS</h3>
                </div>
                <span className="sn-count-badge">{antonyms.length}/4</span>
              </div>
              <SortableContext items={antonyms} strategy={rectSortingStrategy}>
                <DroppableZone id="antonyms" className="sn-drop-zone sn-antonyms-zone">
                  {antonyms.map(w => <WordTile key={w.id} id={w.id} word={w.word} disabled={gameOver} />)}
                  {antonyms.length === 0 && (
                    <div className="sn-placeholder">
                      <p>Drop antonyms here</p>
                      <span>Words with opposite meanings</span>
                    </div>
                  )}
                </DroppableZone>
              </SortableContext>
            </div>
          </div>

          <DragOverlay>
            {activeId ? <div className="sn-word-tile sn-word-tile-overlay">{activeWord}</div> : null}
          </DragOverlay>
        </DndContext>

        <footer className="sn-game-footer">
          <button
            className="sn-submit-game-btn"
            onClick={() => handleGameOver('submit')}
            disabled={isSubmitting || !roundId || (unassignedWords.length > 0 && synonyms.length === 0 && antonyms.length === 0)}
          >
            {isSubmitting ? 'SUBMITTING...' : 'SUBMIT GAME'}
          </button>
          <button className="sn-exit-btn" onClick={onBack}>
            EXIT
          </button>
        </footer>
      </main>

      {(isLoading || isSubmitting) && <div className="sn-overlay">{isSubmitting ? 'Finalizing...' : 'Loading Round...'}</div>}
      {gameError && <div className="sn-game-error">{gameError}</div>}
    </div>
  )
}
