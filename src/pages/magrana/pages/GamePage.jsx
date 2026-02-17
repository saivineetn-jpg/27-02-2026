import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/style.css';
import {
    DndContext,
    DragOverlay,
    useSensor,
    useSensors,
    PointerSensor,
    TouchSensor,
    closestCenter,
} from '@dnd-kit/core';
import {
    useSortable,
    arrayMove,
    SortableContext,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import ResultModal from '../components/ResultModal';

// --- Types & Data ---
const GAME_DATA = [
    { word: "BANANA", category: "FRUITS" },
    { word: "CHERRY", category: "FRUITS" },
    { word: "ORANGE", category: "FRUITS" },
    { word: "GRAPES", category: "FRUITS" },
    { word: "MANGO", category: "FRUITS" },
    { word: "PYTHON", category: "CODING" },
    { word: "REACT", category: "CODING" },
    { word: "GITHUB", category: "CODING" },
    { word: "SUMMER", category: "SEASONS" },
    { word: "WINTER", category: "SEASONS" },
    { word: "TENNIS", category: "SPORTS" },
    { word: "SOCCER", category: "SPORTS" },
    { word: "LONDON", category: "CITIES" },
    { word: "PARIS", category: "CITIES" },
];

// Shared Box Size Class for Equality
const BOX_SIZE = "gp-box";

/**
 * Draggable Letter Component
 */
const LetterTile = ({ id, char, isOverlay, isPlaceholder, disabled }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id,
        disabled
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1,
    };

    if (isOverlay) {
        return (
            <div className={`${BOX_SIZE} gp-letterTile gp-letterTileOverlay`}>
                {char}
            </div>
        );
    }

    if (isPlaceholder) {
        return (
            <div
                ref={setNodeRef}
                className={`${BOX_SIZE} gp-letterPlaceholder`}
            >
            </div>
        );
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`
                ${BOX_SIZE} gp-letterTile
                ${disabled ? 'gp-letterTileDisabled' : 'gp-letterTileEnabled'}
            `}
        >
            {char}
        </div>
    );
};

/**
 * Droppable Slot Component
 */
const BoardSlot = ({ index, tile, isOver, disabled }) => {
    const { setNodeRef } = useSortable({
        id: `slot-${index}`,
        data: { type: 'slot', index },
        disabled
    });

    return (
        <div
            ref={setNodeRef}
            className={`
                ${BOX_SIZE} gp-boardSlot
                ${isOver ? 'gp-boardSlotOver' : 'gp-boardSlotIdle'}
                ${tile ? 'gp-boardSlotHasTile' : ''}
            `}
        >
            {tile ? (
                <LetterTile id={tile.id} char={tile.char} disabled={disabled} />
            ) : null}
        </div>
    );
};

const GamePage = () => {
    const navigate = useNavigate();
    const ROUND_TIME = 60;
    const MAX_HINTS = 2;

    const getRandomRoundData = () => GAME_DATA[Math.floor(Math.random() * GAME_DATA.length)];

    const buildRound = (data) => {
        const tiles = data.word.split('').map((char, index) => ({
            id: `${char}-${index}-${Date.now()}`,
            char,
        })).sort(() => Math.random() - 0.5);

        return {
            data,
            pool: tiles,
            board: Array(data.word.length).fill(null),
        };
    };

    // --- State ---
    const [round, setRound] = useState(() => buildRound(getRandomRoundData()));
    const [activeId, setActiveId] = useState(null);
    const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
    const [gameOver, setGameOver] = useState(false);

    // Stats
    const [score, setScore] = useState(0);
    const [wordsSolved, setWordsSolved] = useState(0);
    const [hintsRemaining, setHintsRemaining] = useState(MAX_HINTS);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } })
    );

    const startNewRound = (resetStats = false) => {
        const nextRound = buildRound(getRandomRoundData());

        setRound(nextRound);
        setTimeLeft(ROUND_TIME);
        setGameOver(false);

        if (resetStats) {
            setScore(0);
            setWordsSolved(0);
            setHintsRemaining(MAX_HINTS);
        }
    };

    const endGame = (isWin) => {
        setGameOver(true);
        if (isWin) {
            const bonus = Math.floor(timeLeft / 2);
            setScore(prev => prev + 50 + bonus);
            setWordsSolved(prev => prev + 1);
        }
    };

    const checkWin = (boardState, data) => {
        const isFull = boardState.every(tile => tile !== null);
        if (!isFull) return false;
        const formedWord = boardState.map(t => t.char).join('');
        return formedWord === data.word;
    };

    // Timer Logic
    useEffect(() => {
        if (timeLeft > 0 && !gameOver) {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        setGameOver(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [timeLeft, gameOver]);

    // --- DnD Handlers ---
    const handleDragStart = (event) => {
        if (gameOver) return;
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event) => {
        if (gameOver) return;
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeTile = round.pool.find(item => item.id === active.id) || round.board.find(item => item?.id === active.id);
        const sourceContainer = round.pool.find(item => item.id === active.id) ? 'pool' : 'board';

        const isOverPool = over.id === 'pool-area' || round.pool.find(item => item.id === over.id);
        const isOverSlot = String(over.id).startsWith('slot-');

        if (isOverPool) {
            if (sourceContainer === 'pool') {
                const oldIndex = round.pool.findIndex(i => i.id === active.id);
                const newIndex = round.pool.findIndex(i => i.id === over.id);
                if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                    const nextPool = arrayMove(round.pool, oldIndex, newIndex);
                    setRound(prev => ({ ...prev, pool: nextPool }));
                }
            } else {
                const boardIndex = round.board.findIndex(i => i && i.id === active.id);
                if (boardIndex !== -1) {
                    const newBoard = [...round.board];
                    newBoard[boardIndex] = null;
                    const nextPool = [...round.pool, activeTile];
                    setRound(prev => ({ ...prev, board: newBoard, pool: nextPool }));
                }
            }
            return;
        }

        if (isOverSlot) {
            const slotIndex = parseInt(over.id.split('-')[1]);
            const existingTileInSlot = round.board[slotIndex];

            if (sourceContainer === 'pool') {
                if (!existingTileInSlot) {
                    const nextPool = round.pool.filter(i => i.id !== active.id);
                    const nextBoard = [...round.board];
                    nextBoard[slotIndex] = activeTile;
                    setRound(prev => ({ ...prev, pool: nextPool, board: nextBoard }));
                    if (checkWin(nextBoard, round.data)) endGame(true);
                } else {
                    const nextPool = [...round.pool.filter(i => i.id !== active.id), existingTileInSlot];
                    const nextBoard = [...round.board];
                    nextBoard[slotIndex] = activeTile;
                    setRound(prev => ({ ...prev, pool: nextPool, board: nextBoard }));
                    if (checkWin(nextBoard, round.data)) endGame(true);
                }
            } else {
                const sourceIndex = round.board.findIndex(i => i && i.id === active.id);
                if (sourceIndex !== slotIndex) {
                    const nextBoard = [...round.board];
                    nextBoard[sourceIndex] = existingTileInSlot;
                    nextBoard[slotIndex] = activeTile;
                    setRound(prev => ({ ...prev, board: nextBoard }));
                    if (checkWin(nextBoard, round.data)) endGame(true);
                }
            }
            return;
        }

        if (over.id === 'board-area' && sourceContainer === 'pool') {
            const emptyIndex = round.board.findIndex(item => item === null);
            if (emptyIndex !== -1) {
                const nextPool = round.pool.filter(i => i.id !== active.id);
                const nextBoard = [...round.board];
                nextBoard[emptyIndex] = activeTile;
                setRound(prev => ({ ...prev, pool: nextPool, board: nextBoard }));
                if (checkWin(nextBoard, round.data)) endGame(true);
            }
        }
    };

    const handleHint = () => {
        if (hintsRemaining <= 0 || gameOver) return;
        const targetChars = round.data.word.split('');

        let fixIndex = -1;
        for (let i = 0; i < targetChars.length; i++) {
            if (!round.board[i] || round.board[i].char !== targetChars[i]) {
                fixIndex = i;
                break;
            }
        }
        if (fixIndex === -1) return;

        const neededChar = targetChars[fixIndex];
        let tileToMove = round.pool.find(t => t.char === neededChar);
        let sourceLocation = 'pool';
        let sourceIndex = -1;

        if (!tileToMove) {
            sourceIndex = round.board.findIndex((t, idx) => idx > fixIndex && t && t.char === neededChar);
            if (sourceIndex !== -1) {
                tileToMove = round.board[sourceIndex];
                sourceLocation = 'board';
            }
        }

        if (tileToMove) {
            const newBoard = [...round.board];
            let newPool = [...round.pool];
            if (newBoard[fixIndex]) {
                newPool.push(newBoard[fixIndex]);
                newBoard[fixIndex] = null;
            }
            if (sourceLocation === 'pool') {
                newPool = newPool.filter(t => t.id !== tileToMove.id);
            } else {
                newBoard[sourceIndex] = null;
            }
            newBoard[fixIndex] = tileToMove;
            setRound(prev => ({ ...prev, board: newBoard, pool: newPool }));
            setHintsRemaining(prev => prev - 1);
            setScore(prev => Math.max(0, prev - 5));

            if (checkWin(newBoard, round.data)) endGame(true);
        }
    };

    const activeTileChar = activeId
        ? (round.pool.find(i => i.id === activeId) || round.board.find(i => i?.id === activeId))?.char
        : null;

    return (
        <div className="gp-root">

            {/* --- Header (Compact) --- */}
            <header className="gp-header">
                {/* Left: Back */}
                <button
                    onClick={() => navigate('/')}
                    className="gp-backBtn"
                >
                    <svg className="gp-iconSm" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </button>

                {/* Center: Timer Pill */}
                <div className="gp-timerWrap">
                    <div className="gp-timerPill">
                        <svg className="gp-iconXs gp-iconPulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span className="gp-timerText">
                            {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
                        </span>
                    </div>
                </div>

                {/* Right: Hint + Score */}
                <div className="gp-right">
                    <button
                        onClick={handleHint}
                        disabled={hintsRemaining <= 0 || gameOver}
                        className="gp-hintBtn"
                    >
                        <svg className="gp-iconSm gp-hintIcon" fill={hintsRemaining > 0 ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        <span className="gp-hintBadge">
                            {hintsRemaining}
                        </span>
                    </button>
                    <div className="gp-scorePill">
                        <svg className="gp-iconXs gp-scoreIcon" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        <span className="gp-scoreText">{score}</span>
                    </div>
                </div>
            </header>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                {/* --- Main Game Area (Fit Screen No Scroll) --- */}
                <main className="gp-main">

                    {/* Content Wrapper for Vertical Spacing */}
                    <div className="gp-content">

                        {/* Top: Letter Pool */}
                        <div className="gp-panel">
                            <SortableContext items={round.pool} strategy={rectSortingStrategy} id="pool-area" disabled={gameOver}>
                                <div className="gp-pool">
                                    {round.pool.map((tile) => (
                                        <LetterTile key={tile.id} id={tile.id} char={tile.char} disabled={gameOver} />
                                    ))}
                                </div>
                            </SortableContext>
                        </div>

                        {/* Middle: Removed Title - Replaced with minimal spacing/divider if needed, effectively simpler */}

                        {/* Bottom: Drop Zone Board */}
                        <div
                            id="board-container"
                            className="gp-panel"
                        >
                            <div className="gp-board" id="board-area">
                                {round.board.map((tile, index) => (
                                    <BoardSlot
                                        key={`slot-${index}`}
                                        index={index}
                                        tile={tile}
                                        isOver={false}
                                        disabled={gameOver}
                                    />
                                ))}
                            </div>

                            {!gameOver && (
                                <p className="gp-boardHint">
                                    {/* Drag letters here */}
                                </p>
                            )}
                        </div>
                    </div>

                </main>

                <DragOverlay>
                    {activeId ? <LetterTile char={activeTileChar} isOverlay /> : null}
                </DragOverlay>

            </DndContext>

            {/* Premium Result Modal */}
            {gameOver && (
                <ResultModal
                    finalScore={score}
                    wordsSolved={wordsSolved}
                    hintsUsed={MAX_HINTS - hintsRemaining}
                    timeRemaining={`${timeLeft}s`}
                    accuracy={timeLeft > 0 ? "100%" : "0%"}
                    onNextLevel={() => startNewRound(false)}
                    onRetry={() => startNewRound(true)}
                    onHome={() => navigate('/')}
                />
            )}
        </div>
    );
};

export default GamePage;
