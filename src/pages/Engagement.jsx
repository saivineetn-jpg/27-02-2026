import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';
const brainbitesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Brain_Bites.jpg";
const craftsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Crafts.jpg";
const sportsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Sports.jpg";
const wellnessImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Wellness.jpg";


const Engagement = () => {
  const navigate = useNavigate();

  const activities = [
    {
      name: 'Brain Bites',
      description: 'Quick mental challenges and puzzles',
      image: brainbitesImg
      // status: 'coming-soon'
    },
    {
      name: 'Arts/Crafts',
      description: 'Express your creativity through art',
      image: craftsImg
      // status: 'coming-soon'
    },
    {
      name: 'Sports',
      description: 'Virtual sports and fitness activities',
      image: sportsImg
      // status: 'coming-soon'
    },
    {
      name: 'Wellness',
      description: 'Activities for mental and physical well-being',
      image: wellnessImg
      // status: 'coming-soon'
    }
  ];

  const handleActivityClick = (activity) => {
    navigate(`/word-games/coming-soon/${activity.name.toLowerCase().replace(' ', '-')}`);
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
