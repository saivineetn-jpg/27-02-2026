
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import styles from '../styles/CategoryPage.module.css';

const GamifiedLearning = () => {
  const navigate = useNavigate();

 const games = [
{
  name: 'Quiz',
  description: 'Test your knowledge with interactive quizzes',
  image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3',
}
,
  {
    name: 'Word Games',
    description: 'Challenge your vocabulary and language skills',
    image: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178',
  
  },
  {
    name: 'AV Lessons',
    description: 'Learn through audio-visual content',
    image: 'https://images.unsplash.com/photo-1588072432836-e10032774350',
  },
  {
    name: 'Polls',
    description: 'Participate in interactive polls',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71',
  }
];


  const wordGames = [
    {
      name: 'Word Grid',
      description: 'Play the Word Grid game',
      image: 'https://img.icons8.com/color/96/000000/word.png',
      link: 'http://dev-wordgrid.zdotapps.in/'
    },
{
  name: 'Sortonym',
  description: 'Play the Sortonym game',
  image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40',
  link: 'http://dev-sortonym.zdotapps.in/game'
}
,
    {
      name: 'Odd One Out',
      description: 'Find the odd one out',
      image: 'https://img.icons8.com/color/96/000000/question-mark.png',
      link: '#'
    },
{
  name: 'Magrana',
  description: 'Play the Magrana game',
  image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b',
  link: '#'
}

  ];



  const [showWordGames, setShowWordGames] = useState(false);

  const handleGameClick = (game) => {
    if (game.name === 'Word Games') {
      setShowWordGames(true);
      return;
    }
    // For all other games, redirect to coming soon
    navigate(`/coming-soon/${game.name.toLowerCase().replace(/\s+/g, '-')}`);
    return;
  };

const handleWordGameClick = (wordGame) => {
  if (wordGame.link && wordGame.link !== '#') {
    window.open(wordGame.link, '_blank');
  } else {
    navigate(`/coming-soon/${wordGame.name.toLowerCase().replace(/\s+/g, '-')}`);
  }
};


  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Gamified Learning</h1>
        <p className={styles.subtitle}>Enhance your skills through interactive games</p>
      </div>

      {!showWordGames ? (
        <div className={styles.gamesGrid}>
          {games.map((game) => (
            <div key={game.name} className={styles.gameCard}>
              <img src={game.image} alt={game.name} className={styles.gameImage} />
              <h3 className={styles.gameTitle}>{game.name}</h3>
              <p className={styles.gameDescription}>{game.description}</p>
              <button className={styles.gameButton} onClick={() => handleGameClick(game)}>
                Explore
              </button>
              {game.status === 'coming-soon' && (
                <span className={styles.comingSoonBadge}>Coming Soon</span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div>
        <div className={styles.backButtonWrapper}>
  {/* <button
    className={styles.gameButton}
    onClick={() => setShowWordGames(false)}
  >
    ← Back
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
      )}
    </div>
  );
};

export default GamifiedLearning;
