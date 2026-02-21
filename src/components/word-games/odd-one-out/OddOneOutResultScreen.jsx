import { useState, useEffect } from 'react'
import styles from '../../../styles/word-games/odd-one-out/OddOneOutResultScreen.module.css'

export default function OddOneOutResultScreen({ playerData, sessionData, onContinue, onRestart }) {
  const [showAnimation, setShowAnimation] = useState(false)
  const isPassed = sessionData?.passed === true
  const nextType = sessionData?.type === 'round' ? 'ROUND' : 'SET'

  useEffect(() => {
    setTimeout(() => setShowAnimation(true), 200)
  }, [])

  return (
    <div className={styles.resultScreenWrapper}>
      <div className={styles.resultScreenBackground}>
        <div className={`${styles.resultScreenContainer} ${showAnimation ? styles.animate : ''}`}>
          
          {/* Passed Badge */}
          {isPassed && (
            <div className={styles.promotedBadge}>
              <span className={styles.badgeEmoji}>🎉</span>
              <h1>GREAT JOB!</h1>
              <p>Excellent performance!</p>
            </div>
          )}

          {/* Failed Badge */}
          {!isPassed && (
            <div className={styles.failedBadge}>
              <span className={styles.badgeEmoji}>💪</span>
              <h1>TRY AGAIN</h1>
              <p>Keep practicing!</p>
            </div>
          )}

          {/* Score Card */}
          <div className={styles.resultCard}>
            <div className={styles.scoreGrid}>
              <div className={styles.scoreItem}>
                <div className={styles.scoreLabel}>Set Score</div>
                <div className={styles.scoreValue}>{sessionData?.set_score}</div>
              </div>

              <div className={styles.scoreItem}>
                <div className={styles.scoreLabel}>Round Score</div>
                <div className={styles.scoreValue}>{sessionData?.round_score}</div>
              </div>

              <div className={styles.scoreItem}>
                <div className={styles.scoreLabel}>Session Score</div>
                <div className={styles.scoreValue}>{sessionData?.session_score}</div>
              </div>

              <div className={`${styles.scoreItem} ${styles.highlight}`}>
                <div className={styles.scoreLabel}>Total Score</div>
                <div className={`${styles.scoreValue} ${styles.total}`}>{sessionData?.total_score}</div>
              </div>
            </div>

            {/* Stats */}
            <div className={styles.resultStats}>
              <div className={styles.stat}>
                <span className={styles.statIcon}>📊</span>
                <span className={styles.statText}>Next Round: {sessionData?.next_round || playerData?.round}</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statIcon}>📍</span>
                <span className={styles.statText}>Next Set: {sessionData?.next_set || 1}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={styles.resultActions}>
            <button 
              onClick={onContinue}
              className={styles.btnPrimary}
            >
              {isPassed ? `NEXT ${nextType}` : `RETRY ${nextType}`}
            </button>
            <button 
              onClick={onRestart}
              className={styles.btnOutline}
            >
              {isPassed ? 'EXIT' : 'RESTART GAME'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
