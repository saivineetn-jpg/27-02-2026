import React, { useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, Users, ArrowRight } from 'lucide-react';
// import Header from '../components/Header/Header';
import styles from '../styles/Explore.module.css';

const Explore = () => {
  const navigate = useNavigate()
  const scalingRef = useRef(null)

  useLayoutEffect(() => {
    const handleScaling = () => {
      const element = scalingRef.current
      if (!element) return

      if (window.innerWidth <= 1024) {
        element.style.transform = 'none';
        element.style.zoom = '1';
        element.style.width = '100%';
        document.body.style.overflow = 'auto';
        return;
      }

      element.style.transform = 'none';
      element.style.zoom = '1';

      const designWidth = 1440; 
      const designHeight = 850; 
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const headerOffset = 100;
      
      const scaleX = viewportWidth / designWidth;
      const scaleY = (viewportHeight - headerOffset) / designHeight;
      const finalScale = Math.min(scaleX, scaleY, 1); 

      if ('zoom' in document.body.style) {
        element.style.zoom = String(finalScale)
      } else {
        element.style.transform = `scale(${finalScale})`
        element.style.transformOrigin = 'center center'
      }
      document.body.style.overflow = 'hidden'; 
    };

    window.addEventListener('resize', handleScaling);
    handleScaling();
    return () => {
      window.removeEventListener('resize', handleScaling)
      document.body.style.overflow = 'auto'
    }
  }, [])

  return (
    <div className={styles.exploreContainer}>
      <main className={styles.exploreMainViewport}>
        <div className={styles.exploreScalingWrapper} ref={scalingRef}>
          <div className={styles.exploreInnerContent}>
            
            <div className={styles.exploreSplitGrid}>
              
              {/* SECTION 1: MANAGER */}
              <div className={styles.exploreSection}>
                <h2 className={styles.sectionLabel}>
                  <span className={styles.labelHighlight}>
                    Want to create exciting engagement experiences for your teams?
                  </span>
                </h2>
                <div 
                  className={styles.heroCard} 
                  onClick={() => console.log('Manager path')}
                >
                  <div className={styles.cardImageWrapper}>
                    <img 
                      src="https://www.easysourceindia.com/wp-content/uploads/2022/05/top-10-qualities-for-a-successful-team-leader.jpg" 
                      alt="Corporate Leadership" 
                      className={styles.heroImage}
                    />
                    {/* <div className={styles.floatingBadge}>
                      <Users size="1.5rem" />
                    </div> */}
                  </div>
                  <div className={styles.cardInfo}>
                    <h3 className={styles.heroHeading}>For Managers</h3>
                    <p className={styles.heroText}>
                      Empower your workforce. Design, launch, and monitor engagement 
                      strategies for HR Leads and Team Managers.
                    </p>
                    <button className={styles.heroActionBtn}>
                      Try This Now <ArrowRight size="1.2rem" />
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION 2: PLAYER */}
              <div className={styles.exploreSection}>
                <h2 className={styles.sectionLabel}>
                  <span className={styles.labelHighlight}>
                    Caution: Highly engaging activities inside!
                  </span>
                </h2>
                <div 
                  className={styles.heroCard} 
                  onClick={() => navigate('/categories')}
                >
                  <div className={styles.cardImageWrapper}>
                    <img 
                      src="https://images.unsplash.com/photo-1552581234-26160f608093?auto=format&fit=crop&q=80&w=1200" 
                      alt="Professional Growth" 
                      className={styles.heroImage}
                    />
                    {/* <div className={styles.floatingBadge} style={{backgroundColor: '#00a63f'}}>
                      <Rocket size="1.5rem" />
                    </div> */}
                  </div>
                  <div className={styles.cardInfo}>
                    <h3 className={styles.heroHeading}>For Players</h3>
                    <p className={styles.heroText}>
                      Ignite your potential. Participate in enriching, fun, and 
                      educational activities designed for your career journey.
                    </p>
                    <button className={styles.heroActionBtn}>
                      Try This Now <ArrowRight size="1.2rem" />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Explore
