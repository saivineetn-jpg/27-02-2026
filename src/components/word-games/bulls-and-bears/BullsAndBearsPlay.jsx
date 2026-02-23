import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { ChevronLeft, Clock, Delete, HelpCircle, Lightbulb } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

import BullsAndBearsResults from './BullsAndBearsResults'

import '../../../styles/word-games/bulls-and-bears/BullsAndBearsPlay.css'

/* ── Inline styles injected once ── */
const mascotStyles = `
  @keyframes bullPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.5), 0 0 30px rgba(34,197,94,0.2); }
    50%       { box-shadow: 0 0 0 14px rgba(34,197,94,0), 0 0 50px rgba(34,197,94,0.35); }
  }
  @keyframes bearPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.5), 0 0 30px rgba(239,68,68,0.2); }
    50%       { box-shadow: 0 0 0 14px rgba(239,68,68,0), 0 0 50px rgba(239,68,68,0.35); }
  }
  @keyframes floatUpDown {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-10px); }
  }
  @keyframes spinSlow {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
`

/* ── BULL side panel ── */
const BullMascot = ({ imageSrc, scale = 1, offsetX = 0 }) => (
  <div
    style={{
      position: 'absolute',
      left: offsetX,
      top: '50%',
      transform: `translateY(-50%) scale(${scale})`,
      width: '200px',
      zIndex: 1,
      pointerEvents: 'none',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '14px',
    }}
  >
    <div style={{ position: 'relative', width: '200px', height: '200px' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px dashed rgba(34,197,94,0.45)',
          animation: 'spinSlow 12s linear infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '10px',
          borderRadius: '50%',
          border: '2.5px solid rgba(34,197,94,0.25)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '18px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,197,94,0.28) 0%, transparent 70%)',
          animation: 'bullPulse 2.8s ease-in-out infinite',
        }}
      />
      {imageSrc ? (
        <img
          src={imageSrc}
          alt="Bull"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            animation: 'floatUpDown 3.5s ease-in-out infinite',
            filter: 'drop-shadow(0 8px 24px rgba(34,197,94,0.5))',
            userSelect: 'none',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '120px',
            lineHeight: 1,
            animation: 'floatUpDown 3.5s ease-in-out infinite',
            filter: 'drop-shadow(0 8px 24px rgba(34,197,94,0.5))',
            userSelect: 'none',
          }}
        >
          🐂
        </div>
      )}
    </div>

    <div
      style={{
        background: 'linear-gradient(135deg,#052e16,#15803d)',
        border: '2px solid #22c55e',
        borderRadius: '28px',
        padding: '7px 24px',
        color: '#bbf7d0',
        fontWeight: 900,
        fontSize: '16px',
        letterSpacing: '4px',
        fontFamily: 'Arial Black,sans-serif',
        boxShadow: '0 0 22px rgba(34,197,94,0.5)',
      }}
    >
      BULL
    </div>
  </div>
)

/* ── BEAR side panel ── */
const BearMascot = ({ imageSrc, scale = 1, offsetX = 0 }) => (
  <div
    style={{
      position: 'absolute',
      right: offsetX,
      top: '50%',
      transform: `translateY(-50%) scale(${scale})`,
      width: '200px',
      zIndex: 1,
      pointerEvents: 'none',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '14px',
    }}
  >
    <div style={{ position: 'relative', width: '200px', height: '200px' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px dashed rgba(239,68,68,0.45)',
          animation: 'spinSlow 10s linear infinite reverse',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '10px',
          borderRadius: '50%',
          border: '2.5px solid rgba(239,68,68,0.25)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '18px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(239,68,68,0.28) 0%, transparent 70%)',
          animation: 'bearPulse 2.4s ease-in-out infinite',
        }}
      />
      {imageSrc ? (
        <img
          src={imageSrc}
          alt="Bear"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            animation: 'floatUpDown 4s ease-in-out infinite 0.8s',
            filter: 'drop-shadow(0 8px 24px rgba(239,68,68,0.5))',
            userSelect: 'none',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '120px',
            lineHeight: 1,
            animation: 'floatUpDown 4s ease-in-out infinite 0.8s',
            filter: 'drop-shadow(0 8px 24px rgba(239,68,68,0.5))',
            userSelect: 'none',
          }}
        >
          🐻
        </div>
      )}
    </div>

    <div
      style={{
        background: 'linear-gradient(135deg,#450a0a,#b91c1c)',
        border: '2px solid #ef4444',
        borderRadius: '28px',
        padding: '7px 24px',
        color: '#fecaca',
        fontWeight: 900,
        fontSize: '16px',
        letterSpacing: '4px',
        fontFamily: 'Arial Black,sans-serif',
        boxShadow: '0 0 22px rgba(239,68,68,0.5)',
      }}
    >
      BEAR
    </div>
  </div>
)

function BullsAndBearsGame({ onBack, onFinish, embedded = false, bullImageSrc = '', bearImageSrc = '', themeColor }) {
  const [targetWord] = useState(() => {
    const words = [
      'APPLE',
      'BEACH',
      'CHAIR',
      'DANCE',
      'EAGLE',
      'FRUIT',
      'GRAPE',
      'HOUSE',
      'IMAGE',
      'JUICE',
      'KNIFE',
      'LEMON',
      'MUSIC',
      'NIGHT',
      'OCEAN',
      'PIANO',
      'QUEEN',
      'RIVER',
      'SMILE',
      'TABLE',
      'BRAIN',
      'CLOUD',
      'DREAM',
      'EARTH',
      'FLAME',
      'GHOST',
      'HEART',
      'LIGHT',
      'MAGIC',
      'POWER',
      'SPACE',
      'STORM',
      'TIGER',
      'WATER',
      'WORLD',
      'ZEBRA',
      'ALPHA',
      'BINGO',
      'CLOCK',
      'DELTA',
    ]
    return words[Math.floor(Math.random() * words.length)]
  })

  const [board, setBoard] = useState(Array(5).fill('').map(() => Array(5).fill('')))
  const [currentRow, setCurrentRow] = useState(0)
  const [currentCol, setCurrentCol] = useState(0)
  const [showHelp, setShowHelp] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [lastPressedKey, setLastPressedKey] = useState('')
  const [showMobileKeyboard, setShowMobileKeyboard] = useState(false)
  const hasFinished = useRef(false)

  const keyboardRows = useMemo(
    () => [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
    ],
    []
  )

  const getLetterStatus = (letter, rowIndex, colIndex) => {
    if (rowIndex >= currentRow || !letter) return ''
    if (targetWord[colIndex] === letter) return 'correct'
    if (targetWord.includes(letter)) return 'wrong-position'
    return 'not-in-word'
  }

  useEffect(() => {
    if (timeLeft <= 0) {
      if (!hasFinished.current) {
        hasFinished.current = true
        onFinish?.({
          status: 'lose',
          word: targetWord,
          attempts: currentRow,
          reason: 'time',
          score: 0,
          timeLeft: 0,
          hintsUsed,
        })
      }
      return
    }

    const timer = setInterval(() => setTimeLeft((p) => p - 1), 1000)
    return () => clearInterval(timer)
  }, [currentRow, hintsUsed, onFinish, targetWord, timeLeft])

  const handleKeyClick = useCallback(
    (key) => {
      if (key === 'Enter') {
        if (currentCol === 5) {
          const guess = board[currentRow].join('')
          if (guess === targetWord) {
            const score = Math.max(0, timeLeft * 10 + (5 - currentRow) * 100 - hintsUsed * 50)
            onFinish?.({
              status: 'win',
              word: targetWord,
              attempts: currentRow + 1,
              score,
              timeLeft,
              hintsUsed,
            })
          } else if (currentRow === 4) {
            onFinish?.({
              status: 'lose',
              word: targetWord,
              attempts: 5,
              score: 0,
              timeLeft,
              hintsUsed,
            })
          } else {
            setCurrentRow((prev) => prev + 1)
            setCurrentCol(0)
          }
        } else {
          alert('Word must be 5 letters long')
        }
        return
      }

      if (key === '⌫') {
        if (currentCol > 0) {
          const newBoard = board.map((r) => [...r])
          newBoard[currentRow][currentCol - 1] = ''
          setBoard(newBoard)
          setCurrentCol((prev) => prev - 1)
        }
        return
      }

      if (currentCol < 5) {
        const newBoard = board.map((r) => [...r])
        newBoard[currentRow][currentCol] = key
        setBoard(newBoard)
        setCurrentCol((prev) => prev + 1)
      }
    },
    [board, currentCol, currentRow, hintsUsed, onFinish, targetWord, timeLeft]
  )

  useEffect(() => {
    const handleKeyPress = (event) => {
      const key = event.key.toUpperCase()
      if (key.length === 1 && key >= 'A' && key <= 'Z') {
        setLastPressedKey(key)
        handleKeyClick(key)
        setTimeout(() => setLastPressedKey(''), 200)
        return
      }

      if (key === 'ENTER') {
        setLastPressedKey('Enter')
        handleKeyClick('Enter')
        setTimeout(() => setLastPressedKey(''), 200)
        return
      }

      if (key === 'BACKSPACE') {
        setLastPressedKey('⌫')
        handleKeyClick('⌫')
        setTimeout(() => setLastPressedKey(''), 200)
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyClick])

  const handleHint = () => {
    if (hintsUsed >= 3) {
      alert('No more hints available!')
      return
    }

    const newBoard = board.map((r) => [...r])
    let hintIndex = -1
    for (let i = 0; i < 5; i++) {
      if (newBoard[currentRow][i] !== targetWord[i]) {
        hintIndex = i
        break
      }
    }

    if (hintIndex !== -1) {
      newBoard[currentRow][hintIndex] = targetWord[hintIndex]
      setBoard(newBoard)
      setHintsUsed((prev) => prev + 1)
      if (hintIndex === currentCol) setCurrentCol((prev) => prev + 1)
    }
  }

  const letterBoxSize = embedded ? 48 : 60
  const keyboardPadding = embedded ? '0.75rem' : '1.25rem'
  const headerPadding = embedded ? '0.5rem 0.75rem' : '0.85rem 1rem'
  const headerMarginBottom = embedded ? '0.5rem' : '0.75rem'

  const mascotScale = embedded ? 0.6 : 0.9
  const mascotOffsetX = embedded ? -30 : -10

  const rootStyle = {
    '--primary': themeColor || '#00B84C',
    '--primary-light': 'rgba(0, 184, 76, 0.14)',
  }

  return (
    <div
      className="bab-container bab-fade-up"
      style={{
        ...rootStyle,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        padding: embedded ? '0.25rem' : '1rem',
        position: 'relative',
        minHeight: 0,
      }}
    >
      <style>{mascotStyles}</style>

      <BullMascot imageSrc={bullImageSrc} scale={mascotScale} offsetX={mascotOffsetX} />
      <BearMascot imageSrc={bearImageSrc} scale={mascotScale} offsetX={mascotOffsetX} />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: headerMarginBottom,
          padding: headerPadding,
          borderRadius: '1rem',
          width: '100%',
          maxWidth: embedded ? '100%' : 920,
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        <motion.button
          className="bab-btn-back"
          onClick={onBack}
          style={{
            margin: 0,
            background: 'var(--primary)',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.25rem',
            borderRadius: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.2s ease',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronLeft size={20} /> Back
        </motion.button>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <motion.button
            onClick={handleHint}
            disabled={hintsUsed >= 3 || timeLeft <= 0}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: hintsUsed >= 3 ? '#e2e8f0' : 'var(--primary)',
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              color: hintsUsed >= 3 ? '#94a3b8' : 'white',
              fontWeight: 600,
              border: 'none',
              cursor: hintsUsed >= 3 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: hintsUsed >= 3 ? 'none' : '0 4px 15px rgba(0, 184, 76, 0.3)',
            }}
            whileHover={hintsUsed < 3 && timeLeft > 0 ? { scale: 1.05 } : {}}
            whileTap={hintsUsed < 3 && timeLeft > 0 ? { scale: 0.95 } : {}}
          >
            <Lightbulb size={18} fill={hintsUsed < 3 ? 'white' : 'none'} />
            Hint ({3 - hintsUsed})
          </motion.button>

          <motion.div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: timeLeft < 10 ? '#fee2e2' : 'var(--primary)',
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              color: timeLeft < 10 ? '#ef4444' : 'white',
              fontWeight: 600,
              transition: 'all 0.3s ease',
              boxShadow:
                timeLeft < 10
                  ? '0 4px 15px rgba(239, 68, 68, 0.3)'
                  : '0 4px 15px rgba(0, 184, 76, 0.3)',
            }}
          >
            <Clock size={18} className={timeLeft < 10 ? 'bab-pulse' : ''} />
            {String(Math.floor(timeLeft / 60))}:{String(timeLeft % 60).padStart(2, '0')}
          </motion.div>

          <motion.button
            className="bab-btn-back"
            onClick={() => setShowHelp(!showHelp)}
            style={{
              margin: 0,
              background: 'white',
              color: 'var(--primary)',
              border: '2px solid var(--primary)',
              padding: '0.75rem',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            whileHover={{ scale: 1.05, background: 'var(--primary-light)' }}
            whileTap={{ scale: 0.95 }}
          >
            <HelpCircle size={18} />
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showHelp ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', marginBottom: '1rem' }}
          >
            <div
              style={{
                background: 'white',
                padding: '1rem',
                borderRadius: '0.75rem',
                fontSize: '0.9rem',
                color: '#374151',
                border: '2px solid var(--primary)',
                boxShadow: '0 4px 15px rgba(0, 184, 76, 0.1)',
              }}
            >
              💡 <strong>How to play:</strong> Guess the 5-letter word. Green = correct position, Red =
              wrong position, Gray = not in word.
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: embedded ? '0.5rem' : '1rem',
          minHeight: 0,
          width: '100%',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: embedded ? '100%' : 920,
            marginLeft: 'auto',
            marginRight: 'auto',
            padding: embedded ? '0.75rem' : '1.25rem',
            borderRadius: '1rem',
          }}
        >
          <div className="bab-word-grid" style={{ gap: '0.5rem' }}>
            {board.map((row, rowIndex) => (
              <div key={rowIndex} className="bab-word-row" style={{ gap: '0.5rem' }}>
                {row.map((letter, colIndex) => {
                  const status = getLetterStatus(letter, rowIndex, colIndex)
                  return (
                    <motion.div
                      key={colIndex}
                      className={`bab-letter-box ${status}`}
                      style={{
                        width: `${letterBoxSize}px`,
                        height: `${letterBoxSize}px`,
                        border:
                          currentRow === rowIndex && currentCol === colIndex
                            ? '3px solid var(--primary)'
                            : '2px solid #e5e7eb',
                        backgroundColor:
                          status === 'correct'
                            ? '#008a39'
                            : status === 'wrong-position'
                              ? '#ef4444'
                              : status === 'not-in-word'
                                ? '#6b7280'
                                : 'white',
                        color: status ? 'white' : '#374151',
                        fontWeight: status ? 'bold' : '600',
                        fontSize: embedded ? '1.15rem' : '1.5rem',
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: status
                          ? '0 4px 15px rgba(0, 0, 0, 0.2)'
                          : '0 2px 8px rgba(0, 0, 0, 0.1)',
                        transition: 'all 0.3s ease',
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowMobileKeyboard(true)}
                    >
                      {letter}
                    </motion.div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{
          width: '100%',
          maxWidth: embedded ? '100%' : 920,
          marginLeft: 'auto',
          marginRight: 'auto',
          padding: keyboardPadding,
          borderRadius: '1rem',
        }}
      >
        <div className="bab-keyboard" style={{ gap: '0.5rem' }}>
          {keyboardRows.map((row, rowIndex) => (
            <div key={rowIndex} className="bab-kb-row" style={{ gap: '0.5rem', justifyContent: 'center' }}>
              {row.map((key, kIndex) => (
                <motion.button
                  key={kIndex}
                  className={`bab-kb-key ${key === 'Enter' || key === '⌫' ? 'bab-wide' : ''}`}
                  onClick={() => handleKeyClick(key)}
                  style={{
                    background: lastPressedKey === key ? '#fbbf24' : 'var(--primary)',
                    color: lastPressedKey === key ? '#000' : 'white',
                    border: lastPressedKey === key ? '3px solid #f59e0b' : 'none',
                    padding:
                      key === 'Enter' || key === '⌫'
                        ? embedded
                          ? '0.5rem 0.8rem'
                          : '0.75rem 1.25rem'
                        : embedded
                          ? '0.5rem'
                          : '0.75rem',
                    borderRadius: '0.5rem',
                    fontSize: embedded ? '0.9rem' : '1rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow:
                      lastPressedKey === key
                        ? '0 6px 25px rgba(251, 191, 36, 0.4)'
                        : '0 4px 15px rgba(0, 184, 76, 0.2)',
                    transition: 'all 0.2s ease',
                    minWidth:
                      key === 'Enter' || key === '⌫'
                        ? embedded
                          ? '64px'
                          : '80px'
                        : embedded
                          ? '38px'
                          : '45px',
                    transform: lastPressedKey === key ? 'scale(1.1)' : 'scale(1)',
                  }}
                  whileHover={{ scale: 1.05, boxShadow: '0 6px 20px rgba(0, 184, 76, 0.3)' }}
                  whileTap={{ scale: 0.95 }}
                >
                  {key === '⌫' ? <Delete size={18} /> : key}
                </motion.button>
              ))}
            </div>
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {showMobileKeyboard ? (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              background: 'white',
              borderTop: '2px solid var(--primary)',
              boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
              zIndex: 1000,
              padding: '1rem',
              paddingBottom: '2rem',
            }}
          >
            <div style={{ textAlign: 'right', marginBottom: '0.5rem' }}>
              <button
                onClick={() => setShowMobileKeyboard(false)}
                style={{
                  background: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                ✕ Close
              </button>
            </div>
            <div style={{ maxWidth: '600px', margin: '0 auto' }}>
              {keyboardRows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  {row.map((key, kIndex) => (
                    <button
                      key={kIndex}
                      onClick={() => {
                        handleKeyClick(key)
                        if (navigator.vibrate) navigator.vibrate(50)
                      }}
                      style={{
                        background: lastPressedKey === key ? '#fbbf24' : 'var(--primary)',
                        color: lastPressedKey === key ? '#000' : 'white',
                        border: lastPressedKey === key ? '3px solid #f59e0b' : 'none',
                        padding: key === 'Enter' || key === '⌫' ? '1rem 1.5rem' : '1rem',
                        borderRadius: '0.5rem',
                        fontSize: '1.1rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow:
                          lastPressedKey === key
                            ? '0 6px 25px rgba(251,191,36,0.4)'
                            : '0 4px 15px rgba(0,184,76,0.2)',
                        transition: 'all 0.2s ease',
                        minWidth: key === 'Enter' || key === '⌫' ? '100px' : '60px',
                        height: '60px',
                        transform: lastPressedKey === key ? 'scale(1.1)' : 'scale(1)',
                      }}
                    >
                      {key === '⌫' ? '⌫' : key}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default function BullsAndBearsPlay({ onBack, themeColor, embedded = false }) {
  const [activeView, setActiveView] = useState('play')
  const [lastResult, setLastResult] = useState(null)

  const handleFinish = (result) => {
    setLastResult(result)
    setActiveView('result')
  }

  if (activeView === 'result') {
    return (
      <BullsAndBearsResults
        result={lastResult}
        embedded={embedded}
        onRestart={() => {
          setLastResult(null)
          setActiveView('play')
        }}
        onHome={() => {
          setLastResult(null)
          setActiveView('play')
          onBack?.()
        }}
      />
    )
  }

  return (
    <BullsAndBearsGame
      embedded={embedded}
      themeColor={themeColor}
      onBack={() => {
        setLastResult(null)
        setActiveView('play')
        onBack?.()
      }}
      onFinish={handleFinish}
    />
  )
}
