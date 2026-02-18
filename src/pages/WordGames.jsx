import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';


const WordGames = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const prevBodyOverflowY = document.body.style.overflowY;
    const prevHtmlOverflowY = document.documentElement.style.overflowY;

    document.body.style.overflowY = 'auto';
    document.documentElement.style.overflowY = 'auto';

    return () => {
      document.body.style.overflowY = prevBodyOverflowY;
      document.documentElement.style.overflowY = prevHtmlOverflowY;
    };
  }, []);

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
      link: '/magrana'
    },
        {
      name: 'Bulls and Bears',
      description: 'Play the Bulls and Bears game',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
      link: '/bull_and_bears_home'
    },
        {
      name: 'Hangman',
      description: 'Play the Hangman game',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
      link: '#'
    },    {
      name: 'Crossword',
      description: 'Play the Crossword game',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
      link: '#'
    },       {
      name: 'Yell and Spell',
      description: 'Play the Yell and Spell game',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
      link: '#'
    },
        {
      name: 'Tambola',
      description: 'Play the Tambola game',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
      link: '#'
    },    {
      name: 'Word Search',
      description: 'Play the Word Search game',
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
    } else if (wordGame.name === 'Bulls and Bears') {
      navigate('/bull_and_bears_home');
    } else if (wordGame.link && wordGame.link !== '#') {
      if (wordGame.link.startsWith('/')) {
        navigate(wordGame.link);
      } else {
        window.open(wordGame.link, '_blank');
      }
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
