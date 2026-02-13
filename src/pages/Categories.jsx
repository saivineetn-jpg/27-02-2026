import { useState } from 'react';
import styles from '../styles/Categories.module.css';

const Categories = () => {
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [showWordGamesModal, setShowWordGamesModal] = useState(false);

  const categoryGroups = [
    {
      name: 'Gamified Learning',
      color: 'blue',
      options: ['Quiz', 'Word Games', 'AV Lessons', 'Polls']
    },
    {
      name: 'Process Games',
      color: 'pink',
      options: ['Rankings', 'Incentives', 'Benefits', 'Clubs']
    },
    {
      name: 'Engagement',
      color: 'purple',
      options: ['Brain Bites', 'Arts/Crafts', 'Sports', 'Wellness']
    },
    {
      name: 'Communication',
      color: 'green',
      options: ['Live Events', 'Life Stories', 'AV Messages', 'Feedback Polls']
    },
    {
      name: 'Rewards',
      color: 'yellow',
      options: ['Certificates', 'Merchandise', 'Vouchers', 'Cash']
    }
  ];

  const externalLinks = {
    'Sortonym': 'http://dev-sortonym.zdotapps.in/home',
    'Word Grid': 'http://dev-wordgrid.zdotapps.in/'
  };

  const handleOptionClick = (option) => {
    if (option === 'Word Games') {
      setShowWordGamesModal(true);
      return;
    }

    if (externalLinks[option]) {
      window.open(externalLinks[option], '_blank');
    } else {
      setShowComingSoon(true);
    }
  };

  const handleWordGamesPillClick = (pill) => {
    if (pill === 'Sortonym') {
      window.open('http://dev-sortonym.zdotapps.in/home', '_blank');
    } else if (pill === 'Word Grid') {
      window.open('http://dev-wordgrid.zdotapps.in/', '_blank');
    }
    setShowWordGamesModal(false);
  };

  return (
    <div className={styles.categoriesContainer}>

      {/* Coming Soon Modal */}
      {showComingSoon && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowComingSoon(false)}
        >
          <div
            className={styles.modalBox}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className={styles.modalTitle}>🚀 Coming Soon</h2>
            <p className={styles.modalText}>
              This feature is currently under development.
            </p>

            <button
              className={styles.modalButton}
              onClick={() => setShowComingSoon(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Word Games Modal */}
      {showWordGamesModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowWordGamesModal(false)}
        >
          <div
            className={styles.modalBox}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className={styles.modalTitle}>Word Games</h2>

            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
              <button
                className={`${styles.optionPill} ${styles.colorblue}`}
                onClick={() => handleWordGamesPillClick('Sortonym')}
              >
                Sortonym
              </button>

              <button
                className={`${styles.optionPill} ${styles.colorblue}`}
                onClick={() => handleWordGamesPillClick('Word Grid')}
              >
                Word Grid
              </button>
            </div>

            <button
              className={styles.modalButton}
              style={{ marginTop: '2rem' }}
              onClick={() => setShowWordGamesModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className={styles.categoriesWrapper}>
        {categoryGroups.map((group) => (
          <div
            key={group.name}
            className={`${styles.categoryRow} ${styles[`group${group.color}`]}`}
          >
            <button
              className={`${styles.categoryPill} ${styles[`color${group.color}`]}`}
            >
              {group.name}
            </button>

            <div className={styles.subOptionsContainer}>
              {group.options.map((option) => (
                <button
                  key={option}
                  className={`${styles.optionPill} ${styles[`color${group.color}`]}`}
                  onClick={() => handleOptionClick(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
