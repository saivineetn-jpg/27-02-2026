
import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';
const quizImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Quiz.jpg";
const wordGamesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Word_Games.jpg";
const avLessonsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/AV_Lessons.jpg";
const pollsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Polls.jpg";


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
      navigate('/word-games');
      return;
    }
    // For all other games, redirect to coming soon
    navigate(`/word-games/coming-soon/${game.name.toLowerCase().replace(/\s+/g, '-')}`);
    return;
  };


  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Gamified Learning</h1>
        <p className={styles.subtitle}>Enhance your skills through interactive games</p>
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

export default GamifiedLearning;
