import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/landing.module.css";
import timelineImg1 from "../assets/image (1).png";
import timelineImg2 from "../assets/image (2).png";
import timelineImg3 from "../assets/Screenshot 2026-02-16 142738.png";

// --- THE MOBILE-STYLE SCROLLING FEED COMPONENT ---
const MobileAppTimeline = () => {
  // We duplicate the list to ensure the infinite scroll loop is seamless
  const feedItems = [
    { id: 1, user: "Prateek Kumar", tag: "Tambola Winners", date: "04-Feb-2026", type: "tambola" },
    { id: 2, user: "Riya Aggarwal", tag: "Yoga Enthusiasts", date: "05-Feb-2026", type: "activity" },
    { id: 3, user: "Santu Sahoo", tag: "Marathon Runners", date: "06-Feb-2026", type: "tambola" },
    // Duplicates for looping
    { id: 4, user: "Prateek Kumar", tag: "Tambola Winners", date: "04-Feb-2026", type: "tambola" },
    { id: 5, user: "Riya Aggarwal", tag: "Yoga Enthusiasts", date: "05-Feb-2026", type: "activity" },
    { id: 6, user: "Santu Sahoo", tag: "Marathon Runners", date: "06-Feb-2026", type: "tambola" },
  ];

  const timelineImages = [timelineImg1, timelineImg2, timelineImg3];

  return (
    <div className={styles.mobileTimelineWrapper}>
      <div className={styles.scrollWindow}>
        <div className={styles.scrollTrack}>
          {feedItems.map((post, index) => (
            <div key={index} className={styles.miniPostCard}>
              <div className={styles.miniPostHeader}>
                <div className={styles.miniUserAvatar}>👤</div>
                <div className={styles.miniUserMeta}>
                  <p className={styles.miniUserName}>{post.user}</p>
                  <p className={styles.miniUserTag}>{post.tag}</p>
                  <p className={styles.miniPostDate}>{post.date}</p>
                </div>
              </div>
              
              <div className={styles.miniPostMedia}>
                <img
                  src={timelineImages[index % timelineImages.length]}
                  alt="Timeline"
                  className={styles.miniPostImage}
                />
                <div className={styles.tambolaBadge}>TAMBOLA</div>
              </div>

              <div className={styles.miniPostActions}>
                <span>😊 1 Shab#</span>
                <span>💬 0</span>
                <span>📤 Share</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
export default function Home() {
  const navigate = useNavigate();
  const handleStart = () => navigate("/explore");

  useEffect(() => {
    const prevBodyOverflowY = document.body.style.overflowY;
    const prevHtmlOverflowY = document.documentElement.style.overflowY;

    document.body.style.overflowY = 'auto';
    document.documentElement.style.overflowY = 'auto';

    return () => {
      document.body.style.overflowY = prevBodyOverflowY;
      document.documentElement.style.overflowY = prevHtmlOverflowY;
    };
  }, []);

  return (
    <div className={styles.pageBackground}>
      <div className={styles.masterGrid}>
        <aside className={styles.leftSide}>
          <MobileAppTimeline />
        </aside>
        <main className={styles.rightContent}>
          {/* Hero Section - Full Width */}
          <section className={styles.heroSection}>
            <div className={styles.heroOverlay}></div>
            <div className={styles.heroContainer}>
              {/* <div className={styles.heroBadge}>Welcome to LifeCykul</div> */}
              <h1 className={styles.heroTitle}>
                Employee Engagement.  Reimagined!
              </h1>
              <p className={styles.heroSubtitle}>
                Connecting <span className={styles.heroHighlight}>Employees</span> 
                <span className={styles.heroHighlight}></span> through
                <br />
                100+ Activities Millions of Engagements
              </p>
              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <span className={styles.statNumber}>100+</span>
                  <span className={styles.statLabel}>Activities</span>
                </div>
                <div className={styles.heroStatDivider}></div>
                <div className={styles.heroStat}>
                  <span className={styles.statNumber}>30+</span>
                  <span className={styles.statLabel}>Categories</span>
                </div>
                <div className={styles.heroStatDivider}></div>
                <div className={styles.heroStat}>
                  <span className={styles.statNumber}>10k+</span>
                  <span className={styles.statLabel}>Happy Users</span>
                </div>
              </div>
              <button className={styles.heroBtn} onClick={handleStart}>
                Get Started Now
                <span className={styles.btnArrow}>➜</span>
              </button>
            </div>
          </section>

      
          {/* Engagement Section - Alternating Layout */}
          <section className={styles.engagementSection}>
            <div className={styles.sectionContainer}>
              <div className={styles.contentGrid}>
                <div className={styles.contentLeft}>
                 
                  <h2 className={styles.sectionTitle}>
                    Transform Your Workplace with Employee Engagement
                  </h2>
                  <p className={styles.sectionDesc}>
                    LifeCykul helps hundreds of organizations boost productivity, retention
                    and satisfaction through data-driven employee engagement strategies
                  </p>
                 
                </div>
                <div className={styles.contentRight}>
                  <div className={`${styles.imageWrapper} ${styles.engagementImageWrapper}`}>
                    <img
                      src="https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Slide1.jpg"
                      alt="Employee Engagement"
                      className={`${styles.contentImage} ${styles.engagementImage}`}
                    />
             
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Digital Section - Alternating Layout (Reverse) */}
          <section className={styles.digitalSection}>
            <div className={styles.sectionContainer}>
              <div className={`${styles.contentGrid} ${styles.gridReverse}`}>
                <div className={styles.contentLeft}>
                  <div className={`${styles.imageWrapper} ${styles.digitalImageWrapper}`}>
                    <img
                      src="https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Slide2.jpg"
                      alt="Digital Activities"
                      className={`${styles.contentImage} ${styles.digitalImage}`}
                    />
                   
                  </div>
                </div>
                <div className={styles.contentRight}>
                  <span className={styles.sectionTag}>Digital Platform</span>
                  <h2 className={styles.sectionTitle}>
                    100+ Activities, 30+ Categories
                  </h2>
                  <p className={styles.sectionDesc}>
                    From fitness challenges to cultural events, we offer a diverse range
                    of activities that cater to every interest and age group
                  </p>
                
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
        
        </main>
      </div>
    </div>
  );
}