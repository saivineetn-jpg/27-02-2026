import { useState, useEffect, useRef } from 'react'
 
import '../../../styles/word-games/yell-and-spell/YellAndSpellPlay.css'
 
import YellAndSpellResults from './YellAndSpellResults'

const WORD = 'ABOLISH'
const TIME_LIMIT = 25

export default function YellAndSpellPlay({ onBack }) {
    const [darkMode, setDarkMode] = useState(false)
    const [timeLeft, setTimeLeft] = useState(TIME_LIMIT)
    const [spelling, setSpelling] = useState('')
    const [speaking, setSpeaking] = useState(false)
    const [points, setPoints] = useState(0)
    const [showResult, setShowResult] = useState(false)
    const [gameResult, setGameResult] = useState(null)

    const timerRef = useRef(null)
    const voicesRef = useRef([])

    /* ── Load TTS voices ── */
    useEffect(() => {
        const loadVoices = () => { voicesRef.current = window.speechSynthesis?.getVoices() ?? [] }
        loadVoices()
        if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = loadVoices
    }, [])

    /* ── Auto-speak on mount ── */
    useEffect(() => {
        const t = setTimeout(() => speakWord(), 700)
        return () => clearTimeout(t)
    }, [])

    /* ── Countdown timer ── */
    useEffect(() => {
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => clearInterval(timerRef.current)
    }, [])

    /* ── Scoring ── */
    const calculateResults = (isTimeOut, finalTimeLeft, isCorrect) => {
        const saved = finalTimeLeft
        const base = (isCorrect && !isTimeOut) ? 100 : 0
        const bonus = (isCorrect && !isTimeOut) ? saved * 10 : 0
        return {
            isCorrect: isCorrect && !isTimeOut,
            isTimeOut,
            isWrong: !isCorrect && !isTimeOut,
            basePoints: base,
            timeBonus: bonus,
            pointsEarned: base + bonus,
            timeTaken: TIME_LIMIT - saved,
            timeSaved: saved,
            word: WORD,
            attempt: spelling.trim(),
        }
    }

    /* ── Speech synthesis ── */
    const speakWord = () => {
        if (!window.speechSynthesis) return
        window.speechSynthesis.cancel()
        const utt = new SpeechSynthesisUtterance(WORD)
        const preferred = voicesRef.current.find(v => v.lang.startsWith('en-US'))
            || voicesRef.current.find(v => v.lang.startsWith('en'))
            || voicesRef.current[0]
        if (preferred) utt.voice = preferred
        utt.rate = 0.9; utt.pitch = 1
        setSpeaking(true)
        utt.onend = () => setSpeaking(false)
        window.speechSynthesis.speak(utt)
    }

    const handleSubmit = () => {
        const isCorrect = spelling.trim().toUpperCase() === WORD.toUpperCase()
        handleEnd(calculateResults(false, timeLeft, isCorrect))
    }

    const handleEnd = (result) => {
        clearInterval(timerRef.current)
        if (window.speechSynthesis) window.speechSynthesis.cancel()
        setPoints(result.pointsEarned)
        setGameResult(result)
        sessionStorage.setItem('gameResult', JSON.stringify(result))
        setShowResult(true)
    }

    const handlePlayAgain = () => {
        // Reset game state
        setTimeLeft(TIME_LIMIT)
        setSpelling('')
        setSpeaking(false)
        setPoints(0)
        setGameResult(null)
        setShowResult(false)
        // Auto-speak word again
        setTimeout(() => speakWord(), 700)
    }

    const handleHome = () => {
        clearInterval(timerRef.current)
        if (window.speechSynthesis) window.speechSynthesis.cancel()
        onBack?.()
    }

    const toggleDark = () => setDarkMode((v) => !v)

    const urgent = timeLeft <= 8

    if (showResult) {
        return (
            <YellAndSpellResults
                results={gameResult}
                onPlayAgain={handlePlayAgain}
                onHome={handleHome}
                darkMode={darkMode}
                toggleDark={toggleDark}
            />
        )
    }

    return (
        <div className={`page${darkMode ? ' dark' : ''}`}>

            {/* Theme Toggle */}
            <button className="themeToggle" onClick={toggleDark} title="Toggle dark mode">
                {darkMode ? '☀️' : '🌙'}
            </button>

            <div className="gameCard">

                {/* Header: Round + Points */}
                <div className="headerRow">
                    <span className="roundInfo">Round 1</span>
                    <span className="pointsInfo">
                        <span className="pointsValue">{points}</span>
                        <span className="pointsLabel">POINTS</span>
                    </span>
                </div>

                {/* Center: Instruction + Speaker + Word */}
                <div className="centerContent">
                    <div className="instruction">Listen and Spell</div>
                    <button
                        className={`speakerBtn${speaking ? ' speaking' : ''}`}
                        onClick={speakWord}
                        title="Listen to word"
                    >
                        🔊
                    </button>
                    <div className="targetWord">Spell: {WORD}</div>
                    <div className="modeInfo">🎮 Offline Mode – Word shown above</div>
                </div>

                <div className="wordCount">Word 1</div>

                {/* Timer */}
                <div className="timerSection">
                    <div className={`timerValue${urgent ? ' urgent' : ''}`}>
                        0:{String(timeLeft).padStart(2, '0')}
                    </div>
                    <div className="timerLabel">TIME LEFT</div>
                    <div className="timerBar">
                        <div
                            className={`timerProgress${urgent ? ' urgent' : ''}`}
                            style={{ width: `${(timeLeft / TIME_LIMIT) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Input */}
                <div className="inputSection">
                    <input
                        type="text"
                        className="spellingInput"
                        placeholder="Type the spelling here..."
                        value={spelling}
                        onChange={e => setSpelling(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                        maxLength={50}
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                        autoFocus
                    />
                </div>
                <div className="charCount">{spelling.length}/50</div>

                <button className="submitBtn" onClick={handleSubmit}>
                    Submit Spelling
                </button>
            </div>

            <button className="exitBtn" onClick={handleHome}>Exit Game</button>
        </div>
    )
}
