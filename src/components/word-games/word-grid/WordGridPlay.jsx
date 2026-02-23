import { useEffect, useMemo, useRef, useState } from 'react'

import styles from './wordgrid_style.module.css'

const API_ROOT = '/api/wordgrid'
const GRID_SIZE = 9
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const RIDER_ID = '1234568'
const WHICH_APP = 'lifecykul11'
const EVENT_ID = 'WRDLLETSPLAY2023'
const DEPARTMENT_ID = 'WRDLWORDGRID'
const API_PROXY_TARGET = import.meta.env.VITE_API_PROXY_TARGET
const API_BASE_URL = API_PROXY_TARGET
  ? ''
  : import.meta.env.VITE_WORD_GRID_API_BASE_URL || 'http://dev-word-grid.zdotapps.in'

async function httpJson(path, { method = 'GET', body = null } = {}) {
  const base = API_BASE_URL ? API_BASE_URL.replace(/\/$/, '') : ''
  const url = `${base}${path}`
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }
  if (body) opts.body = JSON.stringify(body)
  const res = await fetch(url, opts)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return res.json().catch(() => null)
}

async function createSession({ rider_id, which_app, event_id, department_id = null }) {
  return httpJson(`${API_ROOT}/game/start/`, {
    method: 'POST',
    body: { rider_id, which_app, event_id, department_id },
  })
}

async function finishSession(payload) {
  return httpJson(`${API_ROOT}/result/`, {
    method: 'POST',
    body: payload,
  })
}

async function getBestScore({ rider_id, which_app }) {
  return httpJson(`${API_ROOT}/leaderboard/get/`, {
    method: 'POST',
    body: { rider_id, which_app },
  })
}

async function getHome({ rider_id, which_app }) {
  return getBestScore({ rider_id, which_app })
}

function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(''))
}

function buildHighlightMap(placements) {
  const map = {}
  placements.forEach((path, wordIndex) => {
    path.forEach((p) => {
      map[`${p.r},${p.c}`] = wordIndex
    })
  })
  return map
}

function formatTime(seconds) {
  const mm = String(Math.floor(seconds / 60)).padStart(1, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function clampStepDelta(v) {
  if (v === 0) return 0
  return v > 0 ? 1 : -1
}

function buildLinePath(start, end) {
  const dr0 = end.r - start.r
  const dc0 = end.c - start.c
  if (dr0 === 0 && dc0 === 0) return [start]

  const dr = clampStepDelta(dr0)
  const dc = clampStepDelta(dc0)

  if (Math.abs(dr0) !== 0 && Math.abs(dc0) !== 0) {
    if (Math.abs(dr0) !== Math.abs(dc0)) return null
  }

  const steps = Math.max(Math.abs(dr0), Math.abs(dc0))
  const path = []
  let r = start.r
  let c = start.c
  for (let i = 0; i <= steps; i++) {
    path.push({ r, c })
    r += dr
    c += dc
  }
  return path
}

const palette = [
  '#F6A7C1',
  '#FAD7A0',
  '#A9DFBF',
  '#AED6F1',
  '#D7BDE2',
  '#F5B7B1',
  '#D5F5E3',
  '#F9E79F',
  '#D6EAF8',
  '#E8DAEF',
  '#FADBD8',
  '#D4EFDF',
]

function GamePlay({ onBack, onFinish }) {
  const [session, setSession] = useState(null)
  const [error, setError] = useState(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [revealedHintWord, setRevealedHintWord] = useState('')
  const [revealedHintWords, setRevealedHintWords] = useState(() => new Set())
  const [isDragging, setIsDragging] = useState(false)
  const [dragPath, setDragPath] = useState([])
  const [invalidPulse, setInvalidPulse] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(null)
  const [isPaused, setIsPaused] = useState(false)
  const [starting, setStarting] = useState(false)

  const dragPathRef = useRef([])
  const autoFinishRef = useRef(false)
  const pauseAccumRef = useRef(0)
  const pauseStartedRef = useRef(null)
  const gridRef = useRef(null)

  const [gridMetrics, setGridMetrics] = useState({ cell: 44, gap: 10, pad: 14 })
  const [cellCenters, setCellCenters] = useState(() => new Map())

  useEffect(() => {
    if (starting || session) return
    setStarting(true)
    const start = async () => {
      try {
        if (!RIDER_ID || !WHICH_APP || !EVENT_ID || !DEPARTMENT_ID) {
          throw new Error('Word Grid environment variables are not configured.')
        }
        setError(null)
        setHintsUsed(0)
        setRevealedHintWord('')
        setRevealedHintWords(new Set())
        const puzzle = await createSession({
          rider_id: RIDER_ID,
          which_app: WHICH_APP,
          event_id: EVENT_ID,
          department_id: DEPARTMENT_ID,
        })

        const nowIso = new Date().toISOString()
        const normalizedSession = {
          grid_id: puzzle.grid_id,
          grid_size: puzzle.grid_size,
          grid: puzzle.grid,
          target_words: puzzle.target_words,
          hint_limit: puzzle.hint_limit,
          timer_seconds: puzzle.timer_seconds,
          started_at: nowIso,
          is_finished: false,
          found_words: [],
          score: 0,
          hints_used: 0,
        }

        setSession(normalizedSession)
      } catch (e) {
        setError(e?.message || 'Failed to start game.')
      } finally {
        setStarting(false)
      }
    }
    start()
  }, [starting, session])

  useEffect(() => {
    const el = gridRef.current
    if (!el) return

    const compute = () => {
      const cellEl = el.querySelector('[data-cell]')
      if (!cellEl) return

      const cell = cellEl.getBoundingClientRect().width || 44
      const gap = 8
      const pad = 12
      setGridMetrics({ cell, gap, pad })

      const gridRect = el.getBoundingClientRect()
      const nextCenters = new Map()
      for (const c of el.querySelectorAll('[data-cell]')) {
        const r = Number(c.getAttribute('data-r'))
        const col = Number(c.getAttribute('data-c'))
        if (Number.isNaN(r) || Number.isNaN(col)) continue
        const rect = c.getBoundingClientRect()
        nextCenters.set(`${r},${col}`, {
          x: rect.left - gridRect.left + rect.width / 2,
          y: rect.top - gridRect.top + rect.height / 2,
        })
      }
      setCellCenters(nextCenters)
    }

    compute()
    const ro = new ResizeObserver(() => compute())
    ro.observe(el)
    return () => ro.disconnect()
  }, [session?.grid])

  const wordColorMap = useMemo(() => {
    const map = new Map()
    const found = session?.found_words ?? []
    for (let i = 0; i < found.length; i++) {
      const w = String(found[i]?.word || '')
      if (!w) continue
      if (map.has(w)) continue
      map.set(w, palette[i % palette.length])
    }
    return map
  }, [session?.found_words])

  const foundCellColors = useMemo(() => {
    const map = new Map()
    for (const fw of session?.found_words ?? []) {
      const w = String(fw?.word || '')
      const color = wordColorMap.get(w)
      if (!color) continue
      for (const step of fw.path ?? []) {
        const key = `${step.r},${step.c}`
        const list = map.get(key) || []
        if (!list.includes(color)) list.push(color)
        map.set(key, list)
      }
    }
    return map
  }, [session?.found_words, wordColorMap])

  useEffect(() => {
    if (!session?.started_at || !Number.isFinite(session?.timer_seconds)) {
      setRemainingSeconds(null)
      return
    }

    const startedMs = new Date(session.started_at).getTime()
    const total = Number(session.timer_seconds)
    if (!Number.isFinite(startedMs) || !Number.isFinite(total)) {
      setRemainingSeconds(null)
      return
    }

    const computeRemaining = () => {
      const extraPausedMs =
        pauseAccumRef.current +
        (isPaused && pauseStartedRef.current ? Date.now() - pauseStartedRef.current : 0)
      const elapsed = Math.max(0, Math.floor((Date.now() - startedMs - extraPausedMs) / 1000))
      return Math.max(0, total - elapsed)
    }

    setRemainingSeconds((prev) => (prev == null ? computeRemaining() : prev))
    if (session.is_finished) return
    if (isPaused) return

    const t = setInterval(() => {
      setRemainingSeconds(computeRemaining())
    }, 250)

    return () => clearInterval(t)
  }, [session?.is_finished, session?.started_at, session?.timer_seconds, isPaused])

  const foundTargetCount = useMemo(() => {
    const words = Array.isArray(session?.found_words) ? session.found_words : []
    return words.filter((w) => String(w?.type || 'target') === 'target').length
  }, [session?.found_words])

  const targetCount = session?.target_words?.length ?? 0

  useEffect(() => {
    if (!session || !targetCount) return
    if (foundTargetCount !== targetCount) return
    if (autoFinishRef.current) return

    autoFinishRef.current = true
    const doFinish = async () => {
      let result = null
      try {
        const total = Number(session.timer_seconds || 0) || 0
        const remaining = Number(remainingSeconds ?? total) || 0
        const time_taken_seconds = Math.max(0, total - remaining)
        const correctWords = (session.found_words || [])
          .filter((w) => String(w?.type || 'target') === 'target')
          .map((w) => String(w?.word || ''))
          .filter(Boolean)

        result = await finishSession({
          rider_id: RIDER_ID,
          which_app: WHICH_APP,
          event_id: EVENT_ID,
          grid_id: session.grid_id,
          time_taken_seconds,
          hints_used: Number(hintsUsed || 0),
          correct_target_words: correctWords,
        })
      } catch {
        autoFinishRef.current = false
      } finally {
        const finishedAt = new Date().toISOString()
        const finalScore = Number(result?.score ?? session?.score ?? 0)
        const finalSession = {
          ...(session || {}),
          score: finalScore,
          is_finished: true,
          finished_at: finishedAt,
          hints_used: Number(result?.hints_used ?? hintsUsed ?? session?.hints_used ?? 0),
          result_text: result?.result_text ?? session?.result_text,
        }
        setSession(finalSession)
        onFinish?.(finalSession)
      }
    }
    doFinish()
  }, [foundTargetCount, hintsUsed, onFinish, remainingSeconds, session, targetCount])

  useEffect(() => {
    if (remainingSeconds === 0 && session && !session.is_finished) {
      const doFinish = async () => {
        let result = null
        try {
          const total = Number(session.timer_seconds || 0) || 0
          const time_taken_seconds = total
          const correctWords = (session.found_words || [])
            .filter((w) => String(w?.type || 'target') === 'target')
            .map((w) => String(w?.word || ''))
            .filter(Boolean)

          result = await finishSession({
            rider_id: RIDER_ID,
            which_app: WHICH_APP,
            event_id: EVENT_ID,
            grid_id: session.grid_id,
            time_taken_seconds,
            hints_used: Number(hintsUsed || 0),
            correct_target_words: correctWords,
          })
        } catch {
          // ignore
        } finally {
          const finishedAt = new Date().toISOString()
          const finalScore = Number(result?.score ?? session?.score ?? 0)
          const finalSession = {
            ...(session || {}),
            score: finalScore,
            is_finished: true,
            finished_at: finishedAt,
            hints_used: Number(result?.hints_used ?? hintsUsed ?? session?.hints_used ?? 0),
            result_text: result?.result_text ?? session?.result_text,
          }
          setSession(finalSession)
          onFinish?.(finalSession)
        }
      }
      doFinish()
    }
  }, [remainingSeconds, hintsUsed, onFinish, session])

  useEffect(() => {
    dragPathRef.current = dragPath
  }, [dragPath])

  const clearSelection = () => {
    setIsDragging(false)
    setDragPath([])
  }

  const handleCellPointerDown = (e, r, c) => {
    if (!session || session.is_finished || isPaused) return
    e.preventDefault?.()
    setError(null)
    setIsDragging(true)
    setDragPath([{ r, c }])
    try {
      gridRef.current?.setPointerCapture?.(e.pointerId)
    } catch {}
  }

  const updatePathTo = (r, c) => {
    const start = dragPath[0]
    if (!start) return
    const next = buildLinePath(start, { r, c })
    if (!next) return
    const size = session?.grid?.length ?? 0
    for (const p of next) {
      if (p.r < 0 || p.c < 0 || p.r >= size || p.c >= size) return
    }
    setDragPath(next)
  }

  const handleGridPointerMove = (e) => {
    if (!isDragging || isPaused) return
    e.preventDefault?.()
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el) return
    const cell = el.closest?.('[data-cell]')
    if (!cell) return
    const r = Number(cell.getAttribute('data-r'))
    const c = Number(cell.getAttribute('data-c'))
    if (Number.isNaN(r) || Number.isNaN(c)) return
    updatePathTo(r, c)
  }

  const finalizeSelection = () => {
    if (!session || !Array.isArray(session.grid)) {
      clearSelection()
      return
    }
    const path = dragPathRef.current || []
    if (!Array.isArray(path) || path.length < 2) {
      clearSelection()
      return
    }
    const grid = session.grid || []
    const letters = path
      .map(({ r, c }) => (grid?.[r] && grid[r][c] ? grid[r][c] : ''))
      .join('')
      .toUpperCase()
    if (!letters) {
      clearSelection()
      return
    }
    const targetSet = new Set((session.target_words || []).map((w) => String(w || '').toUpperCase()))
    const isTarget = targetSet.has(letters)
    if (!isTarget) {
      setInvalidPulse(true)
      setTimeout(() => {
        setInvalidPulse(false)
        clearSelection()
      }, 220)
      return
    }
    const payloadPath = path.map((p) => ({ r: p.r, c: p.c }))
    setSession((prev) => {
      if (!prev) return prev
      const found = Array.isArray(prev.found_words) ? [...prev.found_words] : []
      if (!found.some((fw) => String(fw?.word || '') === letters)) {
        found.push({
          word: letters,
          path: payloadPath,
          type: 'target',
          found_at: new Date().toISOString(),
        })
      }
      return { ...prev, found_words: found }
    })
    clearSelection()
  }

  const handlePointerUp = () => {
    if (!isDragging) return
    setIsDragging(false)
    finalizeSelection()
  }

  useEffect(() => {
    if (!isDragging) return
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [isDragging])

  const resumeGame = () => {
    if (pauseStartedRef.current) {
      pauseAccumRef.current += Date.now() - pauseStartedRef.current
      pauseStartedRef.current = null
    }
    setIsPaused(false)
  }

  const timerText = useMemo(() => {
    const seconds = remainingSeconds ?? session?.timer_seconds ?? 0
    const mm = String(Math.floor(seconds / 60)).padStart(1, '0')
    const ss = String(seconds % 60).padStart(2, '0')
    return `${mm}:${ss}`
  }, [remainingSeconds, session?.timer_seconds])

  const score = session?.score ?? 0
  const foundCells = useMemo(() => new Set(foundCellColors.keys()), [foundCellColors])

  const foundWordSet = useMemo(() => {
    const s = new Set()
    for (const fw of session?.found_words ?? []) {
      const upper = String(fw?.word || '').toUpperCase()
      if (upper) s.add(upper)
    }
    return s
  }, [session?.found_words])

  const hintDisabled = useMemo(() => {
    const limit = Number(session?.hint_limit ?? 0)
    if (limit > 0 && hintsUsed >= limit) return true
    const remainingTargets = (session?.target_words ?? [])
      .map((w) => String(w || '').toUpperCase())
      .filter(Boolean)
      .filter((w) => !foundWordSet.has(w))
    return remainingTargets.length === 0
  }, [foundWordSet, hintsUsed, session?.hint_limit, session?.target_words])

  const handleHint = () => {
    if (!session) return
    if (hintDisabled) return

    const targets = (session.target_words ?? [])
      .map((w) => String(w || '').toUpperCase())
      .filter(Boolean)

    const remainingTargets = targets.filter((w) => !foundWordSet.has(w))
    if (!remainingTargets.length) return

    const revealed = revealedHintWords instanceof Set ? revealedHintWords : new Set()
    const next = remainingTargets.find((w) => !revealed.has(w)) || remainingTargets[0]

    const nextRevealed = new Set(revealed)
    nextRevealed.add(next)
    setRevealedHintWords(nextRevealed)
    setRevealedHintWord(next)
    setHintsUsed((v) => v + 1)
    setSession((prev) => (prev ? { ...prev, hints_used: (prev.hints_used || 0) + 1 } : prev))
  }

  const selectionColor = useMemo(() => {
    const idx = (session?.found_words?.length ?? 0) % palette.length
    return palette[idx] || '#0bb14a'
  }, [session?.found_words?.length])

  const foundOverlays = useMemo(() => {
    const overlays = []
    const { cell } = gridMetrics
    const thickness = Math.max(8, cell * 0.7)
    const opacity = 0.6

    for (const fw of session?.found_words ?? []) {
      const word = String(fw?.word || '')
      const color = wordColorMap.get(word)
      const path = fw?.path ?? []
      if (!color || !Array.isArray(path) || path.length < 2) continue
      const a = path[0]
      const b = path[path.length - 1]
      if (!a || !b) continue
      const p1 = cellCenters.get(`${a.r},${a.c}`)
      const p2 = cellCenters.get(`${b.r},${b.c}`)
      if (!p1 || !p2) continue
      const dx = p2.x - p1.x
      const dy = p2.y - p1.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      const length = dist + cell * 0.8
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI
      overlays.push({
        key: word,
        color,
        opacity,
        thickness,
        length,
        cx: (p1.x + p2.x) / 2,
        cy: (p1.y + p2.y) / 2,
        angle,
      })
    }
    return overlays
  }, [cellCenters, gridMetrics, session?.found_words, wordColorMap])

  const selectionOverlay = useMemo(() => {
    const { cell } = gridMetrics
    const thickness = Math.max(8, cell * 0.75)
    if (!Array.isArray(dragPath) || dragPath.length === 0) return null
    const a = dragPath[0]
    if (!a) return null
    const p1 = cellCenters.get(`${a.r},${a.c}`)
    if (!p1) return null
    if (dragPath.length === 1) {
      return { mode: 'dot', cx: p1.x, cy: p1.y, thickness }
    }
    const b = dragPath[dragPath.length - 1]
    if (!b) return null
    const p2 = cellCenters.get(`${b.r},${b.c}`)
    if (!p2) return null
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    const length = dist + cell * 0.8
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI
    return {
      mode: 'bar',
      cx: (p1.x + p2.x) / 2,
      cy: (p1.y + p2.y) / 2,
      thickness,
      length,
      angle,
    }
  }, [cellCenters, dragPath, gridMetrics])

  if (starting || !session) {
    return (
      <div className={styles.gameContainer}>
        <div className={styles.loadingState}>Loading game...</div>
      </div>
    )
  }

  return (
    <div className={styles.gameContainer}>
      {error ? <div className={styles.errorMessage}>{error}</div> : null}

      <div className={styles.gameHeader}>
        <div className={styles.timerDisplay}>
          <span className={styles.timerIcon}>⏱</span>
          <span className={styles.timerValue}>{timerText}</span>
        </div>
        <button
          className={styles.pauseBtn}
          onClick={() => {
            if (isPaused) {
              resumeGame()
            } else {
              pauseStartedRef.current = Date.now()
              setIsPaused(true)
            }
          }}
        >
          {isPaused ? '▶' : '⏸'}
        </button>
      </div>

      <div className={styles.gameStats}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Score:</span>
          <span className={styles.statValue}>{Math.round(score)}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Words:</span>
          <span className={styles.statValue}>
            {foundTargetCount}/{targetCount}
          </span>
        </div>
        <button className={styles.hintBtn} onClick={handleHint} disabled={hintDisabled}>
          <span></span>
          <span>Hint</span>
        </button>
      </div>

      {revealedHintWord ? (
        <div className={styles.hintRevealBox}>
          <div className={styles.hintRevealLabel}>Hint</div>
          <div className={styles.hintRevealWord}>{revealedHintWord}</div>
        </div>
      ) : null}

      <div className={styles.gridWrapper}>
        <div
          className={styles.gridBoard}
          ref={gridRef}
          onPointerMove={handleGridPointerMove}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className={styles.overlayLayer} aria-hidden>
            {foundOverlays.map((o) => (
              <div
                key={o.key}
                className={styles.wordOverlay}
                style={{
                  left: o.cx,
                  top: o.cy,
                  width: o.length,
                  height: o.thickness,
                  backgroundColor: o.color,
                  opacity: o.opacity,
                  borderRadius: o.thickness / 3,
                  transform: `translate(-50%, -50%) rotate(${o.angle}deg)`,
                }}
              />
            ))}
          </div>

          {selectionOverlay ? (
            <div className={styles.selectionLayer} aria-hidden>
              {selectionOverlay.mode === 'dot' ? (
                <div
                  className={`${styles.selectionOverlay} ${invalidPulse ? styles.selectionInvalid : ''}`}
                  style={{
                    left: selectionOverlay.cx,
                    top: selectionOverlay.cy,
                    width: selectionOverlay.thickness,
                    height: selectionOverlay.thickness,
                    backgroundColor: selectionColor,
                    opacity: 0.65,
                    borderRadius: selectionOverlay.thickness / 3,
                  }}
                />
              ) : (
                <div
                  className={`${styles.selectionOverlay} ${invalidPulse ? styles.selectionInvalid : ''}`}
                  style={{
                    left: selectionOverlay.cx,
                    top: selectionOverlay.cy,
                    width: selectionOverlay.length,
                    height: selectionOverlay.thickness,
                    backgroundColor: selectionColor,
                    opacity: 0.7,
                    borderRadius: selectionOverlay.thickness / 3,
                    transform: `translate(-50%, -50%) rotate(${selectionOverlay.angle}deg)`,
                  }}
                />
              )}
            </div>
          ) : null}

          {(session?.grid ?? []).map((row, i) => (
            <div key={i} className={styles.gridRow} data-row>
              {row.map((cell, j) => {
                const key = `${i},${j}`
                const isFound = foundCells.has(key)
                const isSelected = dragPath.some((p) => p.r === i && p.c === j)
                return (
                  <div
                    key={j}
                    data-cell
                    data-r={i}
                    data-c={j}
                    className={`${styles.gridCell} ${isFound ? styles.cellFound : ''} ${isSelected ? styles.cellSelected : ''}`}
                    onPointerDown={(e) => handleCellPointerDown(e, i, j)}
                  >
                    {cell}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {isPaused && (
        <div className={styles.pauseOverlay} onClick={resumeGame}>
          <div className={styles.pauseModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.pauseTitle}>Game Paused</div>
            <button className={styles.primaryBtn} onClick={resumeGame}>
              Resume
            </button>
            <button className={styles.secondaryBtn} onClick={() => window.location.reload()}>
              Restart
            </button>
            <button className={styles.secondaryBtn} onClick={onBack}>
              Back to Menu
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ScoreScreen({ session, onBackHome, onRetry }) {
  const [bestScores, setBestScores] = useState(null)

  useEffect(() => {
    const fetchBest = async () => {
      try {
        const payload = await getHome({ rider_id: RIDER_ID, which_app: WHICH_APP })
        const best = payload?.best_score?.best ?? null
        if (best) {
          setBestScores({
            best_score: Number(best.best_score || 0),
            level: Number(best.level || 0),
          })
        }
      } catch {
        // ignore
      }
    }
    fetchBest()
  }, [])

  const computedScore = useMemo(() => {
    const words = Array.isArray(session?.found_words) ? session.found_words : []
    return words.length
  }, [session?.found_words])

  const finalScore = (() => {
    const s = Number(session?.score ?? Number.NaN)
    if (!Number.isNaN(s)) return s
    return Number(computedScore || 0)
  })()

  const foundCount = session?.found_words?.length ?? 0
  const targetCount = session?.target_words?.length ?? 0
  const missedCount = Math.max(0, targetCount - foundCount)

  const timeTakenSeconds = useMemo(() => {
    if (!session?.started_at || !session?.finished_at) return 0
    const start = new Date(session.started_at).getTime()
    const end = new Date(session.finished_at).getTime()
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0
    return Math.floor((end - start) / 1000)
  }, [session?.started_at, session?.finished_at])

  const remainingTimeSeconds = useMemo(() => {
    const total = session?.timer_seconds ?? 0
    return Math.max(0, total - timeTakenSeconds)
  }, [session?.timer_seconds, timeTakenSeconds])

  const resultText = String(session?.result_text || '').trim()
  const correctedOutOf = String(session?.corrected_out_of || '').trim()
  const backendTimeUsed = Number(session?.time_used ?? Number.NaN)
  const hintsUsed = Number(session?.hints_used ?? 0)

  return (
    <div className={styles.scoreContainer}>
      <div className={styles.scoreHeader}>
        <div className={styles.checkIcon}></div>
        <div>
          <div className={styles.heading}>Well Done!</div>
          <div className={styles.subheading}>
            {resultText ? resultText : 'You completed the round successfully'}
          </div>
          {correctedOutOf ? <div className={styles.resultMeta}>{correctedOutOf}</div> : null}
        </div>
      </div>

      <div className={styles.scoreContent}>
        <div className={styles.scoreCard}>
          <div className={styles.scoreLabel}>Final Score</div>
          <div className={styles.scoreValue}>{Math.round(finalScore)}</div>
        </div>

        <div className={styles.metricsPanel}>
          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconBlue}`}></div>
              <div>
                <div className={styles.metricTitle}>Hints Used</div>
                <div className={styles.metricSub}>In this round</div>
              </div>
            </div>
            <div className={styles.metricValue}>{Number.isNaN(hintsUsed) ? 0 : hintsUsed}</div>
          </div>

          {!Number.isNaN(backendTimeUsed) ? (
            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <div className={`${styles.metricIcon} ${styles.iconBlue}`}></div>
                <div>
                  <div className={styles.metricTitle}>Time Used</div>
                  <div className={styles.metricSub}>Backend</div>
                </div>
              </div>
              <div className={styles.metricValue}>{formatTime(backendTimeUsed)}</div>
            </div>
          ) : null}

          {bestScores && (
            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <div className={`${styles.metricIcon} ${styles.iconBlue}`}></div>
                <div>
                  <div className={styles.metricTitle}>Best Score</div>
                  <div className={styles.metricSub}>Overall record</div>
                </div>
              </div>
              <div className={styles.metricValue}>{Math.round(bestScores.best_score)}</div>
            </div>
          )}

          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconBlue}`}></div>
              <div>
                <div className={styles.metricTitle}>Time Saved</div>
                <div className={styles.metricSub}>Remaining</div>
              </div>
            </div>
            <div className={styles.metricValue}>{formatTime(remainingTimeSeconds)}</div>
          </div>

          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconGreen}`}></div>
              <div>
                <div className={styles.metricTitle}>Words Found</div>
                <div className={styles.metricSub}>Great job!</div>
              </div>
            </div>
            <div className={styles.metricValue}>{foundCount}</div>
          </div>

          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconOrange}`}></div>
              <div>
                <div className={styles.metricTitle}>Words Missed</div>
                <div className={styles.metricSub}>Next time!</div>
              </div>
            </div>
            <div className={styles.metricValue}>{missedCount}</div>
          </div>
        </div>
      </div>

      <div className={styles.scoreActions}>
        <button className={styles.nextBtn} onClick={onRetry}>
          <span>Next Round</span> <span></span>
        </button>
        <button className={styles.actionBtn} onClick={onRetry}>
          <span></span> <span>Retry</span>
        </button>
        <button className={styles.actionBtn} onClick={onBackHome}>
          <span></span> <span>Home</span>
        </button>
      </div>
    </div>
  )
}

function AdminPanel({ onBack }) {
  const [anchorWords, setAnchorWords] = useState(() => [])
  const [grid, setGrid] = useState(() => createEmptyGrid())
  const [placements, setPlacements] = useState([])
  const [pathText, setPathText] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [level, setLevel] = useState('1')
  const [round, setRound] = useState('1')
  const [setNumber, setSetNumber] = useState('1')
  const [hintLimit, setHintLimit] = useState('0')
  const [existingGrids, setExistingGrids] = useState([])

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        if (!API_BASE_URL) return
        const base = API_BASE_URL || ''
        const url = `${base.replace(/\/$/, '')}/api/wordgrid/admin/grids-meta/`
        const res = await fetch(url)
        if (!res.ok) return
        const data = await res.json().catch(() => null)
        if (data && Array.isArray(data.grids)) {
          setExistingGrids(data.grids)
        }
      } catch {}
    }
    fetchMeta()
  }, [])

  const usedCombos = useMemo(() => {
    const s = new Set()
    for (const g of existingGrids || []) {
      const lv = String(g.level ?? '')
      const rd = String(g.round ?? '')
      const st = String(g.set_number ?? '')
      if (!lv || !rd || !st) continue
      s.add(`${lv}-${rd}-${st}`)
    }
    return s
  }, [existingGrids])

  const allOptions = useMemo(() => Array.from({ length: 10 }, (_, i) => String(i + 1)), [])

  const setOptions = useMemo(() => {
    const filtered = allOptions.filter((opt) => !usedCombos.has(`${level}-${round}-${opt}`))
    return filtered.length ? filtered : allOptions
  }, [allOptions, level, round, usedCombos])

  useEffect(() => {
    if (!setOptions.includes(setNumber) && setOptions.length) {
      setSetNumber(setOptions[0])
    }
  }, [setNumber, setOptions])

  useEffect(() => {
    const fetchAnchorWords = async () => {
      try {
        if (!API_BASE_URL) return
        const base = API_BASE_URL || ''
        const urlBase = base.replace(/\/$/, '')
        const params = new URLSearchParams({ level, round, set: setNumber })
        const res = await fetch(`${urlBase}/api/wordgrid/admin/anchor-words/?${params.toString()}`)
        if (!res.ok) return
        const data = await res.json().catch(() => null)
        const words = Array.isArray(data?.anchor_words) ? data.anchor_words : []
        if (words.length) {
          setAnchorWords(words.slice(0, 10))
        }
      } catch {}
    }
    fetchAnchorWords()
  }, [level, round, setNumber])

  const handleSetGrid = () => {
    const directions = [
      { dr: 0, dc: 1 },
      { dr: 0, dc: -1 },
      { dr: 1, dc: 0 },
      { dr: -1, dc: 0 },
      { dr: 1, dc: 1 },
      { dr: 1, dc: -1 },
      { dr: -1, dc: 1 },
      { dr: -1, dc: -1 },
    ]

    const nextGrid = createEmptyGrid()
    const nextPlacements = []

    const wordsToPlace = [...anchorWords]
      .map((w) => String(w || '').toUpperCase())
      .filter((w) => w && w.length >= 3)
      .sort((a, b) => b.length - a.length)

    wordsToPlace.forEach((upper) => {
      for (let attempt = 0; attempt < 400; attempt += 1) {
        const dir = directions[Math.floor(Math.random() * directions.length)]
        const startRow = Math.floor(Math.random() * GRID_SIZE)
        const startCol = Math.floor(Math.random() * GRID_SIZE)

        const endRow = startRow + dir.dr * (upper.length - 1)
        const endCol = startCol + dir.dc * (upper.length - 1)
        if (endRow < 0 || endRow >= GRID_SIZE || endCol < 0 || endCol >= GRID_SIZE) continue

        const coords = []
        let canPlace = true
        for (let i = 0; i < upper.length; i += 1) {
          const r = startRow + dir.dr * i
          const c = startCol + dir.dc * i
          const existing = nextGrid[r][c]
          if (existing && existing !== upper[i]) {
            canPlace = false
            break
          }
          coords.push({ r, c })
        }

        if (!canPlace) continue

        coords.forEach((coord, idx) => {
          nextGrid[coord.r][coord.c] = upper[idx]
        })
        nextPlacements.push(coords)
        break
      }
    })

    setGrid(nextGrid)
    setPlacements(nextPlacements)
    setPathText(JSON.stringify(nextPlacements))
    setVerificationMessage('')
  }

  const handleFillLetters = () => {
    setGrid((prev) => {
      const next = prev.map((row) => row.slice())
      for (let r = 0; r < GRID_SIZE; r += 1) {
        for (let c = 0; c < GRID_SIZE; c += 1) {
          if (!next[r][c]) {
            const idx = Math.floor(Math.random() * LETTERS.length)
            next[r][c] = LETTERS[idx]
          }
        }
      }
      return next
    })
  }

  const handleVerifyPath = () => {
    if (!pathText.trim()) {
      setVerificationMessage('Please enter a path before verifying.')
      return
    }
    try {
      const parsed = JSON.parse(pathText)
      if (!Array.isArray(parsed)) {
        setVerificationMessage('Path must be an array of coordinate arrays.')
        return
      }
      setVerificationMessage('Path JSON looks valid.')
    } catch {
      setVerificationMessage('Invalid JSON in path.')
    }
  }

  const handleSubmit = async () => {
    const payload = {
      anchor_words: anchorWords,
      grid,
      path: pathText.trim() ? JSON.parse(pathText) : [],
      level,
      round,
      set: setNumber,
      hint_limit: Number.isFinite(Number(hintLimit)) ? Number(hintLimit) : 0,
    }

    try {
      if (!API_BASE_URL) {
        setVerificationMessage('Word Grid API base URL is not configured.')
        return
      }
      const base = API_BASE_URL || ''
      const url = `${base.replace(/\/$/, '')}/api/wordgrid/admin-add/grid/`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const text = await res.text()
        setVerificationMessage(text || 'Failed to save grid to backend.')
        return
      }
      const data = await res.json().catch(() => null)
      setVerificationMessage(data?.grid_id ? `Grid saved with id ${data.grid_id}.` : 'Grid saved to backend.')
    } catch {
      setVerificationMessage('Failed to save grid to backend.')
    }
  }

  const highlightMap = useMemo(() => buildHighlightMap(placements), [placements])

  return (
    <div className={styles.adminContainer}>
      <h2 className={styles.adminTitle}>Word Grid Admin</h2>

      <div className={styles.adminSelectors}>
        <div className={styles.selectGroup}>
          <label>Level</label>
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.selectGroup}>
          <label>Round</label>
          <select value={round} onChange={(e) => setRound(e.target.value)}>
            {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.selectGroup}>
          <label>Set</label>
          <select value={setNumber} onChange={(e) => setSetNumber(e.target.value)}>
            {setOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.selectGroup}>
          <label>Hint Limit</label>
          <input type="number" min="0" value={hintLimit} onChange={(e) => setHintLimit(e.target.value)} />
        </div>
      </div>

      <div className={styles.adminMainLayout}>
        <div className={styles.wordsColumn}>
          <div className={styles.anchorWordsBox}>
            <div className={styles.anchorHeader}>
              <span>Anchor Words</span>
              <span>{anchorWords.length}/10</span>
            </div>
            <div className={styles.anchorWordsList}>
              {anchorWords.map((w) => (
                <div key={w} className={styles.anchorWord}>
                  {w}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.controlsColumn}>
          <button className={styles.primaryBtn} onClick={handleSetGrid}>
            Set Grid
          </button>
          <button className={styles.secondaryBtn} onClick={handleSetGrid}>
            Shuffle
          </button>
          <button className={styles.secondaryBtn} onClick={handleFillLetters}>
            Fill Letters
          </button>
          <button className={styles.verifyBtn} onClick={handleVerifyPath}>
            Verify Path
          </button>
          {verificationMessage && <div className={styles.verifyMessage}>{verificationMessage}</div>}
        </div>

        <div className={styles.gridColumn}>
          <div className={styles.adminGridSection}>
            <div className={styles.gridTitle}>Grid Preview</div>
            <div className={styles.adminGrid}>
              {grid.map((row, rIdx) => (
                <div key={rIdx} className={styles.adminGridRow}>
                  {row.map((cell, cIdx) => {
                    const key = `${rIdx},${cIdx}`
                    const wordIndex = highlightMap[key]
                    const highlighted = wordIndex !== undefined
                    return (
                      <div
                        key={key}
                        className={`${styles.adminGridCell} ${highlighted ? styles.adminGridCellHighlighted : ''}`}
                        style={highlighted ? { backgroundColor: palette[wordIndex % palette.length] } : {}}
                      >
                        {cell}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.pathSection}>
            <label>Path (JSON coordinates)</label>
            <textarea
              value={pathText}
              onChange={(e) => setPathText(e.target.value)}
              placeholder='[[{"c":0,"r":0},{"c":1,"r":0}], [{"c":0,"r":1}, ...]]'
              rows={3}
            />
          </div>

          <div className={styles.adminActions}>
            <button className={styles.secondaryBtn} onClick={() => setShowPreview(true)}>
              Preview
            </button>
            <button className={styles.submitBtn} onClick={handleSubmit}>
              Submit
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <div className={styles.modalOverlay} onClick={() => setShowPreview(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalTitle}>User View Preview</div>
            <div className={styles.adminGrid}>
              {grid.map((row, rIdx) => (
                <div key={rIdx} className={styles.adminGridRow}>
                  {row.map((cell, cIdx) => (
                    <div key={`${rIdx},${cIdx}`} className={styles.adminGridCell}>
                      {cell}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <button className={styles.secondaryBtn} onClick={() => setShowPreview(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ComingSoon({ title, onBack }) {
  return (
    <div className={styles.comingSoon}>
      <h3>{title}</h3>
      <p>Coming soon.</p>
      <button className={styles.backBtn} onClick={onBack}>
        Back
      </button>
    </div>
  )
}

export default function WordGridPlay({ bannerImg, themeColor, activeView: externalView, onBack, onFinish: externalOnFinish }) {
  const [activeView, setActiveView] = useState(externalView || 'menu')
  const [sessionData, setSessionData] = useState(null)
  const lastExternalViewRef = useRef(externalView)

  useEffect(() => {
    try {
      if (!sessionData) {
        const raw = sessionStorage.getItem('wordgrid_last_result')
        if (raw) {
          const parsed = JSON.parse(raw)
          if (parsed && typeof parsed === 'object') setSessionData(parsed)
        }
      }
    } catch {}
  }, [sessionData])

  useEffect(() => {
    if (!externalView) return
    if (lastExternalViewRef.current !== externalView) {
      lastExternalViewRef.current = externalView
      setActiveView(externalView)
    }
  }, [externalView])

  const handleStartGame = () => {
    setActiveView('play')
  }

  const handleFinishGame = (finalSession) => {
    setSessionData(finalSession)
    setActiveView('score')
    try {
      sessionStorage.setItem('wordgrid_last_result', JSON.stringify(finalSession))
    } catch {}
    externalOnFinish?.(finalSession)
  }

  const handleRetry = () => {
    setSessionData(null)
    try {
      sessionStorage.removeItem('wordgrid_last_result')
    } catch {}
    setActiveView('play')
  }

  const handleBackHome = () => {
    setSessionData(null)
    try {
      sessionStorage.removeItem('wordgrid_last_result')
    } catch {}
    setActiveView('menu')
    onBack?.()
  }

  const renderContent = () => {
    switch (activeView) {
      case 'play':
        return <GamePlay onBack={handleBackHome} onFinish={handleFinishGame} />
      case 'score':
        return <ScoreScreen session={sessionData} onBackHome={handleBackHome} onRetry={handleRetry} />
      case 'leaderboards':
        return <ComingSoon title="Leaderboards" onBack={handleBackHome} />
      case 'invite':
        return <ComingSoon title="Invite" onBack={handleBackHome} />
      case 'follow':
        return <ComingSoon title="Follow Buddies" onBack={handleBackHome} />
      case 'help':
        return <ComingSoon title="Quick Help" onBack={handleBackHome} />
      case 'social':
        return <ComingSoon title="Go Social" onBack={handleBackHome} />
      case 'admin':
        return <AdminPanel onBack={handleBackHome} />
      default:
        return (
          <div className={styles.menuContent}>
            <div className={styles.bannerWrapper}>
              <img src={bannerImg} alt="Word Grid" className={styles.gameBanner} />
            </div>
            <div className={styles.instructionsBox}>
              <h4>How to Play</h4>
              <ul>
                <li>Find words hidden in the grid by dragging across letters</li>
                <li>Words can be horizontal, vertical, or diagonal</li>
                <li>Find all target words before time runs out</li>
              </ul>
              <button className={styles.playBtn} onClick={handleStartGame}>
                Let's Play
              </button>
            </div>
          </div>
        )
    }
  }

  return (
    <div className={styles.wordGridGame} style={{ '--theme-color': themeColor }}>
      {renderContent()}
    </div>
  )
}
