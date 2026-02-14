import { useNavigate } from 'react-router-dom';
import styles from '../styles/Categories.module.css';

const Categories = () => {
<<<<<<< HEAD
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
=======
  const navigate = useNavigate();

const categories = [
  {
    name: 'Gamified Learning',
    description: 'Enhance skills through interactive games',
    route: '/gamified-learning'
  },
  {
    name: 'Process Games',
    description: 'Engage in structured activities',
    route: '/process-games'
  },
  {
    name: 'Engagement',
    description: 'Connect through engaging activities',
    route: '/engagement'
  },
  {
    name: 'Communication',
    description: 'Communicate through various channels',
    route: '/communication'
  },
  {
    name: 'Rewards',
    description: 'Earn and redeem exciting rewards',
    route: '/rewards'
  }
];


  const handleCategoryClick = (route) => {
    navigate(route);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Choose Your Journey</h1>
        <p className={styles.subtitle}>Select a category to start exploring</p>
      </div>
      <div className={styles.gamesGrid}>
        {categories.map((category) => (
          <div key={category.name} className={styles.gameCard}>
            <h3 className={styles.gameTitle}>{category.name}</h3>
            <p className={styles.gameDescription}>{category.description}</p>
            <button className={styles.gameButton} onClick={() => handleCategoryClick(category.route)}>
              Explore
            </button>
          </div>
>>>>>>> 5ef31c4 (categories page changes)
        ))}
      </div>
    </div>
  );
};

export default Categories;
