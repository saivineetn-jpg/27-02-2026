import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';

const Engagement = () => {
  const navigate = useNavigate();

  const activities = [
    {
      name: 'Brain Bites',
      description: 'Quick mental challenges and puzzles',
      image: 'https://img.icons8.com/color/96/000000/brain.png',
      // status: 'coming-soon'
    },
    {
      name: 'Arts/Crafts',
      description: 'Express your creativity through art',
      image: 'https://img.icons8.com/color/96/000000/paint-palette.png',
      // status: 'coming-soon'
    },
    {
      name: 'Sports',
      description: 'Virtual sports and fitness activities',
      image: 'https://img.icons8.com/color/96/000000/soccer-ball.png',
      // status: 'coming-soon'
    },
    {
      name: 'Wellness',
      description: 'Activities for mental and physical well-being',
      image: 'https://img.icons8.com/color/96/000000/lotus-position.png',
      // status: 'coming-soon'
    }
  ];

  const handleActivityClick = (activity) => {
    navigate(`/coming-soon/${activity.name.toLowerCase().replace(' ', '-')}`);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Engagement</h1>
        <p className={styles.subtitle}>Connect and grow through engaging activities</p>
      </div>

      <div className={styles.gamesgrid}>
        {activities.map((activity) => (
          <div key={activity.name} className={styles.gameCard}>
            <img src={activity.image} alt={activity.name} className={styles.gameImage} />
            <h3 className={styles.gameTitle}>{activity.name}</h3>
            <p className={styles.gameDescription}>{activity.description}</p>
            <button className={styles.gameButton} onClick={() => handleActivityClick(activity)}>
              Explore
            </button>
            {activity.status === 'coming-soon' && (
              <span className={styles.comingSoonBadge}>Coming Soon</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Engagement;
