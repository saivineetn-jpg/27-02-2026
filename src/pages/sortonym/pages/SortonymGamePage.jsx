import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../sortonym/auth/AuthContext.jsx";
import { startGame, submitGame } from "../../sortonym/api/gameApi.js";
import SoftPopup from "../../sortonym/components/SoftPopup/SoftPopup.jsx";
import "../../sortonym/styles/game.css";
import Timer from "../../sortonym/components/Timer.jsx";
import WordTile from "../../sortonym/components/WordTile.jsx";
import TargetZone from "../../sortonym/components/TargetZone.jsx";
import GameButton from "../../sortonym/components/GameButton.jsx";

function GamePage() {
    const { member } = useAuth();
    const navigate = useNavigate();

    const [gameState, setGameState] = useState('idle');
    const [gameData, setGameData] = useState(null);
    const [availableWords, setAvailableWords] = useState([]);
    const [synonymBox, setSynonymBox] = useState([]);
    const [antonymBox, setAntonymBox] = useState([]);
    const [draggedWord, setDraggedWord] = useState(null);
    const [dragOverBox, setDragOverBox] = useState(null);
    const [touchedWord, setTouchedWord] = useState(null);
    const touchStartPos = useRef(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [timeExpired, setTimeExpired] = useState(false);
    const startTimeRef = useRef(null);
    const [usedTargetWords, setUsedTargetWords] = useState(new Set());
    const [hintsRemaining, setHintsRemaining] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submissionError, setSubmissionError] = useState(false);

    const [popupConfig, setPopupConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'info'
    });

    const showPopup = useCallback((title, message, type = 'info', autoClose = false, autoCloseDelay = 3000) => {
        setPopupConfig({
            isOpen: true,
            title,
            message,
            type,
            autoClose,
            autoCloseDelay
        });
    }, []);

    const closePopup = () => {
        setPopupConfig(prev => ({ ...prev, isOpen: false }));
    };

    const initializeGame = useCallback(async () => {
        setGameState('loading');
        setSynonymBox([]);
        setAntonymBox([]);
        setTimeExpired(false);
        setIsSubmitting(false); // Reset
        setSubmissionError(false);

        const currentLevel = 'MEDIUM';
        const defaultTimeLimit = 60;

        try {
            let data = await startGame({
                level: currentLevel,
                excludeWords: Array.from(usedTargetWords)
            });

            if (usedTargetWords.has(data.anchor_word)) {
                for (let attempt = 0; attempt < 3; attempt++) {
                    try {
                        const newData = await startGame({
                            level: currentLevel,
                            excludeWords: Array.from(usedTargetWords)
                        });
                        if (!usedTargetWords.has(newData.anchor_word)) {
                            data = newData;
                            break;
                        }
                    } catch (e) {
                        console.warn(`Retry ${attempt + 1} failed for unique word`);
                    }
                }
            }

            setUsedTargetWords(prev => new Set([...prev, data.anchor_word]));
            setGameData(data);
            setAvailableWords(data.words || []);
            setTimeLeft(data.time_limit || defaultTimeLimit);
            setHintsRemaining(2);
            startTimeRef.current = Date.now();
            setGameState('playing');
        } catch (err) {
            setGameState('error');
            console.error("Game Start Failed:", err);
        }
    }, [usedTargetWords]);

    const totalPairs = gameData?.words?.length ? Math.floor(gameData.words.length / 2) : 4;


    const handleSubmit = useCallback(async (forceSubmit = false) => {
        // Guard: Prevent double submit
        if (isSubmitting) return;

        // Guard: If manual click (forceSubmit=false) and game not playing/expired
        if (!forceSubmit && gameState !== 'playing' && !timeExpired) return;

        // Validation: Equal Words (Rule 3) - Skip if forced (timeout)
        if (!forceSubmit && synonymBox.length !== antonymBox.length) {
            showPopup('Unbalanced', 'Synonyms and Antonyms must have equal words.', 'error', true, 3000);
            return;
        }

        // Additional manual validation if needed
        if (!forceSubmit && (synonymBox.length !== totalPairs || antonymBox.length !== totalPairs)) {
            // Optional logic: allow submit but warn? Or strictly forbid?
            // Assuming strict per previous rules, but let's just use the button disabled state for that.
            // If button isn't disabled, we proceed.
        }

        setIsSubmitting(true);
        setSubmissionError(false);
        setGameState('loading');

        const timeTaken = gameData?.time_limit ? (gameData.time_limit - timeLeft) : 0;

        const submissionData = {
            roundId: gameData?.score_id || gameData?.round_id,
            synonyms: synonymBox.map(w => w.word),
            antonyms: antonymBox.map(w => w.word),
            timeTaken,
            level: 'MEDIUM'
        };

        try {
            const res = await submitGame(submissionData);
            navigate('/wordgames/Sortonymresult', {
                state: {
                    results: {
                        score: res.score || 0,
                        total_correct: res.total_correct || 0,
                        time_bonus: res.time_bonus || 0,
                        accuracy: res.accuracy || 0,
                        time_taken: timeTaken,
                        // Mocking additional data for visual completeness
                        rank: Math.max(1, Math.floor(100 - (res.score * 4))), // Better score = lower rank number
                        streak: parseInt(localStorage.getItem('sortonym_streak') || '1'),
                        xp: Math.round((res.score || 0) * 12)
                    },
                    gameData: gameData,
                    synonymBox: synonymBox,
                    antonymBox: antonymBox,
                    roundsPlayed: 1,
                    isBestPerformance: (res.score || 0) > 15,
                    isSessionComplete: true
                }
            });
        } catch (err) {
            console.error("Submission Failed:", err);
            setGameState('error');
            setSubmissionError(true);
            setIsSubmitting(false); // Reset so they can try again if it was a network error
            showPopup(
                'Submission Failed',
                'Submission failed. Please try again.',
                'error'
            );
        }
    }, [gameState, timeExpired, gameData, timeLeft, synonymBox, antonymBox, navigate, showPopup, isSubmitting, totalPairs]);

    // Initialize Game Effect
    useEffect(() => {
        if (!gameData && gameState === 'idle') {
            initializeGame();
        }
    }, [gameState, gameData, initializeGame]);

    // Timer Logic
    useEffect(() => {
        let timer;
        if (gameState === 'playing' && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => Math.max(0, prev - 1));
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [gameState, timeLeft]);

    // Auto-Submit Effect
    useEffect(() => {
        if (timeLeft === 0 && gameState === 'playing' && !timeExpired) {
            setTimeExpired(true);
            handleSubmit(true); // Force submit
        }
    }, [timeLeft, gameState, timeExpired, handleSubmit]);

    // Auto-Scroll on Drag
    useEffect(() => {
        const scrollContainers = document.querySelectorAll('.zone-content, .drop-content, .source-pool');

        function autoScroll(e) {
            scrollContainers.forEach(container => {
                if (!container) return;
                const rect = container.getBoundingClientRect();
                const offset = 40; // Proximity to edge

                if (e.clientY < rect.top + offset) {
                    container.scrollTop -= 10;
                }
                if (e.clientY > rect.bottom - offset) {
                    container.scrollTop += 10;
                }
            });
        }

        window.addEventListener('dragover', autoScroll);
        return () => window.removeEventListener('dragover', autoScroll);
    }, []);


    const handleDragStart = (e, word) => {
        if (timeExpired) return;
        setDraggedWord(word);
        e.dataTransfer.setData("wordId", word.id);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragEnd = () => {
        setDraggedWord(null);
        setDragOverBox(null);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        return false;
    };

    const handleDragEnter = (e, targetBox) => {
        e.preventDefault();
        setDragOverBox(targetBox);
    };

    const handleDrop = (e, targetBox) => {
        e.preventDefault();
        if (!draggedWord) return;

        const word = draggedWord;

        // Strict Rule: Prevent dropping more than allowed (Rule 4)
        const isAlreadyInTarget = (targetBox === 'synonyms' && synonymBox.some(w => w.id === word.id)) ||
            (targetBox === 'antonyms' && antonymBox.some(w => w.id === word.id)) ||
            (targetBox === 'available' && availableWords.some(w => w.id === word.id));

        if (!isAlreadyInTarget) {
            const limit = targetBox === 'available' ? 999 : totalPairs;
            const currentCount = targetBox === 'synonyms' ? synonymBox.length :
                (targetBox === 'antonyms' ? antonymBox.length : availableWords.length);

            if (currentCount >= limit) {
                // Optional: Show feedback
                showPopup('Limit Reached', `${targetBox === 'synonyms' ? 'Synonyms' : 'Antonyms'} box is full.`, 'warning', true, 1500);
                setDraggedWord(null);
                setDragOverBox(null);
                return;
            }
        }

        // Logic Fix: Remove from all sources first (Rule 2 + existing logic)
        setAvailableWords(prev => prev.filter(w => w.id !== word.id));
        setSynonymBox(prev => prev.filter(w => w.id !== word.id));
        setAntonymBox(prev => prev.filter(w => w.id !== word.id));

        if (targetBox === "available") setAvailableWords(prev => [...prev, word]);
        else if (targetBox === "synonyms") setSynonymBox(prev => [...prev, word]);
        else if (targetBox === "antonyms") setAntonymBox(prev => [...prev, word]);

        setDraggedWord(null);
        setDragOverBox(null);
    };

    const handleTouchStart = (e, word) => {
        if (timeExpired) return;
        setTouchedWord(word);
        setDraggedWord(word);
        touchStartPos.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
    };

    const handleTouchMove = (e) => {
        if (!touchedWord) return;
        const touch = e.touches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        const zone = element?.closest('[data-zone]');
        if (zone) {
            const zoneName = zone.getAttribute('data-zone');
            setDragOverBox(zoneName);
        } else {
            setDragOverBox(null);
        }
    };

    const handleTouchEnd = (e) => {
        if (!touchedWord) return;
        const touch = e.changedTouches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        const zone = element?.closest('[data-zone]');
        if (zone) {
            const targetBox = zone.getAttribute('data-zone');
            const word = touchedWord;
            setAvailableWords(prev => prev.filter(w => w.id !== word.id));
            setSynonymBox(prev => prev.filter(w => w.id !== word.id));
            setAntonymBox(prev => prev.filter(w => w.id !== word.id));

            if (targetBox === "available") setAvailableWords(prev => [...prev, word]);
            else if (targetBox === "synonyms") setSynonymBox(prev => [...prev, word]);
            else if (targetBox === "antonyms") setAntonymBox(prev => [...prev, word]);
        }
        setTouchedWord(null);
        setDraggedWord(null);
        setDragOverBox(null);
        touchStartPos.current = null;
    };

    const handleHint = () => {
        if (hintsRemaining <= 0 || availableWords.length === 0 || timeExpired) return;
        const randomIndex = Math.floor(Math.random() * availableWords.length);
        const wordToMove = availableWords[randomIndex];
        const isSynonym = wordToMove.id.startsWith('syn_');
        setAvailableWords(prev => prev.filter(w => w.id !== wordToMove.id));
        if (isSynonym) {
            setSynonymBox(prev => [...prev, wordToMove]);
        } else {
            setAntonymBox(prev => [...prev, wordToMove]);
        }
        setHintsRemaining(prev => prev - 1);
        setTimeLeft(prev => Math.max(1, prev - 5));
    };

    const handlePlayAgain = () => {
        setUsedTargetWords(new Set());
        initializeGame();
    };

    const handleExit = () => {
        navigate('/wordgames/SortonymHome');
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const isLoading = gameState === 'loading';
    const displayWords = isLoading
        ? Array(8).fill({ id: 'skel', word: 'Loading...' })
        : availableWords;
    const displayAnchor = isLoading ? 'LOADING...' : gameData?.anchor_word;

    if (gameState === 'error') {
        return (
            <div className="game-page error-mode" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '20px', background: '#f8fafc' }}>
                <h2 style={{ color: '#ef4444' }}>Oops! Failed to load game.</h2>
                <p style={{ color: '#64748b' }}>Check your connection or try again.</p>
                <button className="btn btn-submit" style={{ width: '200px' }} onClick={() => initializeGame()}>Try Again</button>
                <button className="btn btn-exit" style={{ width: '200px' }} onClick={handleExit}>Back to Home</button>
            </div>
        );
    }

    return (
        <div className={`game-page playing-mode ${isLoading ? 'is-loading' : ''}`}>
            <header className="game-header-compact" style={{ height: 'auto', padding: '15px 40px' }}>
                <div className="game-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>

                    {/* LEFT: Player Info */}
                    <div className="header-player" style={{ flex: 1 }}>
                        <i className="bi bi-person-fill"></i>
                        <span className={`player-name-text ${isLoading ? 'skeleton' : ''}`}>{isLoading ? '' : member?.name}</span>
                    </div>

                    {/* CENTER: Target Word (Moved here) */}
                    <div className="center-header" style={{ flex: 2, textAlign: 'center' }}>
                        <div className="target-label" style={{ fontSize: '12px', letterSpacing: '2px', color: '#888', fontWeight: '700', marginBottom: '4px' }}>TARGET WORD</div>
                        <div className={`target-word ${isLoading ? 'skeleton' : ''}`} style={{ fontSize: '36px', fontWeight: '800', color: '#000', margin: 0 }}>
                            {displayAnchor}
                        </div>
                    </div>

                    {/* RIGHT: Timer & Hint */}
                    <div className="header-right" style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '16px', alignItems: 'center' }}>
                        <div className={`header-timer ${isLoading ? 'skeleton' : ''} ${timeLeft <= 10 && !isLoading ? 'critical' : ''}`}>
                            {isLoading ? '' : formatTime(timeLeft)}
                        </div>
                        <div
                            onClick={!isLoading ? handleHint : undefined}
                            className="hint-control-btn"
                            style={{
                                cursor: (hintsRemaining > 0 && !timeExpired && availableWords.length > 0 && !isLoading) ? 'pointer' : 'default',
                                opacity: (hintsRemaining > 0 && !timeExpired && availableWords.length > 0 && !isLoading) ? 1 : 0.4
                            }}
                        >
                            <i className="bi bi-lightbulb-fill"></i>
                            <span>{hintsRemaining}</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="game-board">
                <div className="game-container">
                    <div className="game-play-area" key={startTimeRef.current || 'initial-game'}>

                        {/* LEFT COLUMN: Word Bank */}
                        <div className="source-zone-container" style={{ height: '100%', minHeight: '500px' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '16px',
                                paddingBottom: '12px'
                            }}>
                                <h3>Word Bank</h3>
                                <span className={`zone-count ${isLoading ? 'skeleton' : ''}`}>{isLoading ? '' : `${availableWords.length} words`}</span>
                            </div>
                            <div
                                className={`source-pool ${dragOverBox === 'available' ? 'drag-over' : ''}`}
                                onDragOver={handleDragOver}
                                onDragEnter={(e) => handleDragEnter(e, "available")}
                                onDrop={(e) => handleDrop(e, "available")}
                                data-zone="available"
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, 1fr)',
                                    gap: '18px',
                                    marginTop: '10px'
                                }}
                            >
                                {displayWords.map((word, index) => (
                                    isLoading ? (
                                        <div key={index} className="word-card skeleton"></div>
                                    ) : (
                                        <WordTile
                                            key={word.id}
                                            word={word}
                                            isDragging={draggedWord?.id === word.id}
                                            onDragStart={handleDragStart}
                                            onDragEnd={handleDragEnd}
                                            onTouchStart={handleTouchStart}
                                            onTouchMove={handleTouchMove}
                                            onTouchEnd={handleTouchEnd}
                                        />
                                    )
                                ))}
                            </div>
                        </div>

                        {/* CENTER & RIGHT COLUMNS: Drop Zones (Now side by side filling the rest of the space) */}
                        <div className="target-zones-container" style={{
                            gridColumn: '2 / span 2',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '30px',
                            height: '100%'
                        }}>
                            <div style={{ height: '100%' }}>
                                <TargetZone
                                    title="Synonyms"
                                    words={synonymBox}
                                    boxKey="synonyms"
                                    onDragOver={handleDragOver}
                                    onDragEnter={handleDragEnter}
                                    onDrop={handleDrop}
                                    dragOverBox={dragOverBox}
                                    draggedWord={draggedWord}
                                    handleDragStart={handleDragStart}
                                    handleDragEnd={handleDragEnd}
                                    isTimeExpired={timeExpired}
                                    handleTouchStart={handleTouchStart}
                                    handleTouchMove={handleTouchMove}
                                    handleTouchEnd={handleTouchEnd}
                                    total={totalPairs}
                                    isError={submissionError}
                                />
                            </div>

                            <div style={{ height: '100%' }}>
                                <TargetZone
                                    title="Antonyms"
                                    words={antonymBox}
                                    boxKey="antonyms"
                                    onDragOver={handleDragOver}
                                    onDragEnter={handleDragEnter}
                                    onDrop={handleDrop}
                                    dragOverBox={dragOverBox}
                                    draggedWord={draggedWord}
                                    handleDragStart={handleDragStart}
                                    handleDragEnd={handleDragEnd}
                                    isTimeExpired={timeExpired}
                                    handleTouchStart={handleTouchStart}
                                    handleTouchMove={handleTouchMove}
                                    handleTouchEnd={handleTouchEnd}
                                    total={totalPairs}
                                    isError={submissionError}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="game-footer-controls ">
                <GameButton
                    label="Submit Game"
                    onClick={() => handleSubmit(false)}
                    disabled={timeExpired || isSubmitting || synonymBox.length !== totalPairs || antonymBox.length !== totalPairs}
                    variant="submit"
                />
                <GameButton
                    label="Exit"
                    onClick={handleExit}
                    variant="exit"
                    disabled={isSubmitting}
                />
            </footer>

            <SoftPopup
                isOpen={popupConfig.isOpen}
                onClose={closePopup}
                title={popupConfig.title}
                message={popupConfig.message}
                type={popupConfig.type}
                autoClose={popupConfig.autoClose}
                autoCloseDelay={popupConfig.autoCloseDelay}
            />
        </div >
    );
}

export default GamePage;
