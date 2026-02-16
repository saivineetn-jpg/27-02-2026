
import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';
import quizImg from '../assets/Quiz.jpg';
import wordGamesImg from '../assets/Word_Games.jpg';
import avLessonsImg from '../assets/AV_Lessons.jpg';
import pollsImg from '../assets/Polls.jpg';

const GamifiedLearning = () => {
  const navigate = useNavigate();

 const games = [
{
  name: 'Quiz',
  description: 'Test your knowledge with interactive quizzes',
  image: quizImg
}
,
  {
    name: 'Word Games',
    description: 'Challenge your vocabulary and language skills',
    image: wordGamesImg
  
  },
  {
    name: 'AV Lessons',
    description: 'Learn through audio-visual content',
    image: avLessonsImg
  },
  {
    name: 'Polls',
    description: 'Participate in interactive polls',
    image: pollsImg
  }
];


  const handleGameClick = (game) => {
    if (game.name === 'Word Games') {
      navigate('/wordgames');
      return;
    }
    // For all other games, redirect to coming soon
    navigate(`/coming-soon/${game.name.toLowerCase().replace(/\s+/g, '-')}`);
    return;
  };


  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Gamified Learning</h1>
        <p className={styles.subtitle}>Enhance your skills through interactive games</p>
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

export default GamifiedLearning;
