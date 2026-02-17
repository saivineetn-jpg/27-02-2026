import React, { useState, useEffect, useRef } from 'react';
import '../../bullsbears/assets/style/style.css';

const BullAndBearsGamePage = ({ onBack, onFinish }) => {
    // UPDATED: Now selects a random 5-letter word
    const [targetWord] = useState(() => {
        const words = [
            "APPLE", "BEACH", "CHAIR", "DANCE", "EAGLE", "FRUIT", "GRAPE", "HOUSE", "IMAGE", "JUICE",
            "KNIFE", "LEMON", "MUSIC", "NIGHT", "OCEAN", "PIANO", "QUEEN", "RIVER", "SMILE", "TABLE",
            "BRAIN", "CLOUD", "DREAM", "EARTH", "FLAME", "GHOST", "HEART", "LIGHT", "MAGIC", "POWER",
            "SPACE", "STORM", "TIGER", "WATER", "WORLD", "ZEBRA", "ALPHA", "BINGO", "CLOCK", "DELTA"
        ];
        return words[Math.floor(Math.random() * words.length)];
    });

    // UPDATED: Board size is 5x5
    const [board, setBoard] = useState(Array(5).fill('').map(() => Array(5).fill('')));
    const [currentRow, setCurrentRow] = useState(0);
    const [currentCol, setCurrentCol] = useState(0);
    const [showHelp, setShowHelp] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [hintsUsed, setHintsUsed] = useState(0);
    const hasFinished = useRef(false);

    const keyboardRows = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    useEffect(() => {
        if (timeLeft <= 0) {
            if (!hasFinished.current) {
                hasFinished.current = true;
                onFinish({ status: 'lose', word: targetWord, attempts: currentRow, reason: 'time', score: 0 });
            }
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onFinish, currentRow, targetWord]);

    const handleHint = () => {
        if (hintsUsed >= 3) {
            alert("No more hints available!");
            return;
        }

        // Find a random index that hasn't been filled correctly in the current row
        const newBoard = board.map(r => [...r]);
        let hintIndex = -1;

        // Strategy: fill the first empty or wrong spot with the correct letter
        // UDPATED: Loop limit to 5
        for (let i = 0; i < 5; i++) {
            if (newBoard[currentRow][i] !== targetWord[i]) {
                hintIndex = i;
                break;
            }
        }

        if (hintIndex !== -1) {
            newBoard[currentRow][hintIndex] = targetWord[hintIndex];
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
            // UPDATED: Check for 5 columns
            if (currentCol === 5) {
                const guess = board[currentRow].join('');
                if (guess === targetWord) {
                    // UPDATED: Score calculation based on 5 rows
                    const score = Math.max(0, (timeLeft * 10) + ((5 - currentRow) * 100) - (hintsUsed * 50));
                    onFinish({ status: 'win', word: targetWord, attempts: currentRow + 1, score });
                } else if (currentRow === 4) { // UPDATED: Check for last row (index 4)
                    onFinish({ status: 'lose', word: targetWord, attempts: 5, score: 0 }); //Attempts 5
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
            // UPDATED: Check for 5 columns
            if (currentCol < 5) {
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
                    Back to Home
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
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </div>
                    <button className="btn-back" onClick={() => setShowHelp(!showHelp)} style={{ margin: 0, color: 'var(--primary)' }}>
                        Help
                    </button>
                </div>
            </div>

            {showHelp && (
                <div style={{ overflow: 'hidden', marginBottom: '1rem' }}>
                    <div style={{ background: 'var(--primary-light)', padding: '1rem', borderRadius: '1rem', fontSize: '0.9rem', color: '#166534' }}>
                        Guess the 5-letter word. Press Enter to submit.
                    </div>
                </div>
            )}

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
                                {key === '⌫' ? '⌫' : key}
                            </button>
                        ))}
                    </div>
                ))}
            </div>

        </div>
    );
};

export default BullAndBearsGamePage;