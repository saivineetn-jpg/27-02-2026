import { useNavigate } from 'react-router-dom';
import styles from '../styles/Categories.module.css';


const Categories = () => {
  const navigate = useNavigate();

  const categories = [
    {
      name: 'Gamified Learning',
      description: 'Enhance skills through interactive games',
      route: '/gamified-learning',
      image: '🏆'
    },
    {
      name: 'Process Games',
      description: 'Engage in structured activities',
      route: '/process-games',
      image: '🎮'
    },
    {
      name: 'Engagement',
      description: 'Connect through engaging activities',
      route: '/engagement',
      image: '🤝'
    },
    {
      name: 'Communication',
      description: 'Communicate through various channels',
      route: '/communication',
      image: '💬'
    },
    {
      name: 'Rewards',
      description: 'Earn and redeem exciting rewards',
      route: '/rewards',
      image: '🎁'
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
                <span className={styles.gameImage}>{category.image}</span>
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
