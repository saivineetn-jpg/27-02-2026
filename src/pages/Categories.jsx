import { useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/Categories.module.css';

// Asset Imports
import gamifiedImg from '../assets/Gamified_Learning (2).jpg';
import fitnessImg from '../assets/Fitness&Wellness.jpg';
import sportsImg from '../assets/Sports_Games.jpg';
import townhallsImg from '../assets/Townhalls&Meetups.jpg';
import communityImg from '../assets/Community_Service.jpg';
import artImg from '../assets/Art&Culture.jpg';
import hobbiesImg from '../assets/Hobbies.jpg';
import recreationImg from '../assets/RecreationforTeams.jpg';
import internalImg from '../assets/Internal_Communication.jpg';
import professionalImg from '../assets/ProfessionalNetworking.jpg';




const Categories = () => {
  const navigate = useNavigate();
  const scalingRef = useRef(null);

  useLayoutEffect(() => {
    const handleScaling = () => {
      const element = scalingRef.current;
      if (!element) return;

      // Reset styles for calculation
      element.style.transform = 'none';
      element.style.zoom = '1';

      // 1. Set Design Constants (The "Perfect" layout dimensions)
      const designWidth = 1850; 
      const designHeight = 880; 
      const headerOffset = 90; // Fixed space for your header

      // 2. Get current Viewport dimensions
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // 3. Calculate Scale Factor based on both Width and Height
      const scaleX = viewportWidth / designWidth;
      const scaleY = (viewportHeight - headerOffset) / designHeight;
      
      // Use the smaller of the two to ensure no cropping
      const finalScale = Math.min(scaleX, scaleY);

      // 4. Apply Scaling
      if ('zoom' in document.body.style) {
        element.style.zoom = finalScale;
      } else {
        // Fallback for Firefox
        element.style.transform = `scale(${finalScale})`;
        element.style.transformOrigin = 'top center';
      }

      // Lock scroll to maintain the "One-View" experience
      document.body.style.overflow = 'hidden';
    };

    window.addEventListener('resize', handleScaling);
    handleScaling();

    return () => {
      window.removeEventListener('resize', handleScaling);
      document.body.style.overflow = 'auto';
    };
  }, []);

  const categories = [
    { name: 'Gamified Learning', description: 'Enhance skills through interactive games', route: '/gamified-learning', image: gamifiedImg },
    { name: 'Fitness & Wellness', description: 'Transformations - for mind & for body', route: '/fitness', image: fitnessImg },
    { name: 'Sports & Games', description: 'Sporty on field; sporty at work', route: '/sports', image: sportsImg },
    { name: 'Townhalls & Meetups', description: 'Bonding needs effort – group effort!', route: '/townhalls', image: townhallsImg },
    { name: 'Community Service', description: 'Finding purpose - in service of others!', route: '/community', image: communityImg },
    { name: 'Art & Culture', description: 'The inner talent - Find, nurture, & grow!', route: '/art', image: artImg },
    { name: 'Hobbies & Pursuits', description: 'Ignite the passion; Boost the serotonin!', route: '/hobbies', image: hobbiesImg },
    { name: 'Team Recreations', description: 'Have fun! Play together; Work together!', route: '/recreation', image: recreationImg },
    { name: 'Internal Communication', description: 'Vibe, share, unite! Link up; Level up!', route: '/internal', image: internalImg },
    { name: 'Professional Networking', description: 'Network is “net-worth” Help them build it!', route: '/networking', image: professionalImg }
  ];

  return (
    <div className={styles.categoryPageContainer}>
      <div ref={scalingRef} className={styles.scalingWrapper}>
        <div className={styles.header}>
          <h1 className={styles.title}>Choose Your Journey</h1>
          <p className={styles.subtitle}>Select a category to start exploring</p>
        </div>
        
        <div className={styles.gamesGrid}>
          {categories.map((category) => (
            <div key={category.name} className={styles.gameCard}>
              <div className={styles.leftImage}>
                <img src={category.image} alt={category.name} className={styles.gameImage} />
              </div>
              <div className={styles.rightContent}>
                <h3 className={styles.gameTitle}>{category.name}</h3>
                <p className={styles.gameDescription}>{category.description}</p>
                <button className={styles.gameButton} onClick={() => navigate(category.route)}>
                  Explore
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


export default Categories;
