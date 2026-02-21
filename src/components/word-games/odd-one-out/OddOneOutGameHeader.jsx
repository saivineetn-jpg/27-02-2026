import styles from '../../../styles/word-games/odd-one-out/OddOneOutGameHeader.module.css'

export default function OddOneOutGameHeader({ level, round, set, totalScore, isGuestMode }) {
  return (
    <div className={styles.gameHeader}>
      <div className={styles.headerContent}>
        <div className={styles.gameInfo}>
          {isGuestMode ? (
            <div className={styles.guestBadge}>
              <span className={styles.guestIcon}>🎮</span>
              <span>Guest Mode</span>
            </div>
          ) : (
            <>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Level</span>
                <span className={styles.infoValue}>{level || 1}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Round</span>
                <span className={styles.infoValue}>{round || 1}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Set</span>
                <span className={styles.infoValue}>{set || 1}</span>
              </div>
            </>
          )}
        </div>
        {!isGuestMode && (
          <div className={styles.totalScore}>
            <span className={styles.scoreLabel}>Total Score</span>
            <span className={styles.scoreValue}>{totalScore || 0}</span>
          </div>
        )}
      </div>
    </div>
  )
}
