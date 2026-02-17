import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, HelpCircle, Delete, Clock, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BullAndBearsGamePage = ({ onBack, onFinish }) => {
    const [board, setBoard] = useState(Array(6).fill('').map(() => Array(6).fill('')));
    const [currentRow, setCurrentRow] = useState(0);
    const [currentCol, setCurrentCol] = useState(0);
    const [showHelp, setShowHelp] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [hintsUsed, setHintsUsed] = useState(0);
    const TARGET_WORD = "BEARED";

    const keyboardRows = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    useEffect(() => {
        if (timeLeft <= 0) {
            onFinish({ status: 'lose', word: TARGET_WORD, attempts: currentRow, reason: 'time', score: 0 });
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onFinish, currentRow]);

    const handleHint = () => {
        if (hintsUsed >= 3) {
            alert("No more hints available!");
            return;
        }

        // Find a random index that hasn't been filled correctly in the current row
        const newBoard = board.map(r => [...r]);
        let hintIndex = -1;

        // Strategy: fill the first empty or wrong spot with the correct letter
        for (let i = 0; i < 6; i++) {
            if (newBoard[currentRow][i] !== TARGET_WORD[i]) {
                hintIndex = i;
                break;
            }
        }

        if (hintIndex !== -1) {
            newBoard[currentRow][hintIndex] = TARGET_WORD[hintIndex];
            setBoard(newBoard);
            setHintsUsed(prev => prev + 1);
            // Move currentCol if we filled the current spot
            if (hintIndex === currentCol) {
                setCurrentCol(prev => prev + 1);
            }
        }
    };

    const handleKeyClick = (key) => {
        if (key === 'Enter') {
            if (currentCol === 6) {
                const guess = board[currentRow].join('');
                if (guess === TARGET_WORD) {
                    const score = Math.max(0, (timeLeft * 10) + ((5 - currentRow) * 100) - (hintsUsed * 50));
                    onFinish({ status: 'win', word: TARGET_WORD, attempts: currentRow + 1, score });
                } else if (currentRow === 5) {
                    onFinish({ status: 'lose', word: TARGET_WORD, attempts: 6, score: 0 });
                } else {
                    setCurrentRow(currentRow + 1);
                    setCurrentCol(0);
                }
            } else {
                alert('Word must be 6 letters long');
            }
        } else if (key === '⌫') {
            if (currentCol > 0) {
                const newBoard = board.map(r => [...r]);
                newBoard[currentRow][currentCol - 1] = '';
                setBoard(newBoard);
                setCurrentCol(currentCol - 1);
            }
        } else {
            if (currentCol < 6) {
                const newBoard = board.map(r => [...r]);
                newBoard[currentRow][currentCol] = key;
                setBoard(newBoard);
                setCurrentCol(currentCol + 1);
            }
        }
    };

    return (
        <div className="container fade-up">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <button className="btn-back" onClick={onBack} style={{ margin: 0 }}>
                    <ChevronLeft size={20} /> Back to Home
                </button>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <button
                        onClick={handleHint}
                        disabled={hintsUsed >= 3 || timeLeft <= 0}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            background: hintsUsed >= 3 ? '#e2e8f0' : '#fef9c3',
                            padding: '0.5rem 1rem',
                            borderRadius: '2rem',
                            color: hintsUsed >= 3 ? '#94a3b8' : '#854d0e',
                            fontWeight: 700,
                            border: 'none',
                            cursor: hintsUsed >= 3 ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Lightbulb size={18} fill={hintsUsed < 3 ? "currentColor" : "none"} />
                        Hint ({3 - hintsUsed})
                    </button>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: timeLeft < 10 ? '#fee2e2' : 'var(--primary-light)',
                        padding: '0.5rem 1rem',
                        borderRadius: '2rem',
                        color: timeLeft < 10 ? '#ef4444' : 'var(--primary)',
                        fontWeight: 700,
                        transition: 'all 0.3s ease'
                    }}>
                        <Clock size={18} className={timeLeft < 10 ? 'animate-pulse' : ''} />
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </div>
                    <button className="btn-back" onClick={() => setShowHelp(!showHelp)} style={{ margin: 0, color: 'var(--primary)' }}>
                        <HelpCircle size={18} /> Help
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {showHelp && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', marginBottom: '1rem' }}>
                        <div style={{ background: 'var(--primary-light)', padding: '1rem', borderRadius: '1rem', fontSize: '0.9rem', color: '#166534' }}>
                            Guess the 6-letter word. Press Enter to submit.
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="word-grid">
                {board.map((row, rowIndex) => (
                    <div key={rowIndex} className="word-row">
                        {row.map((letter, colIndex) => (
                            <div key={colIndex} className={`letter-box`} style={{ border: currentRow === rowIndex && currentCol === colIndex ? '2px solid var(--primary)' : 'none' }}>
                                {letter}
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <div className="keyboard">
                {keyboardRows.map((row, rowIndex) => (
                    <div key={rowIndex} className="kb-row">
                        {row.map((key, kIndex) => (
                            <button key={kIndex} className={`kb-key ${key === 'Enter' || key === '⌫' ? 'wide' : ''}`} onClick={() => handleKeyClick(key)}>
                                {key === '⌫' ? <Delete size={22} /> : key}
                            </button>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BullAndBearsGamePage;