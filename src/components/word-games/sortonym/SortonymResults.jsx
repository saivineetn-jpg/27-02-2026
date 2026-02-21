import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../styles/word-games/sortonym/SortonymResults.css';

const SortonymResults = ({ result: propResult, timeLeft, onPlayAgain, onBack, gameData: propGameData, synonyms: propSynonyms, antonyms: propAntonyms }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Use props if available, otherwise fallback to location.state (for direct access via URL)
  const results = propResult || location.state?.results || { score: 0, total_correct: 0, time_bonus: 0 };
  const gameData = propGameData || location.state?.gameData || { anchor_word: 'UNKNOWN', words: [] };
  const synonymBox = propSynonyms || location.state?.synonymBox || [];
  const antonymBox = propAntonyms || location.state?.antonymBox || [];
  const roundsPlayed = location.state?.roundsPlayed || 0;
  const isBestPerformance = location.state?.isBestPerformance || false;
  const isSessionComplete = location.state?.isSessionComplete || false;

  const score = results?.score || 0;
  const maxScore = 20;
  const accuracyNum = results?.total_correct ?? results?.accuracy ?? 0;
  const totalWordsFromData = gameData?.words?.length || 0;
  const totalWords = totalWordsFromData > 0 ? totalWordsFromData : (synonymBox.length + antonymBox.length) || 8;
  const bonusTime = results?.time_bonus || 0;
  const timeTaken = results?.time_taken || 0;
  const rank = results?.rank || Math.floor(Math.random() * 50) + 1;
  const streak = results?.streak || 1;
  const xp = results?.xp || Math.round(score * 12);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / (propResult ? 1 : 60)); // Handle if seconds or display format
    const secs = Math.floor(seconds % 60);
    return propResult ? `${seconds}s` : `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Animation Effect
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

  const handlePlayAgainAction = () => {
    if (onPlayAgain) onPlayAgain();
    else navigate('/Sortonym-Gamepage');
  };

  const handleExitAction = () => {
    if (onBack) onBack();
    else navigate('/Sortonym-home');
  };

  const handleShare = async () => {
    const text = `I scored ${score.toFixed(1)}/20 in the Sortonym Challenge! 🎯`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Sortonym Challenge', text }); } catch (err) { }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert('Score copied to clipboard!');
      } catch (err) {
        alert('Copy failed');
      }
    }
  };

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(animatedScore, maxScore) / maxScore) * circumference;

  return (
    <div className="result-dashboard-container" style={{ minHeight: '100%' }}>
      {/* 1. Anchor Word Section (Now at Top) */}
      <div className="result-target-section">
        <span className="target-label-small">Anchor Word</span>
        <h2 className="target-word-large">{gameData?.anchor_word || 'UNKNOWN'}</h2>
      </div>

      {/* 2. Words Review Section */}
      <div className="words-review-container">
        <div className="review-column">
          <div className="column-header green-header">
            <div className="icon-check"><i className="bi bi-check-lg"></i></div>
            <div className="header-details ">
              <h3 className="text-white">Synonyms</h3>
              <span className="text-white">Similar meanings</span>
            </div>
            <span className="count-badge">{synonymBox.filter(w => w.id?.startsWith('syn_')).length}/{synonymBox.length}</span>
          </div>

          <div className="review-list">
            {synonymBox.map((w, i) => (
              <div key={i} className={`review-item ${w.id?.startsWith('syn_') ? 'item-correct' : 'item-wrong'}`}>
                <div className={`status-icon ${w.id?.startsWith('syn_') ? 'icon-success' : 'icon-error'}`}>
                  <i className={`bi ${w.id?.startsWith('syn_') ? 'bi-check-lg' : 'bi-x-lg'}`}></i>
                </div>
                <div className="item-text">
                  <span className="word">{w.word}</span>
                </div>
              </div>
            ))}
            {synonymBox.length === 0 && <div className="empty-msg">No words here</div>}
          </div>
        </div>

        <div className="review-column">
          <div className="column-header red-header">
            <div className="icon-check"><i className="bi bi-x-lg"></i></div>
            <div className="header-details">
              <h3 className="text-white">Antonyms</h3>
              <span className="text-white">Opposite meanings</span>
            </div>
            <span className="count-badge">{antonymBox.filter(w => w.id?.startsWith('ant_')).length}/{antonymBox.length}</span>
          </div>

          <div className="review-list">
            {antonymBox.map((w, i) => (
              <div key={i} className={`review-item ${w.id?.startsWith('ant_') ? 'item-correct' : 'item-wrong'}`}>
                <div className={`status-icon ${w.id?.startsWith('ant_') ? 'icon-success' : 'icon-error'}`}>
                  <i className={`bi ${w.id?.startsWith('ant_') ? 'bi-check-lg' : 'bi-x-lg'}`}></i>
                </div>
                <div className="item-text">
                  <span className="word">{w.word}</span>
                </div>
              </div>
            ))}
            {antonymBox.length === 0 && <div className="empty-msg">No words here</div>}
          </div>
        </div>
      </div>

      {/* 3. Action Buttons (Moved to Middle) */}
      <div className="action-buttons-row">
        <button className="btn-action primary-green" onClick={handlePlayAgainAction}>
          <i className="bi bi-trophy-fill"></i> Play Again
        </button>
        <button className="btn-action white-outline" onClick={handleShare}>
          <i className="bi bi-share-fill"></i> Share
        </button>
        <button className="btn-action white-outline" onClick={handleExitAction}>
          <i className="bi bi-box-arrow-right"></i> Exit
        </button>
      </div>

      {/* 4. Score Dashboard Section */}
      <div className="result-main-card" style={{ maxWidth: '100%', borderRadius: '12px', boxShadow: 'none' }}>
        <div className="result-header-green">
          <div className="header-left">
            <div className="trophy-icon-box">
              <i className="bi bi-trophy-fill"></i>
            </div>
            <div className="header-text">
              <span className="subtitle">
                {isSessionComplete ? 'SESSION COMPLETE' : 'CHALLENGE COMPLETE'}
              </span>
              <h1>Outstanding Performance!</h1>
            </div>
          </div>
        </div>

        <div className="result-body-grid">
          <div className="score-circle-panel">
            <div className="score-circle-wrapper">
              <svg className="score-svg" viewBox="0 0 160 160" width="100%" height="100%">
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
                <span className="score-num" style={{ color: '#000' }}>{animatedScore.toFixed(1)}</span>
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
                <span className="value">{propResult ? `${timeLeft}s` : formatTime(timeTaken)}</span>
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
                <span className="badge-pill light-green">{totalWords > 0 ? Math.round((accuracyNum / totalWords) * 100) : 0}%</span>
              </div>
              <div className="stat-main">
                <span className="stat-label">ACCURACY</span>
                <span className="stat-value">{accuracyNum}/{totalWords}</span>
                <div className="progress-bar-mini">
                  <div className="fill" style={{ width: `${totalWords > 0 ? (accuracyNum / totalWords) * 100 : 0}%` }}></div>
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
          </div>
        </div>
      </div>

    </div>
  );
};

export default SortonymResults;
