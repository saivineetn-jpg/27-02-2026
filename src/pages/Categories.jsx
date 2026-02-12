import { useState } from 'react';
import styles from '../styles/Categories.module.css';

const Categories = () => {
  const [activeCategory, setActiveCategory] = useState('Gamified Learning');
  const [activeSubOption, setActiveSubOption] = useState(null);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const categories = {
    'Gamified Learning': ['Quiz', 'Brain Bites', 'AV Lessons', 'Polls'],
    'Process Games': ['Rankings', 'Incentives', 'Benefits', 'Clubs'],
    'Engagement': ['Games', 'Arts/Crafts', 'Sports', 'Wellness'],
    'Communication': ['Live Events', 'Life Stories', 'AV Messages', 'Feedback Polls'],
    'Rewards': ['Certificates', 'Merchandise', 'Vouchers', 'Cash']
  };

  const gamesOptions = {
    'Games': ['Sortonym', 'Word Grid']
  };

  const externalLinks = {
    'Sortonym': 'http://dev-sortonym.zdotapps.in/game',
    'Word Grid': 'http://dev-wordgrid.zdotapps.in/'
  };

  // Options that should show "Coming Soon"
  const comingSoonOptions = [
    'Quiz', 'Brain Bites', 'AV Lessons', 'Polls',
    'Rankings', 'Incentives', 'Benefits', 'Clubs',
    'Arts/Crafts', 'Sports', 'Wellness',
    'Live Events', 'Life Stories', 'AV Messages', 'Feedback Polls',
    'Certificates', 'Merchandise', 'Vouchers', 'Cash'
  ];

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    setActiveSubOption(null);
  };

  const handleOptionClick = (option) => {
    if (activeCategory === 'Engagement' && option === 'Games') {
      setActiveSubOption(option);
    } else if (externalLinks[option]) {
      window.open(externalLinks[option], '_blank');
    } else if (comingSoonOptions.includes(option)) {
      setShowComingSoon(true);
      setTimeout(() => setShowComingSoon(false), 2000);
    }
  };

  const getDisplayOptions = () => {
    if (activeSubOption) {
      return gamesOptions[activeSubOption] || [];
    }
    return categories[activeCategory] || [];
  };

  return (
    <div className={styles.categoriesContainer}>
      {/* Coming Soon Toast */}
      {showComingSoon && (
        <div className={styles.comingSoonToast}>
          <span className={styles.comingSoonText}>🚀 Coming Soon!</span>
        </div>
      )}
      
      <div className={styles.categoriesWrapper}>
        {/* Left Panel - Category Pills */}
        <div className={styles.leftPanel}>
          <h2 className={styles.panelTitle}>Categories</h2>
          <div className={styles.categoryPills}>
            {Object.keys(categories).map((category) => (
              <button
                key={category}
                className={`${styles.categoryPill} ${
                  activeCategory === category ? styles.active : ''
                }`}
                onClick={() => handleCategoryClick(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Right Panel - Options */}
        <div className={styles.rightPanel}>
          <h2 className={styles.panelTitle}>
            {activeSubOption || activeCategory}
          </h2>
          <div className={styles.optionsGrid}>
            {getDisplayOptions().map((option) => (
              <button
                key={option}
                className={`${styles.optionCard} ${
                  externalLinks[option] ? styles.clickable : ''
                }`}
                onClick={() => handleOptionClick(option)}
              >
                {option}
                {externalLinks[option] && (
                  <span className={styles.externalLinkIcon}>↗</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;