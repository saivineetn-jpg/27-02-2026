import { useLocation, useNavigate } from 'react-router-dom';

function formatTime(ms) {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export default function ScorecardPage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const data = state;

  const required = [
    'score',
    'accuracy',
    'time_bonus',
    'finished_in_ms',
    'best_score',
    'correct_count',
    'wrong_count',
    'timeout_count',
  ];
  const missing = required.filter((k) => data && data[k] === undefined);
  if (data && missing.length) {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10">
            <div className="app-overlay p-4 p-md-5">
              <div className="setup-alert setup-alert-error mb-0">
                Backend returned incomplete score payload: {missing.join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10">
            <div className="app-overlay p-4 p-md-5">
              <div className="mb-3">No score data found.</div>
              <button className="btn-scorecard-home" onClick={() => navigate('/')}>
                Go Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const onHome = () => navigate('/');

  const onPlayAgain = () => {
    navigate('/', { replace: true });
  };

  const generateShareText = () => {
    return `🎯 LifeCykul Quiz Complete!\n\n` +
      `🏆 Score: ${data.score}\n` +
      `📊 Accuracy: ${Math.round(data.accuracy)}%\n` +
      `✅ Correct: ${data.correct_count}\n` +
      `❌ Wrong: ${data.wrong_count}\n` +
      `⏱️ Completed in: ${formatTime(data.finished_in_ms)}\n` +
      `⭐ Best Score: ${data.best_score}\n\n` +
      `Can you beat my score? 🚴`;
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(generateShareText());
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent('Check out my LifeCykul Quiz Score!');
    const body = encodeURIComponent(generateShareText());
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleCopyLink = async () => {
    const text = generateShareText();
    try {
      await navigator.clipboard.writeText(text);
      alert('Score copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Failed to copy to clipboard');
    }
  };

  const getPerformanceInsight = () => {
    const accuracy = Math.round(data.accuracy);
    if (accuracy >= 90) {
      return {
        icon: '🎯',
        message: `Outstanding performance! You answered ${accuracy}% correctly. You're a true cycling expert!`
      };
    } else if (accuracy >= 75) {
      return {
        icon: '⭐',
        message: `Great work! ${accuracy}% accuracy shows solid understanding. Keep riding to perfection!`
      };
    } else if (accuracy >= 60) {
      return {
        icon: '💪',
        message: `Good effort with ${accuracy}% accuracy. A few more rides and you'll be unstoppable!`
      };
    } else {
      return {
        icon: '🚴',
        message: `${accuracy}% is a good start! Keep practicing and you'll improve with every ride.`
      };
    }
  };

  const performanceInsight = getPerformanceInsight();

  return (
    <div className="scorecard-page-wrapper">
      <div className="scorecard-container">
        <div className="scorecard-card">
          {/* Header */}
          <div className="scorecard-header">
            <h1 className="scorecard-title">
              <span className="title-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </span> Game Complete!
            </h1>
          </div>

          {/* Primary Stats */}
          <div className="scorecard-primary-stats">
            <div className="primary-stat-card">
              <div className="stat-label">FINAL SCORE</div>
              <div className="stat-value stat-value-purple">{data.score}</div>
            </div>
            <div className="primary-stat-card">
              <div className="stat-label">ACCURACY</div>
              <div className="stat-value stat-value-purple">{Math.round(data.accuracy)}%</div>
            </div>
          </div>

          {/* Secondary Stats */}
          <div className="scorecard-secondary-stats">
            <div className="secondary-stat-card">
              <div className="stat-icon-wrapper stat-icon-green">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <div className="stat-details">
                <div className="stat-mini-label">Time Bonus</div>
                <div className="stat-mini-label-sub">Finished in {formatTime(data.finished_in_ms)}</div>
                <div className="stat-mini-value stat-green">+{data.time_bonus}</div>
              </div>
            </div>

            <div className="secondary-stat-card">
              <div className="stat-icon-wrapper stat-icon-orange">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
              </div>
              <div className="stat-details">
                <div className="stat-mini-label">Best Score</div>
                <div className="stat-mini-value stat-orange">{data.best_score}</div>
              </div>
            </div>
          </div>

          {/* Mini Stats Row */}
          <div className="scorecard-mini-stats">
            <div className="mini-stat-item">
              <div className="mini-stat-label">Correct</div>
              <div className="mini-stat-value mini-stat-green">{data.correct_count}</div>
            </div>
            <div className="mini-stat-item">
              <div className="mini-stat-label">Wrong</div>
              <div className="mini-stat-value mini-stat-red">{data.wrong_count}</div>
            </div>
            <div className="mini-stat-item">
              <div className="mini-stat-label">Timeout</div>
              <div className="mini-stat-value mini-stat-yellow">{data.timeout_count}</div>
            </div>
          </div>

          {/* Performance Insight */}
          <div className="scorecard-insight">
            <div className="insight-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
              </svg>
              Performance Insight
            </div>
            <div className="insight-message">
              <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>{performanceInsight.icon}</span>
              {performanceInsight.message}
            </div>
          </div>

          {/* Share Section */}
          <div className="scorecard-share">
            <div className="share-label">Share Your Score</div>
            <div className="share-buttons">
              <button className="btn-share btn-share-whatsapp" onClick={handleWhatsAppShare}>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                WhatsApp
              </button>
              <button className="btn-share btn-share-email" onClick={handleEmailShare}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                Email
              </button>
              <button className="btn-share btn-share-copy" onClick={handleCopyLink}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                Copy
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="scorecard-actions">
            <button className="btn-scorecard-play-again" onClick={onPlayAgain}>
              Play Again
            </button>
            <button className="btn-scorecard-home" onClick={onHome}>
              Home
            </button>
          </div>

          {/* Rider ID */}
          {data.rider_id && (
            <div className="scorecard-rider">
              Rider: {data.rider_id}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
