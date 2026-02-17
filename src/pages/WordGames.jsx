import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';

const WordGames = () => {
  const navigate = useNavigate();

  const wordGames = [
    {
      name: 'Word Grid',
      description: 'Play the Word Grid game',
      image: 'https://img.icons8.com/color/96/000000/word.png',
      link: '/wordgrid'
    },
    {
      name: 'Sortonym',
      description: 'Play the Sortonym game',
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40',
      link: ''
    },
    {
      name: 'Odd One Out',
      description: 'Find the odd one out',
      image: 'https://img.icons8.com/color/96/000000/question-mark.png',
      link: ''
    },
    {
      name: 'Magrana',
      description: 'Play the Magrana game',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
      link: '#'
    }
  ];

  const handleWordGameClick = (wordGame) => {
    if (wordGame.name === 'Word Grid') {
      navigate('/wordgrid');
    } else if (wordGame.name === 'Odd One Out') {
      navigate('/odd-one-out');
    } else if (wordGame.name === 'Sortonym') {
      navigate('/Sortonymhome');
    } else if (wordGame.link && wordGame.link !== '#') {
      window.open(wordGame.link, '_blank');
    } else {
      navigate(`/coming-soon/${wordGame.name.toLowerCase().replace(/\s+/g, '-')}`);
    }
  };

  const handleBackToGamifiedLearning = () => {
    navigate('/gamified-learning');
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Word Games</h1>
        <p className={styles.subtitle}>Challenge your vocabulary and language skills</p>
      </div>

      <div className={styles.backButtonWrapper}>
        {/* <button
          className={styles.gameButton}
          onClick={handleBackToGamifiedLearning}
        >
          ← Back to Gamified Learning
        </button> */}
      </div>

      <div className={styles.gamesGrid}>
        {wordGames.map((wordGame) => (
          <div key={wordGame.name} className={styles.gameCard}>
            <img src={wordGame.image} alt={wordGame.name} className={styles.gameImage} />
            <h3 className={styles.gameTitle}>{wordGame.name}</h3>
            <p className={styles.gameDescription}>{wordGame.description}</p>
            <button
              className={styles.gameButton}
              onClick={() => handleWordGameClick(wordGame)}
            >
              Explore
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WordGames;
