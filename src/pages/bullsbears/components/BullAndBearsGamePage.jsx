import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, HelpCircle, Delete, Clock, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../bullsbears/assets/style/style.css';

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
  @keyframes flashArrow {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.6; transform: scale(1.15); }
  }
`;

/* ── BULL side panel ── */
const BullMascot = () => (
    <div style={{
        position: 'absolute', left: 0, top: '50%',
        transform: 'translateY(-50%)',
        width: '200px', zIndex: 1, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px',
    }}>
        {/* Spinning outer ring */}
        <div style={{ position: 'relative', width: '200px', height: '200px' }}>
            <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: '3px dashed rgba(34,197,94,0.45)',
                animation: 'spinSlow 12s linear infinite',
            }} />
            <div style={{
                position: 'absolute', inset: '10px', borderRadius: '50%',
                border: '2.5px solid rgba(34,197,94,0.25)',
            }} />
            {/* Glow circle behind emoji */}
            <div style={{
                position: 'absolute', inset: '18px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(34,197,94,0.28) 0%, transparent 70%)',
                animation: 'bullPulse 2.8s ease-in-out infinite',
            }} />
            {/* Emoji */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '120px', lineHeight: 1,
                animation: 'floatUpDown 3.5s ease-in-out infinite',
                filter: 'drop-shadow(0 8px 24px rgba(34,197,94,0.5))',
                userSelect: 'none',
            }}>🐂</div>
        </div>

        {/* BULL chip */}
        <div style={{
            background: 'linear-gradient(135deg,#052e16,#15803d)',
            border: '2px solid #22c55e',
            borderRadius: '28px', padding: '7px 24px',
            color: '#bbf7d0', fontWeight: 900, fontSize: '16px',
            letterSpacing: '4px', fontFamily: 'Arial Black,sans-serif',
            boxShadow: '0 0 22px rgba(34,197,94,0.5)',
        }}>BULL</div>


    </div>
);

/* ── BEAR side panel ── */
const BearMascot = () => (
    <div style={{
        position: 'absolute', right: 0, top: '50%',
        transform: 'translateY(-50%)',
        width: '200px', zIndex: 1, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px',
    }}>
        {/* Spinning outer ring */}
        <div style={{ position: 'relative', width: '200px', height: '200px' }}>
            <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: '3px dashed rgba(239,68,68,0.45)',
                animation: 'spinSlow 10s linear infinite reverse',
            }} />
            <div style={{
                position: 'absolute', inset: '10px', borderRadius: '50%',
                border: '2.5px solid rgba(239,68,68,0.25)',
            }} />
            {/* Glow circle */}
            <div style={{
                position: 'absolute', inset: '18px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(239,68,68,0.28) 0%, transparent 70%)',
                animation: 'bearPulse 2.4s ease-in-out infinite',
            }} />
            {/* Emoji */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '120px', lineHeight: 1,
                animation: 'floatUpDown 4s ease-in-out infinite 0.8s',
                filter: 'drop-shadow(0 8px 24px rgba(239,68,68,0.5))',
                userSelect: 'none',
            }}>🐻</div>
        </div>

        {/* BEAR chip */}
        <div style={{
            background: 'linear-gradient(135deg,#450a0a,#b91c1c)',
            border: '2px solid #ef4444',
            borderRadius: '28px', padding: '7px 24px',
            color: '#fecaca', fontWeight: 900, fontSize: '16px',
            letterSpacing: '4px', fontFamily: 'Arial Black,sans-serif',
            boxShadow: '0 0 22px rgba(239,68,68,0.5)',
        }}>BEAR</div>


    </div>
);

/* ════════════════════════════════════════════════
   MAIN GAME PAGE
════════════════════════════════════════════════ */
const BullAndBearsGamePage = ({ onBack, onFinish }) => {
    const [targetWord] = useState(() => {
        const words = [
            "APPLE", "BEACH", "CHAIR", "DANCE", "EAGLE", "FRUIT", "GRAPE", "HOUSE", "IMAGE", "JUICE",
            "KNIFE", "LEMON", "MUSIC", "NIGHT", "OCEAN", "PIANO", "QUEEN", "RIVER", "SMILE", "TABLE",
            "BRAIN", "CLOUD", "DREAM", "EARTH", "FLAME", "GHOST", "HEART", "LIGHT", "MAGIC", "POWER",
            "SPACE", "STORM", "TIGER", "WATER", "WORLD", "ZEBRA", "ALPHA", "BINGO", "CLOCK", "DELTA"
        ];
        return words[Math.floor(Math.random() * words.length)];
    });

    const [board, setBoard] = useState(Array(5).fill('').map(() => Array(5).fill('')));
    const [currentRow, setCurrentRow] = useState(0);
    const [currentCol, setCurrentCol] = useState(0);
    const [showHelp, setShowHelp] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [hintsUsed, setHintsUsed] = useState(0);
    const [lastPressedKey, setLastPressedKey] = useState('');
    const [showMobileKeyboard, setShowMobileKeyboard] = useState(false);
    const hasFinished = useRef(false);

    const keyboardRows = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    const getLetterStatus = (letter, rowIndex, colIndex) => {
        if (rowIndex >= currentRow || !letter) return '';
        if (targetWord[colIndex] === letter) return 'correct';
        if (targetWord.includes(letter)) return 'wrong-position';
        return 'not-in-word';
    };

    useEffect(() => {
        if (timeLeft <= 0) {
            if (!hasFinished.current) {
                hasFinished.current = true;
                onFinish({ status: 'lose', word: targetWord, attempts: currentRow, reason: 'time', score: 0 });
            }
            return;
        }
        const timer = setInterval(() => setTimeLeft(p => p - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, onFinish, currentRow, targetWord]);

    useEffect(() => {
        const handleKeyPress = (event) => {
            const key = event.key.toUpperCase();
            if (key.length === 1 && key >= 'A' && key <= 'Z') {
                setLastPressedKey(key); handleKeyClick(key);
                setTimeout(() => setLastPressedKey(''), 200);
            } else if (key === 'ENTER') {
                setLastPressedKey('Enter'); handleKeyClick('Enter');
                setTimeout(() => setLastPressedKey(''), 200);
            } else if (key === 'BACKSPACE') {
                setLastPressedKey('⌫'); handleKeyClick('⌫');
                setTimeout(() => setLastPressedKey(''), 200);
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [currentCol, currentRow, board, targetWord, hintsUsed, onFinish, lastPressedKey]);

    const handleHint = () => {
        if (hintsUsed >= 3) { alert("No more hints available!"); return; }
        const newBoard = board.map(r => [...r]);
        let hintIndex = -1;
        for (let i = 0; i < 5; i++) {
            if (newBoard[currentRow][i] !== targetWord[i]) { hintIndex = i; break; }
        }
        if (hintIndex !== -1) {
            newBoard[currentRow][hintIndex] = targetWord[hintIndex];
            setBoard(newBoard);
            setHintsUsed(prev => prev + 1);
            if (hintIndex === currentCol) setCurrentCol(prev => prev + 1);
        }
    };

    const handleKeyClick = (key) => {
        if (key === 'Enter') {
            if (currentCol === 5) {
                const guess = board[currentRow].join('');
                if (guess === targetWord) {
                    const score = Math.max(0, (timeLeft * 10) + ((5 - currentRow) * 100) - (hintsUsed * 50));
                    onFinish({ status: 'win', word: targetWord, attempts: currentRow + 1, score });
                } else if (currentRow === 4) {
                    onFinish({ status: 'lose', word: targetWord, attempts: 5, score: 0 });
                } else {
                    setCurrentRow(currentRow + 1);
                    setCurrentCol(0);
                }
            } else {
                alert('Word must be 5 letters long');
            }
        } else if (key === '⌫') {
            if (currentCol > 0) {
                const newBoard = board.map(r => [...r]);
                newBoard[currentRow][currentCol - 1] = '';
                setBoard(newBoard);
                setCurrentCol(currentCol - 1);
            }
        } else {
            if (currentCol < 5) {
                const newBoard = board.map(r => [...r]);
                newBoard[currentRow][currentCol] = key;
                setBoard(newBoard);
                setCurrentCol(currentCol + 1);
            }
        }
    };

    return (
        <div className="bab-container bab-fade-up" style={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            padding: '1rem',
            position: 'relative'
        }}>
            {/* Inject keyframe animations */}
            <style>{mascotStyles}</style>

            {/* ══ BULL – left ══ */}
            <BullMascot />

            {/* ══ BEAR – right ══ */}
            <BearMascot />

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                    padding: '1rem',
                    borderRadius: '1rem'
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
                        transition: 'all 0.2s ease'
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
                            boxShadow: hintsUsed >= 3 ? 'none' : '0 4px 15px rgba(0, 184, 76, 0.3)'
                        }}
                        whileHover={hintsUsed < 3 && timeLeft > 0 ? { scale: 1.05 } : {}}
                        whileTap={hintsUsed < 3 && timeLeft > 0 ? { scale: 0.95 } : {}}
                    >
                        <Lightbulb size={18} fill={hintsUsed < 3 ? "white" : "none"} />
                        Hint ({3 - hintsUsed})
                    </motion.button>

                    <motion.div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: timeLeft < 10 ? '#fee2e2' : 'var(--primary)',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.75rem',
                        color: timeLeft < 10 ? '#ef4444' : 'white',
                        fontWeight: 600,
                        transition: 'all 0.3s ease',
                        boxShadow: timeLeft < 10 ? '0 4px 15px rgba(239, 68, 68, 0.3)' : '0 4px 15px rgba(0, 184, 76, 0.3)'
                    }}>
                        <Clock size={18} className={timeLeft < 10 ? 'animate-pulse' : ''} />
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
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
                            transition: 'all 0.2s ease'
                        }}
                        whileHover={{ scale: 1.05, background: 'var(--primary-light)' }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <HelpCircle size={18} />
                    </motion.button>
                </div>
            </motion.div>

            {/* Help Section */}
            <AnimatePresence>
                {showHelp && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden', marginBottom: '1rem' }}
                    >
                        <div style={{
                            background: 'white',
                            padding: '1rem',
                            borderRadius: '0.75rem',
                            fontSize: '0.9rem',
                            color: '#374151',
                            border: '2px solid var(--primary)',
                            boxShadow: '0 4px 15px rgba(0, 184, 76, 0.1)'
                        }}>
                            💡 <strong>How to play:</strong> Guess the 5-letter word. Green = correct position, Red = wrong position, Gray = not in word.
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Game Board */}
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
                    marginBottom: '1rem'
                }}
            >
                <div style={{ padding: '1.5rem', borderRadius: '1rem' }}>
                    <div className="bab-word-grid" style={{ gap: '0.5rem' }}>
                        {board.map((row, rowIndex) => (
                            <div key={rowIndex} className="bab-word-row" style={{ gap: '0.5rem' }}>
                                {row.map((letter, colIndex) => {
                                    const status = getLetterStatus(letter, rowIndex, colIndex);
                                    return (
                                        <motion.div
                                            key={colIndex}
                                            className={`bab-letter-box ${status}`}
                                            style={{
                                                width: '60px',
                                                height: '60px',
                                                border: currentRow === rowIndex && currentCol === colIndex ? '3px solid var(--primary)' : '2px solid #e5e7eb',
                                                backgroundColor: status === 'correct' ? 'var(--primary)' :
                                                    status === 'wrong-position' ? '#ef4444' :
                                                        status === 'not-in-word' ? '#6b7280' : 'white',
                                                color: status ? 'white' : '#374151',
                                                fontWeight: status ? 'bold' : '600',
                                                fontSize: '1.5rem',
                                                borderRadius: '0.5rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                boxShadow: status ? '0 4px 15px rgba(0, 0, 0, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.1)',
                                                transition: 'all 0.3s ease'
                                            }}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setShowMobileKeyboard(true)}
                                        >
                                            {letter}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Keyboard */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                style={{ padding: '1.5rem', borderRadius: '1rem' }}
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
                                        padding: key === 'Enter' || key === '⌫' ? '0.75rem 1.25rem' : '0.75rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '1rem',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        boxShadow: lastPressedKey === key ? '0 6px 25px rgba(251, 191, 36, 0.4)' : '0 4px 15px rgba(0, 184, 76, 0.2)',
                                        transition: 'all 0.2s ease',
                                        minWidth: key === 'Enter' || key === '⌫' ? '80px' : '45px',
                                        transform: lastPressedKey === key ? 'scale(1.1)' : 'scale(1)'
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

            {/* Mobile Keyboard Popup */}
            <AnimatePresence>
                {showMobileKeyboard && (
                    <motion.div
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 100 }}
                        style={{
                            position: 'fixed',
                            bottom: 0, left: 0, right: 0,
                            background: 'white',
                            borderTop: '2px solid var(--primary)',
                            boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
                            zIndex: 1000,
                            padding: '1rem',
                            paddingBottom: '2rem'
                        }}
                    >
                        <div style={{ textAlign: 'right', marginBottom: '0.5rem' }}>
                            <button
                                onClick={() => setShowMobileKeyboard(false)}
                                style={{
                                    background: 'var(--primary)', color: 'white',
                                    border: 'none', padding: '0.5rem 1rem',
                                    borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer'
                                }}
                            >
                                ✕ Close
                            </button>
                        </div>
                        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                            {keyboardRows.map((row, rowIndex) => (
                                <div key={rowIndex} style={{
                                    display: 'flex', justifyContent: 'center',
                                    gap: '0.5rem', marginBottom: '0.5rem'
                                }}>
                                    {row.map((key, kIndex) => (
                                        <button
                                            key={kIndex}
                                            onClick={() => {
                                                handleKeyClick(key);
                                                if (navigator.vibrate) navigator.vibrate(50);
                                            }}
                                            style={{
                                                background: lastPressedKey === key ? '#fbbf24' : 'var(--primary)',
                                                color: lastPressedKey === key ? '#000' : 'white',
                                                border: lastPressedKey === key ? '3px solid #f59e0b' : 'none',
                                                padding: key === 'Enter' || key === '⌫' ? '1rem 1.5rem' : '1rem',
                                                borderRadius: '0.5rem', fontSize: '1.1rem', fontWeight: '600',
                                                cursor: 'pointer',
                                                boxShadow: lastPressedKey === key ? '0 6px 25px rgba(251,191,36,0.4)' : '0 4px 15px rgba(0,184,76,0.2)',
                                                transition: 'all 0.2s ease',
                                                minWidth: key === 'Enter' || key === '⌫' ? '100px' : '60px',
                                                height: '60px',
                                                transform: lastPressedKey === key ? 'scale(1.1)' : 'scale(1)'
                                            }}
                                        >
                                            {key === '⌫' ? '⌫' : key}
                                        </button>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BullAndBearsGamePage;