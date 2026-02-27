import { useState, useEffect, useCallback, useRef } from 'react'
import '../../../styles/word-games/hangman/HangmanPlay.css'
import { WORD_BANK } from './wordBank'

// ─── Hangman State Images (PNG) ──────────────────────────────────────────────
import state0 from '../../../assets/wordgames/hangman-0.png'
import state1 from '../../../assets/wordgames/hangman-1.png'
import state2 from '../../../assets/wordgames/hangman-2.png'
import state3 from '../../../assets/wordgames/hangman-3.png'
import state4 from '../../../assets/wordgames/hangman-4.png'
import state5 from '../../../assets/wordgames/hangman-5.png'
import state6 from '../../../assets/wordgames/hangman-6.png'

const HANGMAN_IMAGES = [state0, state1, state2, state3, state4, state5, state6]

const MAX_LIVES = 6

// ─── Web Audio Sound Engine ────────────────────────────────────────────────────
function useSoundEngine() {
    const ctxRef = useRef(null)

    const getCtx = useCallback(() => {
        if (!ctxRef.current) {
            ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
        }
        return ctxRef.current
    }, [])

    const playCorrect = useCallback(() => {
        try {
            const ctx = getCtx()
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.type = 'sine'
            osc.frequency.setValueAtTime(523, ctx.currentTime)      // C5
            osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1) // E5
            osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2) // G5
            gain.gain.setValueAtTime(0.4, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
            osc.start(ctx.currentTime)
            osc.stop(ctx.currentTime + 0.5)
        } catch (_) { }
    }, [getCtx])

    const playWrong = useCallback(() => {
        try {
            const ctx = getCtx()
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.type = 'sawtooth'
            osc.frequency.setValueAtTime(200, ctx.currentTime)
            osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.3)
            gain.gain.setValueAtTime(0.3, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
            osc.start(ctx.currentTime)
            osc.stop(ctx.currentTime + 0.35)
        } catch (_) { }
    }, [getCtx])

    const playClick = useCallback(() => {
        try {
            const ctx = getCtx()
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.type = 'sine'
            osc.frequency.setValueAtTime(880, ctx.currentTime)
            gain.gain.setValueAtTime(0.15, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
            osc.start(ctx.currentTime)
            osc.stop(ctx.currentTime + 0.08)
        } catch (_) { }
    }, [getCtx])

    const playWin = useCallback(() => {
        try {
            const ctx = getCtx()
            const notes = [523, 659, 784, 1047]
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator()
                const gain = ctx.createGain()
                osc.connect(gain)
                gain.connect(ctx.destination)
                osc.type = 'sine'
                const t = ctx.currentTime + i * 0.15
                osc.frequency.setValueAtTime(freq, t)
                gain.gain.setValueAtTime(0.35, t)
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
                osc.start(t)
                osc.stop(t + 0.4)
            })
        } catch (_) { }
    }, [getCtx])

    const playLose = useCallback(() => {
        try {
            const ctx = getCtx()
            const notes = [392, 349, 311, 261]
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator()
                const gain = ctx.createGain()
                osc.connect(gain)
                gain.connect(ctx.destination)
                osc.type = 'sawtooth'
                const t = ctx.currentTime + i * 0.2
                osc.frequency.setValueAtTime(freq, t)
                gain.gain.setValueAtTime(0.25, t)
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5)
                osc.start(t)
                osc.stop(t + 0.5)
            })
        } catch (_) { }
    }, [getCtx])

    return { playCorrect, playWrong, playClick, playWin, playLose }
}

// ─── Hangman Dynamic Visual System ──────────────────────────────────────────
function HangmanVisual({ mistakes, gameStatus, round }) {
    const isLost = gameStatus === 'lost'
    const isWon = gameStatus === 'won'
    const isUltimateWin = isWon && round === 6
    const src = HANGMAN_IMAGES[mistakes]

    return (
        <div className={`hm-visual-container ${isLost ? 'hm-state-lost' : ''} ${isUltimateWin ? 'hm-state-ultimate' : ''}`}>
            {/* The Gallows & Character */}
            <div className="hm-stage-main">
                <img
                    src={src}
                    alt={`Hangman State ${mistakes}`}
                    className="hm-hangman-img"
                    onError={(e) => {
                        // Fallback to a simple SVG if image fails to load
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxMDAiIGN5PSI0MCIgcj0iMjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzkyNTQ0NyIgc3Ryb2tlLXdpZHRoPSI0Ii8+PGxpbmUgeDE9IjEwMCIgeTE9IjYwIiB4Mj0iMTAwIiB5Mj0iMTIwIiBzdHJva2U9IiM5MjU0NDciIHN0cm9rZS13aWR0aD0iNCIvPjxsaW5lIHgxPSIxMDAiIHkxPSI4MCIgeDI9IjcwIiB5Mj0iMTAwIiBzdHJva2U9IiM5MjU0NDciIHN0cm9rZS13aWR0aD0iNCIvPjxsaW5lIHgxPSIxMDAiIHkxPSI4MCIgeDI9IjEzMCIgeTI9IjEwMCIgc3Ryb2tlPSIjOTI1NDQ3IiBzdHJva2Utd2lkdGg9IjQiLz48bGluZSB4MT0iMTAwIiB5MT0iMTIwIiB4Mj0iNzAiIHkyPSIxNTAiIHN0cm9rZT0iIzkyNTQ0NyIgc3Ryb2tlLXdpZHRoPSI0Ii8+PGxpbmUgeDE9IjEwMCIgeTE9IjEyMCIgeDI9IjEzMCIgeTI9IjE1MCIgc3Ryb2tlPSIjOTI1NDQ3IiBzdHJva2Utd2lkdGg9IjQiLz48L3N2Zz4='
                    }}
                />
            </div>

            {/* Dynamic Stool Logic (Shock Factor) */}
            <div className={`hm-stool ${isLost ? 'hm-stool--kicked' : ''} ${isUltimateWin ? 'hm-stool--removed' : ''}`}>
                <div className="hm-stool-seat" />
            </div>

            {/* Ultimate Rescue Effect */}
            {isUltimateWin && (
                <div className="hm-rescue-birds">
                    <span className="hm-bird">🕊️</span>
                    <span className="hm-bird">🕊️</span>
                </div>
            )}
        </div>
    )
}

// ─── Word Display ──────────────────────────────────────────────────────────────
function WordDisplay({ word, guessed, gameStatus }) {
    return (
        <div className="hm-word-row">
            {word.split('').map((letter, i) => {
                const isRevealed = guessed.has(letter) || gameStatus === 'lost'
                return (
                    <div key={i} className={`hm-letter-box ${isRevealed ? 'hm-letter-box--revealed' : ''} ${gameStatus === 'lost' && !guessed.has(letter) ? 'hm-letter-box--missed' : ''}`}>
                        <span className="hm-letter-char">{isRevealed ? letter : ''}</span>
                        <span className="hm-letter-line" />
                    </div>
                )
            })}
        </div>
    )
}


// ─── Simple CountUp Animation ────────────────────────────────────────────────
function CountUp({ value }) {
    const [displayValue, setDisplayValue] = useState(0)

    useEffect(() => {
        let start = 0
        const duration = 1500
        const increment = value / (duration / 16)

        const timer = setInterval(() => {
            start += increment
            if (start >= value) {
                setDisplayValue(value)
                clearInterval(timer)
            } else {
                setDisplayValue(Math.floor(start))
            }
        }, 16)

        return () => clearInterval(timer)
    }, [value])

    return <span>{displayValue}</span>
}

// On-Screen Keyboard removed as requested

function LivesDisplay({ lives }) {
    return (
        <div className="hm-lives-row">
            {Array.from({ length: MAX_LIVES }).map((_, i) => {
                const isLost = i >= lives
                return (
                    <span
                        key={i}
                        className={`hm-heart ${isLost ? 'hm-heart--lost' : 'hm-heart--alive'}`}
                    >
                        {isLost ? '🖤' : '❤️'}
                    </span>
                )
            })}
        </div>
    )
}


// ─── Main Game Component ───────────────────────────────────────────────────────
export default function HangmanPlay({ onBack }) {
    const [entry, setEntry] = useState(null) // { word, hint }
    const [guessed, setGuessed] = useState(new Set())
    const [lives, setLives] = useState(MAX_LIVES)
    const [gameStatus, setGameStatus] = useState('playing') // 'playing' | 'won' | 'lost'
    const [score, setScore] = useState(0)
    const [round, setRound] = useState(1)
    const [showConfetti, setShowConfetti] = useState(false)
    const [shake, setShake] = useState(false)
    const [lastKey, setLastKey] = useState(null) // New state for shocking feedback
    const [roundBreakdown, setRoundBreakdown] = useState({
        base: 0,
        bonus: 0,
        level: 1,
        levelName: '20% Complete - BEGINNER',
        total: 0
    }) // Advanced result breakdown

    const sounds = useSoundEngine()

    const getWordsForLevel = useCallback((lvl) => {
        // level 1: 3-4, 2: 5, 3: 6, 4: 7, 5: 8-9, 6: 10+
        return WORD_BANK.filter(item => {
            const len = item.word.length
            if (lvl === 1) return len <= 4
            if (lvl === 2) return len === 5
            if (lvl === 3) return len === 6
            if (lvl === 4) return len === 7
            if (lvl === 5) return len >= 8 && len <= 9
            return len >= 10
        })
    }, [])

    const startNewRound = useCallback(() => {
        const pool = getWordsForLevel(round)
        const picked = pool[Math.floor(Math.random() * pool.length)] || pool[0]
        setEntry(picked)
        setGuessed(new Set())
        setLives(MAX_LIVES)
        setGameStatus('playing')
        setShowConfetti(false)
        setLastKey(null)
    }, [round, getWordsForLevel])

    useEffect(() => {
        startNewRound()
    }, [startNewRound])

    const handleGuess = useCallback(
        (letter) => {
            if (gameStatus !== 'playing' || guessed.has(letter)) return

            setLastKey({ char: letter, isCorrect: entry.word.includes(letter) })
            setTimeout(() => setLastKey(null), 800) // Reset after animation

            const newGuessed = new Set(guessed)
            newGuessed.add(letter)
            setGuessed(newGuessed)

            const word = entry.word
            const isCorrect = word.includes(letter)

            if (isCorrect) {
                sounds.playCorrect()
                // Check win
                const allRevealed = word.split('').every((l) => newGuessed.has(l))
                if (allRevealed) {
                    const len = word.length
                    let levelName = '20% Complete'
                    let difficultyMult = 1

                    // Use percentage-based level progression
                    if (round >= 6) { levelName = '100% Complete - LEGEND!'; difficultyMult = 2.5 }
                    else if (round >= 5) { levelName = '80% Complete - MASTER'; difficultyMult = 1.8 }
                    else if (round >= 4) { levelName = '60% Complete - EXPERT'; difficultyMult = 1.4 }
                    else if (round >= 3) { levelName = '40% Complete - ADVANCED'; difficultyMult = 1.2 }
                    else if (round >= 2) { levelName = '30% Complete - INTERMEDIATE'; difficultyMult = 1.1 }
                    else if (round >= 1) { levelName = '20% Complete - BEGINNER'; difficultyMult = 1.0 }

                    const basePoints = Math.round(100 * round * difficultyMult)
                    const lifeBonus = lives * 50
                    const totalRound = basePoints + lifeBonus

                    setRoundBreakdown({
                        base: basePoints,
                        bonus: lifeBonus,
                        level: round,
                        levelName: levelName,
                        total: totalRound
                    })

                    setScore(prev => prev + totalRound)
                    setGameStatus('won')
                    setShowConfetti(true)
                    sounds.playWin()
                }
            } else {
                sounds.playWrong()
                const newLives = lives - 1
                setLives(newLives)
                setShake(true)
                setTimeout(() => setShake(false), 500)
                if (newLives === 0) {
                    setGameStatus('lost')
                    // Set breakdown for loss with proper percentage info
                    let levelName = '20% Complete'
                    if (round >= 6) { levelName = '100% Complete' }
                    else if (round >= 5) { levelName = '80% Complete' }
                    else if (round >= 4) { levelName = '60% Complete' }
                    else if (round >= 3) { levelName = '40% Complete' }
                    else if (round >= 2) { levelName = '30% Complete' }
                    
                    setRoundBreakdown({
                        base: 0,
                        bonus: 0,
                        level: round,
                        levelName: levelName,
                        total: 0
                    })
                    sounds.playLose()
                }
            }
        },
        [gameStatus, guessed, entry, lives, sounds, round]
    )

    const handleNextRound = () => {
        sounds.playClick()
        if (round < 6) {
            setRound(prev => prev + 1)
        } else {
            // If round 6 is won, stay at round 6 but reset score for a new "ultimate" game
            setRound(6)
            setScore(0)
        }
        startNewRound()
    }

    const handleRestart = () => {
        sounds.playClick()
        setRound(1)
        setScore(0)
        startNewRound()
    }

    // Loading state to prevent double clicks
    const [isNavigating, setIsNavigating] = useState(false)

    const handleBack = () => {
        if (isNavigating) return // Prevent double clicks
        
        setIsNavigating(true)
        sounds.playClick()
        
        // Simple direct back navigation
        if (onBack) {
            onBack()
        } else {
            // Fallback navigation
            window.history.back()
        }
        
        // Reset loading state after navigation
        setTimeout(() => setIsNavigating(false), 1000)
    }

    // ─── Physical keyboard listener ───────────────────────────────────
    useEffect(() => {
        const onKey = (e) => {
            const letter = e.key.toUpperCase()
            if (/^[A-Z]$/.test(letter)) {
                handleGuess(letter)
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [handleGuess])

    if (!entry) return null

    const mistakes = MAX_LIVES - lives
    const isWon = gameStatus === 'won'
    const isLost = gameStatus === 'lost'

    /* ── Full-screen result overlay ── */
    if (isWon || isLost) {
        return (
            <div className="hm-game-root">
                <div className={`hm-result-overlay ${isWon ? 'hm-result-overlay--won' : 'hm-result-overlay--lost'}`}>
                    {/* Confetti for win */}
                    {isWon && showConfetti && (
                        <div className="hm-confetti-wrapper" aria-hidden="true">
                            {Array.from({ length: 40 }).map((_, i) => (
                                <div key={i} className="hm-confetti-piece"
                                    style={{
                                        left: `${Math.random() * 100}%`,
                                        animationDelay: `${Math.random() * 0.8}s`,
                                        background: `hsl(${Math.random() * 360}, 80%, 60%)`,
                                    }} />
                            ))}
                        </div>
                    )}

                    {/* Title */}
                    <h2 className="hm-result-title keyword-title">
                        {gameStatus === 'won'
                            ? (round === 6 ? '✨ SUPREME MASTER! ✨' : '🎉 LEVEL CLEAR!')
                            : ''}
                    </h2>

                    {/* No subtitle as requested — removing 'The word was:' label */}

                    {/* ── Game result visual & Score Hero ── */}
                    <div className="hm-result-hero">
                        {isLost ? (
                            /* Lost: show the final hanged state image — dramatic! */
                            <div className="hm-result-img-wrap hm-result-img-wrap--lost">
                                <img
                                    src={HANGMAN_IMAGES[6]}
                                    alt="Game Over — Character Hanged"
                                    className="hm-result-img"
                                    onError={(e) => {
                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxMDAiIGN5PSI0MCIgcj0iMjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzkyNTQ0NyIgc3Ryb2tlLXdpZHRoPSI0Ii8+PGxpbmUgeDE9IjEwMCIgeTE9IjYwIiB4Mj0iMTAwIiB5Mj0iMTIwIiBzdHJva2U9IiM5MjU0NDciIHN0cm9rZS13aWR0aD0iNCIvPjxsaW5lIHgxPSIxMDAiIHkxPSI4MCIgeDI9IjcwIiB5Mj0iMTAwIiBzdHJva2U9IiM5MjU0NDciIHN0cm9rZS13aWR0aD0iNCIvPjxsaW5lIHgxPSIxMDAiIHkxPSI4MCIgeDI9IjEzMCIgeTI9IjEwMCIgc3Ryb2tlPSIjOTI1NDQ3IiBzdHJva2Utd2lkdGg9IjQiLz48bGluZSB4MT0iMTAwIiB5MT0iMTIwIiB4Mj0iNzAiIHkyPSIxNTAiIHN0cm9rZT0iIzkyNTQ0NyIgc3Ryb2tlLXdpZHRoPSI0Ii8+PGxpbmUgeDE9IjEwMCIgeTE9IjEyMCIgeDI9IjEzMCIgeTI9IjE1MCIgc3Ryb2tlPSIjOTI1NDQ3IiBzdHJva2Utd2lkdGg9IjQiLz48L3N2Zz4=';
                                    }}
                                />
                            </div>
                        ) : (
                            /* Won: animated green checkmark circle */
                            <div className="hm-result-checkmark">
                                <div className="hm-check-icon">✓</div>
                                {/* Animated stars */}
                                {[...Array(12)].map((_, i) => (
                                    <span
                                        key={i}
                                        className="hm-star"
                                        style={{
                                            position: 'absolute',
                                            fontSize: Math.random() * 10 + 8 + 'px',
                                            top: Math.random() * 100 + '%',
                                            left: Math.random() * 100 + '%',
                                            animationDelay: `${Math.random() * 0.5}s`,
                                            background: `hsl(${Math.random() * 360}, 80%, 60%)`,
                                        }} />
                                ))}
                            </div>
                        )}

                        {/* Score Breakdown on Left */}
                        <div className="hm-result-breakdown">
                            <div className="hm-breakdown-row">
                                <span>{isWon ? 'Word Level' : 'Game Status'}</span>
                                <span style={{ color: '#fff', textTransform: 'uppercase', fontStyle: 'italic' }}>
                                    {isWon ? roundBreakdown.levelName : 'Game Ended'}
                                </span>
                            </div>
                            <div className="hm-breakdown-row" style={{ marginTop: '4px', opacity: 0.9 }}>
                                <span>{isWon ? 'Base Reward' : 'Consolation'}</span>
                                <span>{isWon ? `+${roundBreakdown.base}` : '0'}</span>
                            </div>
                            <div className="hm-breakdown-row" style={{ opacity: 0.9 }}>
                                <span>{isWon ? 'Efficiency Bonus' : 'Effort Bonus'}</span>
                                <span>{isWon ? `+${roundBreakdown.bonus}` : `+${roundBreakdown.bonus}`}</span>
                            </div>
                            <div className="hm-breakdown-row hm-breakdown-row--total">
                                <span>Round Total</span>
                                <span>{`+${roundBreakdown.total}`}</span>
                            </div>
                        </div>

                        {/* SESSION SCORE on Right */}
                        <div className="hm-total-score-badge">
                            <span className="hm-total-score-label">SESSION SCORE</span>
                            <div className="hm-total-score-val">
                                <CountUp value={score} />
                            </div>
                        </div>
                    </div>

                    {/* Answer Display - Show when game is over */}
                    {isLost && (
                        <div className="hm-answer-display">
                            <p className="hm-answer-label">The word was:</p>
                            <div className="hm-answer-word">
                                {entry.word.split('').map((letter, i) => (
                                    <span key={i} className="hm-answer-letter">
                                        {letter}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Action buttons */}
                    <div className="hm-result-actions">
                        <button className="hm-result-btn hm-result-btn--primary" onClick={isWon ? handleNextRound : handleBack}>
                            {isWon ? '🎲 Next' : '🚪 Exit'}
                        </button>
                        <button className="hm-result-btn hm-result-btn--secondary" onClick={handleRestart}>
                            🔄 Restart
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="hm-game-root">
            {/* ── Top bar ── */}
            <div className="hm-topbar">
                <button 
                    className="hm-btn-back" 
                    onClick={handleBack} 
                    disabled={isNavigating}
                    aria-label="Back to menu"
                >
                    ← Back
                </button>
                <div className="hm-stats">
                    <span className="hm-stat">Round <strong key={round} className="hm-pop-anim">{round}</strong></span>
                    <span className="hm-stat hm-score">Score <strong><CountUp value={score} /></strong></span>
                </div>
            </div>

            {/* Confetti */}
            {showConfetti && (
                <div className="hm-confetti-wrapper" aria-hidden="true">
                    {Array.from({ length: 30 }).map((_, i) => (
                        <div key={i} className="hm-confetti-piece"
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 0.5}s`,
                                background: `hsl(${Math.random() * 360}, 80%, 60%)`,
                            }} />
                    ))}
                </div>
            )}

            <div className="hm-body">
                {/* ── TOP: Dynamic Visual Stage ── */}
                <div className={`hm-image-stage ${shake ? 'hm-shake' : ''}`}>
                    <HangmanVisual mistakes={6 - lives} gameStatus={gameStatus} round={round} />
                </div>

                {/* ── LIVES & HINT ── */}
                <div className="hm-info-row">
                    {/* Lives Display and Hint removed as requested */}
                </div>

                {/* ── WORD BOXES ── */}
                <div className="hm-word-section">
                    <div className="hm-word-wrap">
                        <WordDisplay word={entry.word} guessed={guessed} gameStatus={gameStatus} />
                    </div>
                </div>

                {/* ── KEYBOARD FEEDBACK OVERLAY (Shocking!) ── */}
                {lastKey && (
                    <div className={`hm-key-flash ${lastKey.isCorrect ? 'hm-key-flash--correct' : 'hm-key-flash--wrong'}`}>
                        {lastKey.char}
                    </div>
                )}

                {/* ── TRIED LETTERS HISTORY ── */}
                <div className="hm-tried-letters-container">
                    <p className="hm-tried-label">Detected Input:</p>
                    <div className="hm-tried-letters-row">
                        {Array.from(guessed).map((l, i) => (
                            <span key={i} className={`hm-tried-dot ${entry.word.includes(l) ? 'hm-tried-dot--correct' : 'hm-tried-dot--wrong'}`}>
                                {l}
                            </span>
                        ))}
                    </div>
                </div>

                {/* ── KEYBOARD (Removed as user will use physical keyboard) ── */}
            </div>
        </div>
    )
}
