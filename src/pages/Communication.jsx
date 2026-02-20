import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';

const liveeventsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Live_Events.jpg";
const lifestoriesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Life_Stories.jpg";
const messagesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/AV_Messages.jpg";
const feedbackpollsImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Feedback_Polls.jpg";


const Communication = () => {
  const navigate = useNavigate();

  const activities = [
    {
      name: 'Live Events',
      description: 'Participate in real-time events and webinars',
      image: liveeventsImg
      // status: 'coming-soon'
    },
    {
      name: 'Life Stories',
      description: 'Share and discover inspiring stories',
      image: lifestoriesImg
      // status: 'coming-soon'
    },
    {
      name: 'AV Messages',
      description: 'Audio-visual communication experiences',
      image: messagesImg
      // status: 'coming-soon'
    },
    {
      name: 'Feedback Polls',
      description: 'Share your opinions through polls',
      image: feedbackpollsImg
      // status: 'coming-soon'
    }
  ];

  const handleActivityClick = (activity) => {
    navigate(`/word-games/coming-soon/${activity.name.toLowerCase().replace(' ', '-')}`);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Communication</h1>
        <p className={styles.subtitle}>Connect and communicate through various channels</p>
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

export default Communication;
