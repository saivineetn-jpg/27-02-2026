import { useNavigate } from 'react-router-dom';
import styles from '../styles/Categories.module.css';
import gamifiedImg from '../assets/Gamified_Learning.jpg';
import processImg from '../assets/Process_Games.jpg';
import engagementImg from '../assets/Engagement.jpg';
import communicationImg from '../assets/Communication.jpg';
import rewardsImg from '../assets/Rewards.jpg';




const Categories = () => {
  const navigate = useNavigate();

  const categories = [
    {
      name: 'Gamified Learning',
      description: 'Enhance skills through interactive games',
      route: '/gamified-learning',
      image: gamifiedImg
    },
    {
      name: 'Process Games',
      description: 'Engage in structured activities',
      route: '/process-games',
      image: processImg
    },
    {
      name: 'Engagement',
      description: 'Connect through engaging activities',
      route: '/engagement',
      image: engagementImg
    },
    {
      name: 'Communication',
      description: 'Communicate through various channels',
      route: '/communication',
      image: communicationImg
    },
    {
      name: 'Rewards',
      description: 'Earn and redeem exciting rewards',
      route: '/rewards',
      image: rewardsImg
    }
  ];

  const handleCategoryClick = (route) => {
    navigate(route);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Choose Your Journey</h1>
        <p className={styles.subtitle}>Select a category to start exploring</p>
      </div>
      <div className={styles.gamesGrid}>
        {categories.map((category) => (
          <div key={category.name} className={styles.gameCard}>
            <div className={styles.leftImage}>
              <div className={styles.imageContainer}>
                <img
                  src={category.image}
                  alt={category.name}
                  className={styles.gameImage}
                />

              </div>
            </div>
            <div className={styles.rightContent}>
              <h3 className={styles.gameTitle}>{category.name}</h3>
              <p className={styles.gameDescription}>{category.description}</p>
              <button className={styles.gameButton} onClick={() => handleCategoryClick(category.route)}>
                Explore
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
