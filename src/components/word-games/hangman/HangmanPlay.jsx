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

// ─── Hangman Image Component ───────────────────────────────────────────────────
function HangmanSVG({ mistakes }) {
    const clampedMistakes = Math.min(Math.max(mistakes, 0), 6)
    const src = HANGMAN_IMAGES[clampedMistakes]
    return (
        <div className="hangman-img-wrapper">
            <img
                key={clampedMistakes}
                src={src}
                alt={`Hangman state – ${clampedMistakes} mistake${clampedMistakes !== 1 ? 's' : ''}`}
                className={`hangman-state-img ${clampedMistakes > 0 ? 'hm-img-in' : ''} ${clampedMistakes === 6 ? 'hangman-state-img--gameover' : ''}`}
            />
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


// ─── On-Screen Keyboard ───────────────────────────────────────────────────────
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function OnScreenKeyboard({ guessed, word, onGuess, disabled }) {
    return (
        <div className="hm-keyboard">
            {ALPHABET.map((letter) => {
                const isGuessed = guessed.has(letter)
                const isCorrect = isGuessed && word.includes(letter)
                const isWrong = isGuessed && !word.includes(letter)
                return (
                    <button
                        key={letter}
                        className={`hm-key ${isCorrect ? 'hm-key--correct' : ''} ${isWrong ? 'hm-key--wrong' : ''}`}
                        onClick={() => onGuess(letter)}
                        disabled={isGuessed || disabled}
                        aria-label={`Guess letter ${letter}`}
                    >
                        {letter}
                    </button>
                )
            })}
        </div>
    )
}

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

    const sounds = useSoundEngine()

    const startNewRound = useCallback(() => {
        const picked = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]
        setEntry(picked)
        setGuessed(new Set())
        setLives(MAX_LIVES)
        setGameStatus('playing')
        setShowConfetti(false)
    }, [])

    useEffect(() => {
        startNewRound()
    }, [startNewRound])

    const handleGuess = useCallback(
        (letter) => {
            if (gameStatus !== 'playing' || guessed.has(letter)) return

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
                    const bonus = lives * 10
                    setScore((s) => s + 100 + bonus)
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
                if (newLives <= 0) {
                    setGameStatus('lost')
                    sounds.playLose()
                }
            }
        },
        [gameStatus, guessed, entry, lives, sounds]
    )

    const handleNextRound = () => {
        sounds.playClick()
        setRound((r) => r + 1)
        startNewRound()
    }

    const handleRestart = () => {
        sounds.playClick()
        setScore(0)
        setRound(1)
        startNewRound()
    }

    const handleBack = () => {
        sounds.playClick()
        if (onBack) onBack()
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

                    {/* ── Game result visual ── */}
                    {isLost ? (
                        /* Lost: show the final hanged state image — dramatic! */
                        <div className="hm-result-img-wrap hm-result-img-wrap--lost">
                            <img
                                src={HANGMAN_IMAGES[6]}
                                alt="Game Over — Character Hanged"
                                className="hm-result-img"
                            />
                        </div>
                    ) : (
                        /* Won: animated green checkmark circle */
                        <div className="hm-result-icon hm-result-icon--won">
                            <svg viewBox="0 0 80 80" className="hm-result-svg">
                                <polyline points="16,42 32,58 64,24" strokeLinecap="round" strokeLinejoin="round" className="hm-check-line" />
                            </svg>
                        </div>
                    )}

                    {/* Title */}
                    <h2 className="hm-result-title">
                        {isWon ? '🎉 Brilliant!' : 'Game Over!'}
                    </h2>

                    {/* Subtitle */}
                    <p className="hm-result-sub">
                        {isWon
                            ? `You guessed it — Round ${round} complete!`
                            : 'The word was:'}
                    </p>

                    {/* Word reveal */}
                    <div className="hm-result-word">
                        {entry.word.split('').map((l, i) => (
                            <span key={i} className={`hm-result-letter ${isWon ? 'hm-result-letter--won' : 'hm-result-letter--lost'}`}>
                                {l}
                            </span>
                        ))}
                    </div>

                    {/* Score badge */}
                    <div className="hm-result-score">
                        Score &nbsp;<strong>{score}</strong>
                    </div>

                    {/* Action buttons */}
                    <div className="hm-result-actions">
                        <button className="hm-result-btn hm-result-btn--primary" onClick={handleNextRound}>
                            {isWon ? '🎲 Next Word' : '🔄 Try Again'}
                        </button>
                        <button className="hm-result-btn hm-result-btn--secondary" onClick={handleRestart}>
                            🏠 Restart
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
                <button className="hm-btn-back" onClick={handleBack} aria-label="Back to menu">
                    ← Back
                </button>
                <div className="hm-stats">
                    <span className="hm-stat">Round <strong>{round}</strong></span>
                    <span className="hm-stat hm-score">Score <strong>{score}</strong></span>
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
                {/* ── TOP: Hangman image ── */}
                <div className={`hm-image-stage ${shake ? 'hm-shake' : ''}`}>
                    <HangmanSVG mistakes={mistakes} />
                </div>

                <LivesDisplay lives={lives} />

                {/* ── BELOW: word boxes ── */}
                <div className="hm-word-section">
                    <p className="hm-word-length">Word Length: {entry.word.length}</p>
                    <div className="hm-word-wrap">
                        <WordDisplay word={entry.word} guessed={guessed} gameStatus={gameStatus} />
                    </div>

                    {/* Word hint */}
                    <div className="hm-hint-card">
                        <span className="hm-hint-icon">💡</span>
                        <span className="hm-hint-text">Hint: {entry.hint}</span>
                    </div>
                </div>

                {/* ── On screen keyboard ── */}
                <OnScreenKeyboard
                    guessed={guessed}
                    word={entry.word}
                    onGuess={handleGuess}
                    disabled={gameStatus !== 'playing'}
                />
            </div>
        </div>
    )
}

