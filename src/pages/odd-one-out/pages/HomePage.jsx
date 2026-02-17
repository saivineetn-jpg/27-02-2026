import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { gameApi } from '../../odd-one-out/api/gameApi';
import { useAuth } from '../../odd-one-out/context/AuthContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { riderId } = useAuth();

  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load topics on mount
  useEffect(() => {
    const loadTopics = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await gameApi.listTopics();
        if (!data || !Array.isArray(data.topics)) {
          throw new Error('Backend returned invalid topics payload.');
        }
        setTopics(data.topics);
      } catch (e) {
        setError(e.message || 'Failed to load topics');
      } finally {
        setLoading(false);
      }
    };
    
    loadTopics();
  }, []);

  const chooseTopic = async (topic) => {
    try {
      setLoading(true);
      setError('');
      await gameApi.selectTopic({ riderId, topicCode: topic.code });
      setSelectedTopic(topic);
    } catch (e) {
      setError(e.message || 'Failed to select topic');
    } finally {
      setLoading(false);
    }
  };

  const handleReadyToPlay = async () => {
    if (!selectedTopic || !selectedDifficulty) {
      setError('Please select both a category and difficulty level');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await gameApi.startSession({ riderId, difficulty: selectedDifficulty });
      navigate('/game', { state: data });
    } catch (e) {
      setError(e.message || 'Failed to start session');
    } finally {
      setLoading(false);
    }
  };

  // Map topics to emojis
  const topicEmojis = {
    'animals': '🐾',
    'body_parts': '🫀',
    'countries': '🌍',
    'food': '🍕',
    'fruits': '🍎',
    'general': '🎯',
    'mixed': '🎲',
    'sports': '⚽',
    'technology': '💻',
    'vehicles': '🚗',
  };

  const colors = [
    '#00A63F',
    '#0E5F3A',
    '#009688',
    '#E6F4EE',
    '#F6F6F6',
    '#9CA3AF',
    '#53565A',
    '#000000',
  ];

  return (
    <>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-12">
            <div className="unified-game-setup-page">
              {/* Header */}
              <div className="game-setup-header">
                <h1 className="game-setup-title">Odd One Out</h1>
                <p className="game-setup-subtitle">Choose your category and difficulty to get started!</p>
              </div>

              {/* Error Message */}
              {error && <div className="setup-alert setup-alert-error mb-4">{error}</div>}

              {/* Three Column Layout */}
              <div className="game-setup-grid">
                
                {/* Column 1: How to Play - Left */}
                <div className="setup-column how-to-play-column">
                  <div className="column-header">
                    <h2 className="column-title">📖 How to Play</h2>
                  </div>
                  
                  <div className="game-setup-instructions">
                    <div className="instruction-step">
                      <div className="step-number">1</div>
                      <div className="step-content">
                        <strong>Find the Odd One Out</strong>
                        <p>Identify the item that doesn't belong in each group</p>
                      </div>
                    </div>

                    <div className="instruction-step">
                      <div className="step-number">2</div>
                      <div className="step-content">
                        <strong>Drag to Answer</strong>
                        <p>Drag the odd option from the blue box to the red box</p>
                      </div>
                    </div>

                    <div className="instruction-step">
                      <div className="step-number">3</div>
                      <div className="step-content">
                        <strong>Beat the Clock</strong>
                        <p>Answer all questions in 60 seconds to earn bonus points</p>
                      </div>
                    </div>

                    <div className="instruction-step">
                      <div className="step-number">4</div>
                      <div className="step-content">
                        <strong>Share & Compete</strong>
                        <p>Challenge friends and compete on the leaderboard</p>
                      </div>
                    </div>
                  </div>

                  {/* Pro Tips Section */}
                  <div className="pro-tips-section">
                    <div className="tips-header">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                      </svg>
                      <span>Pro Tips</span>
                    </div>
                    <div className="tips-content">
                      <div className="tip-item">
                        <span className="tip-icon">✓</span>
                        <p>Each correct answer gives you +2 points</p>
                      </div>
                      <div className="tip-item">
                        <span className="tip-icon">⚡</span>
                        <p>Save time! Every second left adds 0.1 bonus points</p>
                      </div>
                      <div className="tip-item">
                        <span className="tip-icon">🎯</span>
                        <p>Wrong answers deduct -2 points, so think carefully!</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2: Category Selection - Center */}
                <div className="setup-column category-column">
                  <div className="column-header">
                    <h2 className="column-title">🌍 Category</h2>
                    <span className="column-badge">REQUIRED</span>
                  </div>

                  {loading && topics.length === 0 ? (
                    <div className="text-center text-muted-2 py-4">Loading categories...</div>
                  ) : (
                    <div className="category-grid">
                      {topics.map((topic, index) => {
                        const topicColor = colors[index % colors.length];
                        const emoji = topicEmojis[topic.code] || '📚';

                        return (
                          <div
                            key={topic.code}
                            className={`category-card ${selectedTopic?.code === topic.code ? 'selected' : ''}`}
                            style={{ '--topic-color': topicColor }}
                            onClick={() => chooseTopic(topic)}
                            role="button"
                            tabIndex={0}
                          >
                            <div className="category-emoji">{emoji}</div>
                            <div className="category-label">{topic.name}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!topics.length && !loading && (
                    <div className="setup-alert setup-alert-warning mb-0">
                      No categories available. Please refresh the page.
                    </div>
                  )}
                </div>

                {/* Column 3: Difficulty Selection - Right */}
                <div className="setup-column difficulty-column">
                  <div className="column-header">
                    <h2 className="column-title">⭐ Difficulty</h2>
                    <span className="column-badge">REQUIRED</span>
                  </div>

                  <div className="difficulty-selection-vertical">
                    {/* Easy */}
                    <div 
                      className={`difficulty-choice easy ${selectedDifficulty === 'easy' ? 'active' : ''}`}
                      onClick={() => setSelectedDifficulty('easy')}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="difficulty-badge">🌱</div>
                      <div className="difficulty-details">
                        <strong>Easy</strong>
                        <span>Perfect for beginners</span>
                      </div>
                      <div className="radio-indicator"></div>
                    </div>

                    {/* Medium */}
                    <div 
                      className={`difficulty-choice medium ${selectedDifficulty === 'medium' ? 'active' : ''}`}
                      onClick={() => setSelectedDifficulty('medium')}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="difficulty-badge">⚡</div>
                      <div className="difficulty-details">
                        <strong>Medium</strong>
                        <span>Balanced challenge</span>
                      </div>
                      <div className="radio-indicator"></div>
                    </div>

                    {/* Hard */}
                    <div 
                      className={`difficulty-choice hard ${selectedDifficulty === 'hard' ? 'active' : ''}`}
                      onClick={() => setSelectedDifficulty('hard')}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="difficulty-badge">🔥</div>
                      <div className="difficulty-details">
                        <strong>Hard</strong>
                        <span>Test your skills</span>
                      </div>
                      <div className="radio-indicator"></div>
                    </div>
                  </div>

                  {/* Difficulty Info Box */}
                  <div className="difficulty-info-box">
                    <div className="info-box-header">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="16" x2="12" y2="12"></line>
                        <line x1="12" y1="8" x2="12.01" y2="8"></line>
                      </svg>
                      <span>Level Details</span>
                    </div>
                    <div className="info-stats-grid">
                      <div className="info-stat">
                        <div className="stat-value">{selectedDifficulty === 'easy' ? '10' : selectedDifficulty === 'medium' ? '15' : selectedDifficulty === 'hard' ? '20' : '10'}</div>
                        <div className="stat-label">Questions</div>
                      </div>
                      <div className="info-stat">
                        <div className="stat-value">{selectedDifficulty === 'easy' ? '90' : selectedDifficulty === 'medium' ? '75' : selectedDifficulty === 'hard' ? '60' : '90'}s</div>
                        <div className="stat-label">Time Limit</div>
                      </div>
                      <div className="info-stat">
                        <div className="stat-value">±2</div>
                        <div className="stat-label">Per Answer</div>
                      </div>
                    </div>

                    {/* Scoring System */}
                    <div className="scoring-system-box">
                      <div className="scoring-header">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                        </svg>
                        <span>Scoring System</span>
                      </div>
                      <div className="scoring-rules">
                        <div className="scoring-rule correct">
                          <span className="rule-icon">✓</span>
                          <div className="rule-details">
                            <strong>+2 Points</strong>
                            <span>Correct Answer</span>
                          </div>
                        </div>
                        <div className="scoring-rule wrong">
                          <span className="rule-icon">✗</span>
                          <div className="rule-details">
                            <strong>-2 Points</strong>
                            <span>Wrong Answer</span>
                          </div>
                        </div>
                        <div className="scoring-rule bonus">
                          <span className="rule-icon">⚡</span>
                          <div className="rule-details">
                            <strong>Time Bonus</strong>
                            <span>Seconds Left × 0.1</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {selectedDifficulty && (
                      <div className="difficulty-tip">
                        <span className="tip-icon-small">💡</span>
                        {selectedDifficulty === 'easy' && <p>Great for warming up and learning the game!</p>}
                        {selectedDifficulty === 'medium' && <p>Perfect balance of challenge and reward!</p>}
                        {selectedDifficulty === 'hard' && <p>Maximum questions and ultimate bragging rights!</p>}
                      </div>
                    )}
                  </div>

                  {/* Selected Info */}
                  {selectedTopic && selectedDifficulty && (
                    <div className="selection-summary">
                      <p><strong>Selected:</strong> {selectedTopic.name} • {selectedDifficulty.toUpperCase()}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Ready to Play Button */}
              <div className="game-setup-footer">
                <button 
                  className="btn-ready-to-play"
                  onClick={handleReadyToPlay}
                  disabled={loading || !selectedTopic || !selectedDifficulty}
                >
                  <span className="play-icon">▶</span>
                  Ready to Play
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
