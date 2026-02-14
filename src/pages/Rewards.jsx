import { useNavigate } from 'react-router-dom';
import styles from '../styles/CategoryPage.module.css';

const Rewards = () => {
  const navigate = useNavigate();

  const rewardTypes = [
    {
      name: 'Certificates',
      description: 'Earn achievement certificates',
      image: 'https://img.icons8.com/color/96/000000/certificate.png',
      // status: 'coming-soon'
    },
    {
      name: 'Merchandise',
      description: 'Redeem points for exclusive merchandise',
      image: 'https://img.icons8.com/color/96/000000/shopping-bag.png',
      // status: 'coming-soon'
    },
    {
      name: 'Vouchers',
      description: 'Get vouchers for various services',
      image: 'https://img.icons8.com/color/96/000000/voucher.png',
      // status: 'coming-soon'
    },
    {
      name: 'Cash',
      description: 'Earn cash rewards',
      image: 'https://img.icons8.com/color/96/000000/money-bag.png',
      // status: 'coming-soon'
    }
  ];

  const handleRewardClick = (reward) => {
    navigate(`/coming-soon/${reward.name.toLowerCase().replace(' ', '-')}`);
  };

  return (
    <div className={styles.categoryPageContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Rewards</h1>
        <p className={styles.subtitle}>Earn and redeem exciting rewards</p>
      </div>

      <div className={styles.gamesGrid}>
        {rewardTypes.map((reward) => (
          <div key={reward.name} className={styles.gameCard}>
            <img src={reward.image} alt={reward.name} className={styles.gameImage} />
            <h3 className={styles.gameTitle}>{reward.name}</h3>
            <p className={styles.gameDescription}>{reward.description}</p>
            <button className={styles.gameButton} onClick={() => handleRewardClick(reward)}>
              Explore
            </button>
            {reward.status === 'coming-soon' && (
              <span className={styles.comingSoonBadge}>Coming Soon</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Rewards;
