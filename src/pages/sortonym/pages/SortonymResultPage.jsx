import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../styles/result.css';

const ResultPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { member, level } = useAuth();

    let {
        results = null,
        gameData = null,
        synonymBox = [],
        antonymBox = [],
        roundsPlayed = 0,
        isBestPerformance = false,
        isSessionComplete = false,
        allRounds = []
    } = location.state || {};

    if (!results) {
        const storedData = sessionStorage.getItem('gameResults');
        if (storedData) {
            try {
                const parsed = JSON.parse(storedData);
                results = {
                    score: parsed.score,
                    total_correct: parsed.totalCorrect,
                    time_bonus: parsed.timeBonus,
                    time_taken: parsed.timeTaken,
                    rank: parsed.rank,
                    streak: parsed.streak,
                    xp: parsed.xp
                };
                gameData = {
                    words: new Array(parsed.totalWords).fill(null),
                    anchor_word: parsed.anchorWord // Retrieve anchor word
                };
                synonymBox = parsed.synonymBox || [];
                antonymBox = parsed.antonymBox || [];
                roundsPlayed = parsed.roundsPlayed || 0;
                isBestPerformance = parsed.isBestPerformance || false;
            } catch (e) {
                console.error("Failed to parse stored results", e);
            }
        }
    }

    results = results || { score: 0, total_correct: 0, time_bonus: 0 };
    const score = results?.score || 0;
    const maxScore = 20;
    const accuracyNum = results?.total_correct || 0;
    const totalWords = gameData?.words?.length || 8;
    const bonusTime = results?.time_bonus || 0;
    const timeTaken = results?.time_taken || 0;
    const rank = results?.rank || Math.floor(Math.random() * 50) + 1; // Fallback mock
    const streak = results?.streak || 1;
    const xp = results?.xp || Math.round(score * 12);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const [animatedScore, setAnimatedScore] = useState(0);
    useEffect(() => {
        let startTime;
        const duration = 1500;
        const animateScore = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setAnimatedScore(easedProgress * score);
            if (progress < 1) requestAnimationFrame(animateScore);
        };
        requestAnimationFrame(animateScore);
    }, [score]);

    useEffect(() => {
        if (location.state && results) {
            try {
                const dataToStore = {
                    score: results.score,
                    totalCorrect: results.total_correct,
                    timeBonus: results.time_bonus,
                    timeTaken: results.time_taken,
                    rank: results.rank,
                    streak: results.streak,
                    xp: results.xp,
                    totalWords: totalWords,
                    synonymBox: synonymBox,
                    antonymBox: antonymBox,
                    roundsPlayed: roundsPlayed,
                    isBestPerformance: isBestPerformance,
                    anchorWord: gameData?.anchor_word // Save anchor word
                };
                sessionStorage.setItem('gameResults', JSON.stringify(dataToStore));
            } catch (e) {
                console.error("Failed to save game results", e);
            }
        }
    }, [location.state, results, totalWords, synonymBox, antonymBox, roundsPlayed, isBestPerformance, gameData]);

    useEffect(() => {
        document.body.style.overflow = 'auto';
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    const handlePlayAgain = () => navigate('/wordgames/Sortonymgame');
    const handleExit = () => navigate('/wordgames/Sortonymhome');
    const handleShare = async () => {
        const text = `I scored ${score.toFixed(1)}/20 in the Sortonym Challenge! 🎯`;

        if (navigator.share) {
            try {
                await navigator.share({ title: 'Sortonym Challenge', text });
            } catch (err) {
                // User cancelled or share failed
                console.log('Share API error:', err);
            }
        } else {
            try {
                // Try modern clipboard API
                await navigator.clipboard.writeText(text);
                alert('Score copied to clipboard!');
            } catch (err) {
                console.warn('Clipboard API failed (likely non-secure context), trying fallback...');
                // Fallback for Dev/HTTP environments
                try {
                    const textArea = document.createElement("textarea");
                    textArea.value = text;
                    textArea.style.position = "fixed"; // Avoid scrolling to bottom
                    document.body.appendChild(textArea);
                    textArea.focus();
                    textArea.select();
                    const successful = document.execCommand('copy');
                    document.body.removeChild(textArea);

                    if (successful) {
                        alert('Score copied to clipboard!');
                    } else {
                        throw new Error('execCommand failed');
                    }
                } catch (fallbackErr) {
                    console.error('All share methods failed', fallbackErr);
                    alert('Could not copy score. Please check your permissions or take a screenshot!');
                }
            }
        }
    };

    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (Math.min(animatedScore, maxScore) / maxScore) * circumference;

    return (
        <div className="result-dashboard-container">
            <div className="result-main-card">
                <div className="result-header-green">
                    <div className="header-left">
                        <div className="trophy-icon-box">
                            <i className="bi bi-trophy-fill"></i>
                        </div>
                        <div className="header-text">
                            <span className="subtitle">
                                {isSessionComplete ? 'SESSION COMPLETE' : 'CHALLENGE COMPLETE'}
                            </span>
                            <h1>
                                {isSessionComplete ? 'Game Session Finished!' : 'Outstanding Performance!'}

                            </h1>
                        </div>
                    </div>
                </div>

                <div className="result-body-grid">
                    <div className="score-circle-panel">
                        <div className="score-circle-wrapper">
                            <svg className="score-svg" width="160" height="160" viewBox="0 0 160 160">
                                <circle cx="80" cy="80" r="60" className="meter-bg" />
                                <circle
                                    cx="80" cy="80" r="60"
                                    className="meter-progress"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={offset}
                                />
                            </svg>
                            <div className="score-value-text">
                                <i className="bi bi-award-fill"></i>
                                <span className="score-num">{animatedScore.toFixed(1)}</span>
                                <span className="score-label">TOTAL SCORE</span>
                            </div>
                        </div>
                        <div className="stars-row">
                            <i className="bi bi-star-fill active"></i>
                            <i className="bi bi-star-fill active"></i>
                            <i className="bi bi-star-fill active"></i>
                            <i className="bi bi-star-fill active"></i>
                            <i className="bi bi-star-half active"></i>
                        </div>

                        <div className="time-rank-badges">
                            <div className="info-badge">
                                <span className="label">TIME</span>
                                <span className="value">{formatTime(timeTaken)}</span>
                            </div>
                            <div className="info-badge">
                                <span className="label">RANK</span>
                                <span className="value">#{rank}</span>
                            </div>
                        </div>
                    </div>

                    <div className="stats-dashboard-grid">
                        <div className="stat-card">
                            <div className="stat-top">
                                <div className="icon-box green-icon"><i className="bi bi-bullseye"></i></div>
                                <span className="badge-pill light-green">{Math.round((accuracyNum / totalWords) * 100)}%</span>
                            </div>
                            <div className="stat-main">
                                <span className="stat-label">ACCURACY</span>
                                <span className="stat-value">{accuracyNum}/{totalWords}</span>
                                <div className="progress-bar-mini">
                                    <div className="fill" style={{ width: `${(accuracyNum / totalWords) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <div className="icon-box green-icon"><i className="bi bi-lightning-fill"></i></div>
                                <span className="badge-pill light-green">Speed</span>
                            </div>
                            <div className="stat-main">
                                <span className="stat-label">BONUS POINTS</span>
                                <span className="stat-value green-text">+{bonusTime.toFixed(1)}</span>
                                <span className="stat-sub">Time bonus earned!</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <div className="icon-box cyan-icon"><i className="bi bi-graph-up-arrow"></i></div>
                                <span className="badge-pill light-cyan">+15%</span>
                            </div>
                            <div className="stat-main">
                                <span className="stat-label">XP EARNED</span>
                                <span className="stat-value">+{xp}</span>
                                <span className="stat-sub">Level up soon!</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <div className="icon-box green-icon"><i className="bi bi-stars"></i></div>
                                <span className="badge-pill white-pill">Active</span>
                            </div>
                            <div className="stat-main">
                                <span className="stat-label">WIN STREAK</span>
                                <span className="stat-value green-text">{streak} {streak === 1 ? 'Day' : 'Days'}</span>
                                <span className="stat-sub">Keep it going! 🔥</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="action-buttons-row">
                <button className="btn-action primary-green" onClick={handlePlayAgain}>
                    <i className="bi bi-trophy-fill"></i> Play Again
                </button>

                <button className="btn-action white-outline" onClick={handleShare}>
                    <i className="bi bi-share-fill"></i> Share
                </button>
                <button className="btn-action white-outline" onClick={handleExit}>
                    <i className="bi bi-box-arrow-right"></i> Exit
                </button>
            </div>

            {/* TARGET WORD DISPLAY */}
            <div className="result-target-section">
                <span className="target-label-small">TARGET WORD</span>
                <h2 className="target-word-large">{gameData?.anchor_word || 'UNKNOWN'}</h2>
            </div>

            <div className="words-review-container">
                <div className="review-column">
                    <div className="column-header green-header">
                        <div className="icon-check"><i className="bi bi-check-lg"></i></div>
                        <div className="header-details ">
                            <h3 className="text-white">Synonyms</h3>
                            <span className="text-white">Similar meanings</span>
                        </div>
                        <span className="count-badge">{synonymBox.filter(w => w.id.startsWith('syn_')).length}/{synonymBox.length}</span>
                    </div>

                    <div className="review-list">
                        {synonymBox.map((w, i) => (
                            <div key={i} className={`review-item ${w.id.startsWith('syn_') ? 'item-correct' : 'item-wrong'}`}>
                                <div className={`status-icon ${w.id.startsWith('syn_') ? 'icon-success' : 'icon-error'}`}>
                                    <i className={`bi ${w.id.startsWith('syn_') ? 'bi-check-lg' : 'bi-x-lg'}`}></i>
                                </div>
                                <div className="item-text">
                                    <span className="word">{w.word}</span>
                                    <span className="status-label">{w.id.startsWith('syn_') ? 'Correct answer' : 'Incorrect selection'}</span>
                                </div>
                                {w.id.startsWith('syn_') && <span className="xp-badge">+10 XP</span>}
                            </div>
                        ))}
                        {synonymBox.length === 0 && <div className="empty-msg">No words here</div>}
                    </div>
                </div>

                <div className="review-column">
                    <div className="column-header red-header">
                        <div className="icon-cross"><i className="bi bi-x-lg"></i></div>
                        <div className="header-details">
                            <h3 className="text-white">Antonyms</h3>
                            <span className="text-white">Opposite meanings</span>
                        </div>
                        <span className="count-badge">{antonymBox.filter(w => w.id.startsWith('ant_')).length}/{antonymBox.length}</span>
                    </div>

                    <div className="review-list">
                        {antonymBox.map((w, i) => (
                            <div key={i} className={`review-item ${w.id.startsWith('ant_') ? 'item-correct' : 'item-wrong'}`}>
                                <div className={`status-icon ${w.id.startsWith('ant_') ? 'icon-success' : 'icon-error'}`}>
                                    <i className={`bi ${w.id.startsWith('ant_') ? 'bi-check-lg' : 'bi-x-lg'}`}></i>
                                </div>
                                <div className="item-text">
                                    <span className="word">{w.word}</span>
                                    <span className="status-label">{w.id.startsWith('ant_') ? 'Correct answer' : 'Incorrect selection'}</span>
                                </div>
                                {w.id.startsWith('ant_') && <span className="xp-badge">+10 XP</span>}
                            </div>
                        ))}
                        {antonymBox.length === 0 && <div className="empty-msg">No words here</div>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultPage;
