import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { gameApi } from '../../odd-one-out/api/gameApi';
import animalsImg from '../assets/animals.webp';
import body_partsImg from '../assets/body_parts.png';
import countriesImg from '../assets/countries.png';
import foodImg from '../assets/foods.avif';
import fruitsImg from '../assets/fruits.png';
import generalImg from '../assets/general.png';
import mixedImg from '../assets/mixed.png';
import sportsImg from '../assets/sports.avif';
import technologyImg from '../assets/technology.avif';
import vehiclesImg from '../assets/vehicles.avif';



function nowMs() {
  return Date.now();
}

// Category visual mapping with images
const categoryVisuals = {
  'animals': { emoji: '🐾', name: 'Animals', color: '#00A63F', secondaryColor: '#0E5F3A', image: animalsImg },
  'body_parts': { emoji: '🫀', name: 'Body Parts', color: '#009688', secondaryColor: '#00796B', image: body_partsImg },
  'countries': { emoji: '🌍', name: 'Countries', color: '#00A63F', secondaryColor: '#0E5F3A', image: countriesImg },
  'food': { emoji: '🍕', name: 'Food', color: '#009688', secondaryColor: '#00796B', image: foodImg },
  'fruits': { emoji: '🍎', name: 'Fruits', color: '#00A63F', secondaryColor: '#0E5F3A', image: fruitsImg },
  'general': { emoji: '🎯', name: 'General', color: '#009688', secondaryColor: '#00796B', image: generalImg },
  'mixed': { emoji: '🎲', name: 'Mixed', color: '#00A63F', secondaryColor: '#0E5F3A', image: mixedImg },
  'sports': { emoji: '⚽', name: 'Sports', color: '#009688', secondaryColor: '#00796B', image: sportsImg },
  'technology': { emoji: '💻', name: 'Technology', color: '#00A63F', secondaryColor: '#0E5F3A', image: technologyImg },
  'vehicles': { emoji: '🚗', name: 'Vehicles', color: '#009688', secondaryColor: '#00796B', image: vehiclesImg },
};

export default function GamePage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const initial = state;

  const [sessionId, setSessionId] = useState(initial?.session_id || '');
  const [level, setLevel] = useState(initial?.level || null);
  const [current, setCurrent] = useState(initial?.first_question || null);

  const [score, setScore] = useState(0);
  const [timerMs, setTimerMs] = useState(null);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [loadingNext, setLoadingNext] = useState(false);
  const [error, setError] = useState('');
  const [showStartModal, setShowStartModal] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const questionStartRef = useRef(nowMs());
  const endingRef = useRef(false);

  const totalQuestions = level?.question_count || 0;
  
  // Get category info from level or topic_code
  const categoryCode = level?.topic_code || level?.topic || 'general';
  const categoryInfo = categoryVisuals[categoryCode] || categoryVisuals['general'];

  const isReady = Boolean(sessionId && level && current);

  useEffect(() => {
    if (!level) return;
    const secs = Number(level.time_limit_seconds);
    if (!Number.isFinite(secs) || secs <= 0) {
      setError('Backend returned invalid time_limit_seconds for this level.');
      return;
    }
    setTimerMs(secs * 1000);
  }, [level]);

  useEffect(() => {
    if (!isReady) return;
    if (timerMs === null) return;
    if (!gameStarted) return; // Don't start timer until game is started

    const id = setInterval(() => {
      setTimerMs((prev) => {
        // Pause timer if game is paused OR if answer is selected/revealed
        if (paused || selected || reveal) return prev;
        const next = prev - 250;
        if (next <= 0) {
          clearInterval(id);
          endSession('timeout');
          return 0;
        }
        return next;
      });
    }, 250);

    return () => clearInterval(id);
  }, [isReady, paused, timerMs, gameStarted, selected, reveal]);

  const timeRemainingSeconds = useMemo(
    () => (timerMs === null ? 0 : Math.ceil(timerMs / 1000)),
    [timerMs]
  );

  const gotoNext = async () => {
    setSelected(null);
    setReveal(null);
    setPaused(false);

    let next = null;
    try {
      setLoadingNext(true);
      const data = await gameApi.getNextQuestion({ sessionId });
      next = data?.question || null;
    } catch (e) {
      setError(e.message || 'Failed to load next question');
      return;
    } finally {
      setLoadingNext(false);
    }

    if (!next) {
      endSession('completed');
      return;
    }

    setCurrent(next);
    setCurrentQuestionIndex((prev) => prev + 1);
    questionStartRef.current = nowMs();
  };

  const onTimeout = async () => {
    if (!isReady) return;
    if (paused) return;

    setSelected(null);

    const timeTakenMs = Math.max(0, nowMs() - questionStartRef.current);

    try {
      const resp = await gameApi.submitAnswer({
        sessionId,
        sessionQuestionId: current.session_question_id,
        optionId: null,
        timeTakenMs,
      });
      setReveal(resp);
      setTimeout(() => gotoNext(), 1200);
    } catch (e) {
      setError(e.message || 'Failed to submit answer');
    }
  };

  const pick = async (optionId) => {
    if (!isReady) return;
    if (paused) return;
    if (selected) return;

    setSelected(optionId);

    const timeTakenMs = Math.max(0, nowMs() - questionStartRef.current);

    try {
      const resp = await gameApi.submitAnswer({
        sessionId,
        sessionQuestionId: current.session_question_id,
        optionId,
        timeTakenMs,
      });

      setReveal(resp);
      setScore((prev) => prev + (resp.points_awarded || 0));

      setTimeout(() => gotoNext(), 1200);
    } catch (e) {
      setError(e.message || 'Failed to submit answer');
      setSelected(null);
    }
  };

  const endSession = async (endReason) => {
    if (endingRef.current) return;
    endingRef.current = true;
    try {
      const data = await gameApi.endSession({ sessionId, endReason });
      navigate('../scorecard', { state: data, replace: true });
    } catch (e) {
      setError(e.message || 'Failed to end session');
      endingRef.current = false;
    }
  };

  if (!initial) {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10">
            <div className="app-overlay p-4 p-md-5">
              <div className="mb-3">Game not started. Please go back to Home.</div>
              <button className="btn btn-primary" onClick={() => navigate('/')}
              >
                Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-page-wrapper">
      {/* Start Modal */}
      {showStartModal && (
        <>
          <div className="game-start-modal-overlay" onClick={() => {
            setShowStartModal(false);
            setGameStarted(true);
          }}></div>
          <div className="game-start-modal">
            <div className="start-modal-content">
              <div className="start-modal-icon">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <h3 className="start-modal-title">Ready to Play?</h3>
              <p className="start-modal-subtitle">Find the odd one out as fast as you can!</p>
              <button 
                className="btn-start-game"
                onClick={() => {
                  setShowStartModal(false);
                  setGameStarted(true);
                }}
              >
                <span className="btn-start-text">Start Game</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Pause Modal */}
      {paused && gameStarted && !selected && (
        <>
          <div className="game-pause-modal-overlay"></div>
          <div className="game-pause-modal">
            <div className="pause-modal-icon">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
              </svg>
            </div>
            <h3 className="pause-modal-title">Game Paused</h3>
            <p className="pause-modal-subtitle">Take a break! Choose an option below.</p>
            <div className="pause-modal-buttons">
              <button 
                className="btn-resume-game"
                onClick={(e) => {
                  e.stopPropagation();
                  setPaused(false);
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Resume</span>
              </button>
              <button 
                className="btn-restart-game"
                onClick={async (e) => {
                  e.stopPropagation();
                  // End current session and go back to home to start fresh
                  try {
                    await gameApi.endSession({ sessionId, endReason: 'user_restart' });
                  } catch (err) {
                    console.error('Error ending session:', err);
                  }
                  // Navigate to home to start a new game
                  navigate('/', { replace: true });
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10"></polyline>
                  <polyline points="1 20 1 14 7 14"></polyline>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                </svg>
                <span>Restart</span>
              </button>
              <button 
                className="btn-exit-game"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/');
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                <span>Exit to Home</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Game Container */}
      <div className="game-page-container">
        {/* Game Header */}
        <div className="game-top-bar">
          <button 
            className="btn-pause-game" 
            onClick={() => {
              if (!selected && !reveal) {
                setPaused(!paused);
              }
            }} 
            aria-label="Pause game"
          >
            {paused ? (
              <svg className="pause-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            ) : (
              <svg className="pause-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
              </svg>
            )}
          </button>
          
          <div className="game-timer-display">
            <div className="timer-circle">
              <svg className="timer-ring" viewBox="0 0 100 100">
                <circle 
                  className="timer-ring-background" 
                  cx="50" 
                  cy="50" 
                  r="45"
                />
                <circle 
                  className="timer-ring-progress" 
                  cx="50" 
                  cy="50" 
                  r="45"
                  style={{
                    strokeDasharray: `${2 * Math.PI * 45}`,
                    strokeDashoffset: `${2 * Math.PI * 45 * (1 - (timerMs || 0) / (level?.time_limit_seconds * 1000 || 1))}`
                  }}
                />
              </svg>
              <div className="timervalue">
                {String(Math.floor(timeRemainingSeconds / 60)).padStart(2, '0')}:{String(timeRemainingSeconds % 60).padStart(2, '0')}
              </div>
            </div>
          </div>
          
          <div className="game-score-badge">
            <svg className="score-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            <div className="score-details">
              <div className="score-label">Score</div>
              <div className="score-value-orange">{score}</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="question-progress-wrapper">
          <div className="question-progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
            >
              <div className="progress-shimmer"></div>
            </div>
          </div>
          <div className="question-counter">
            <span className="counter-current">{currentQuestionIndex + 1}</span>
            <span className="counter-separator">/</span>
            <span className="counter-total">{totalQuestions}</span>
          </div>
        </div>

        {error && (
          <div className="game-error-message">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Question Prompt Header - Horizontal Card */}
        <div className="question-prompt-header">
          <div className="prompt-header-card">
            <div className="prompt-text">
              Find the <span className="prompt-highlight">odd one out</span>
            </div>
          </div>
        </div>

        {/* Question Card and Answer Options - Two Column Layout */}
        {current && (
          <div className="gamecontent">
            {/* Left Column - Question Card */}
            <div 
              className="question-prompt-card"
              style={{
                '--category-color': categoryInfo.color,
                '--category-secondary': categoryInfo.secondaryColor
              }}
            >
              {/* Category Image Background */}
              <div className="prompt-card-image-bg">
                <img 
                  src={categoryInfo.image} 
                  alt={categoryInfo.name}
                  className="category-image-full"
                  loading="eager"
                />
                <div className="category-image-overlay"></div>
              </div>

              {/* Card Content Overlay */}
              <div className="prompt-card-content">
                {/* Category Badge */}
                <div className="category-badge-game">
                  <span className="category-emoji-game">{categoryInfo.emoji}</span>
                  <span className="category-name-game">{categoryInfo.name}</span>
                </div>
                
                <p className="prompt-subtitle">
                  Analyze the options carefully and select the one that doesn't belong in the group.
                </p>
              </div>
            </div>

            {/* Right Column - Answer Options */}
            <div className="answer-options-card">
              <div className="answer-options-header">
                <h3 className="answer-options-title">Options</h3>
                <div className="answer-options-hint">
                  Choose the item that does not belong.
                </div>
              </div>
              <div className="answer-options-list">
                {Array.isArray(current.options) ? current.options.map((opt, index) => {
                  const isSelected = selected === opt.option_id;
                  const isCorrect = reveal?.correct_option_id === opt.option_id;
                  const isWrongSelected = Boolean(isSelected && reveal && !reveal.is_correct);

                  let cls = 'answer-pill';
                  if (isSelected && !reveal) {
                    cls += ' selected-answer';
                  }
                  if (reveal) {
                    if (isCorrect) {
                      cls += ' correct-answer';
                    } else if (isWrongSelected) {
                      cls += ' wrong-answer';
                    }
                  }

                  return (
                    <button 
                      key={opt.option_id}
                      className={cls}
                      disabled={paused || Boolean(selected)}
                      onClick={() => pick(opt.option_id)}
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                      <span className="answer-text">{opt.value}</span>
                      <span className="answer-indicator">
                        {reveal && isCorrect && (
                          <span className="answer-check">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                          </span>
                        )}
                        {reveal && isWrongSelected && (
                          <span className="answer-cross">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </span>
                        )}
                        {!reveal && !isSelected && (
                          <span className="answer-radio">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10"></circle>
                            </svg>
                          </span>
                        )}
                      </span>
                    </button>
                  );
                }) : (
                  <div className="game-error-message">
                    <span className="error-icon">⚠️</span>
                    <span>Backend returned invalid question options.</span>
                  </div>
                )}
              </div>
            </div>

            {loadingNext && (
              <div className="loading-next-question">
                <div className="loading-spinner"></div>
                <div className="loading-text">Loading next question...</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
