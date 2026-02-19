import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';

const wordgridImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Word_Grid.jpg";
const sortonymImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/sortonym.jpg";
const oddoneoutImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/oddoneout.jpg";
const magranaImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/magrana.jpg";
const bulls_bearsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/bulls_bears.jpg";
const hangmanImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/hangman.jpg";
const crosswordImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/crossword.jpg";
const yell_spellImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/yell_spell.jpg";
// const tambolaImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/tambola.jpg";
// const word_searchImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Word_search.jpg";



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
      image: wordgridImg,
      link: '/wordgames/wordgrid'
    },
    {
      name: 'Sortonym',
      description: 'Play the Sortonym game',
      image: sortonymImg,
      link: ''
    },
    {
      name: 'Odd One Out',
      description: 'Find the odd one out',
      image: oddoneoutImg,
      link: ''
    },
    {
      name: 'Magrana',
      description: 'Play the Magrana game',
      image: magranaImg,
      link: '/wordgames/magrana'
    },
        {
      name: 'Bulls and Bears',
      description: 'Play the Bulls and Bears game',
      image: bulls_bearsImg,
      link: '/wordgames/bull_and_bears_home'
    },
        {
      name: 'Hangman',
      description: 'Play the Hangman game',
      image: hangmanImg,
      link: '#'
    },    {
      name: 'Crossword',
      description: 'Play the Crossword game',
      image: crosswordImg,
      link: '#'
    },       {
      name: 'Yell and Spell',
      description: 'Play the Yell and Spell game',
      image: yell_spellImg,
      link: '#'
    }
    //     {
    //   name: 'Tambola',
    //   description: 'Play the Tambola game',
    //   image: tambolaImg,
    //   link: '#'
    // },    {
    //   name: 'Word Search',
    //   description: 'Play the Word Search game',
    //   image: word_searchImg,
    //   link: '#'
    // }
  ];

  const handleWordGameClick = (wordGame) => {
    if (wordGame.name === 'Word Grid') {
      navigate('/wordgames/wordgrid');
    } else if (wordGame.name === 'Odd One Out') {
      navigate('/wordgames/odd-one-out');
    } else if (wordGame.name === 'Sortonym') {
      navigate('/wordgames/Sortonymhome');
    } else if (wordGame.name === 'Bulls and Bears') {
      navigate('/wordgames/bull_and_bears_home');
    } else if (wordGame.link && wordGame.link !== '#') {
      if (wordGame.link.startsWith('/')) {
        navigate(wordGame.link);
      } else {
        window.open(wordGame.link, '_blank');
      }
    } else {
      navigate(`/wordgames/coming-soon/${wordGame.name.toLowerCase().replace(/\s+/g, '-')}`);
    }
  };

  const handleBackToGamifiedLearning = () => {
    navigate('/gamified-learning');
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.headerline}>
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
          <div key={wordGame.name} className={styles.gamecard}>
            <img src={wordGame.image} alt={wordGame.name} className={styles.GameImage} />
            <h3 className={styles.gametitle}>{wordGame.name}</h3>
            <p className={styles.gamedescription}>{wordGame.description}</p>
            <button
              className={styles.gamebutton}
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
