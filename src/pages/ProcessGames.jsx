import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';
const rankingsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Rankings.jpg";
const incentivesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Incentives.jpg";
const benefitsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Benefits.jpg";
const clubsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Clubs.jpg";


const ProcessGames = () => {
  const navigate = useNavigate();

  const games = [
  {
    name: 'Rankings',
    description: 'Compete and climb the leaderboards',
    image: rankingsImg
  },
  {
    name: 'Incentives',
    description: 'Earn rewards for your achievements',
    image: incentivesImg
  },
  {
    name: 'Benefits',
    description: 'Unlock exclusive benefits',
    image: benefitsImg
  },
  {
    name: 'Clubs',
    description: 'Join communities and clubs',
    image: clubsImg
  }
];


  const handleGameClick = (game) => {
    // Example: navigate or perform action
    navigate(`/word-games/coming-soon/${game.name.toLowerCase().replace(' ', '-')}`);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Process Games</h1>
        <p className={styles.subtitle}>Engage in structured activities and competitions</p>
      </div>

      <div className={styles.gamesgrid}>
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
