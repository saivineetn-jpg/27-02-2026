import React from 'react';
import '../../styles/quiz/WinRecordPanel.css';

export default function WinRecordPanel({ playerStats }) {
  const stats = playerStats || {
    totalMatches: 0,
    wins: 0,
    winRate: '0%',
    recentMatches: [
      {
        id: 1,
        tournament: 'ZdotAPPS Quiz Tournament ICC T20 WC',
        round: 'Round 1: Logic & Speed',
        score: 0,
        leaderboardPosition: '--',
        status: 'upcoming'
      }
    ]
  };

  const recentMatches = stats.recentMatches || [];

  return (
    <aside className="win-record-panel">
      <div className="win-record-header">
        <h2 className="win-record-title">Win Record</h2>
      </div>

      <div className="recent-matches">
        <div className="matches-list">
          {recentMatches.length > 0 ? (
            recentMatches.map((match) => (
              <div key={match.id} className="match-item">
                <div className="match-header">
                  <div className="match-tournament">{match.tournament}</div>
                  <div className={`match-status status-${match.status}`}>
                    {match.status.toUpperCase()}
                  </div>
                </div>
                <div className="match-round">{match.round}</div>
                <div className="match-details">
                  <div className="detail-item">
                    <span className="detail-label">Score:</span>
                    <span className="detail-value">{match.score}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Leaderboard:</span>
                    <span className="detail-value">#{match.leaderboardPosition}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-matches">
              <p>No recent matches yet</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
