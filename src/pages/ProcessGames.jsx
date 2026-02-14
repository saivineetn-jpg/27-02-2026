import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';

const ProcessGames = () => {
  const navigate = useNavigate();

  const games = [
  {
    name: 'Rankings',
    description: 'Compete and climb the leaderboards',
    image: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'
  },
  {
    name: 'Incentives',
    description: 'Earn rewards for your achievements',
    image: 'https://cdn-icons-png.flaticon.com/512/2331/2331970.png'
  },
  {
    name: 'Benefits',
    description: 'Unlock exclusive benefits',
    image: 'https://cdn-icons-png.flaticon.com/512/3523/3523887.png'
  },
  {
    name: 'Clubs',
    description: 'Join communities and clubs',
    image: 'https://cdn-icons-png.flaticon.com/512/921/921347.png'
  }
];


  const handleGameClick = (game) => {
    // Example: navigate or perform action
    navigate(`/coming-soon/${game.name.toLowerCase().replace(' ', '-')}`);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Process Games</h1>
        <p className={styles.subtitle}>Engage in structured activities and competitions</p>
      </div>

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
    </div>
  );
};

export default ProcessGames;
