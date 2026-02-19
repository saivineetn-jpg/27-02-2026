import React from "react";
import styles from "../styles/About.module.css";

const About = () => {
  return (
    <div className={styles.aboutPage}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.container}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              LifeCykul
            </h1>
            <p className={styles.heroDescription}>
              A comprehensive digital employee engagement platform that helps
              organizations design, automate, and scale meaningful engagement 
              initiatives with near-zero effort.
            </p>
            <div className={styles.statsHighlight}>
              <div className={styles.stat}>
                <span className={styles.statNumber}>350+</span>
                <span className={styles.statLabel}>Companies</span>
              </div>
              <div className={styles.statDivider}></div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>250,000+</span>
                <span className={styles.statLabel}>Employees</span>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.heroWave}>
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Main Content */}
      <section className={styles.contentSection}>
        <div className={styles.container}>
          <div className={styles.contentGrid}>
            {/* Left Column - Main Description */}
            <div className={styles.mainContent}>
              <p className={styles.leadText}>
                Blending physical and digital experiences, the platform offers{" "}
                <span className={styles.highlight}>100+ activities</span> across 
                fitness, sports, wellness, learning, games, arts, and CSR.
              </p>
              
              <p className={styles.bodyText}>
                Enabling companies to run customized leagues, events, tournaments, 
                and R&R programs. With automated communication, rewards integration, 
                real-time analytics, and a powerful admin WorkBench, LifeCykul drives 
                consistent, high-quality engagement across geographies.
              </p>

              <div className={styles.impactBox}>
                <h2 className={styles.impactTitle}>Proven Impact</h2>
                <p className={styles.impactText}>
                  Proven across 350+ companies and 250,000+ employees, it delivers 
                  measurable impact—higher participation, stronger culture, and 
                  significant ROI—while transforming employee engagement into a 
                  strategic, data-driven advantage.
                </p>
              </div>
            </div>

            {/* Right Column - Activities Categories */}
            <div className={styles.activitiesSection}>
              <h3 className={styles.activitiesTitle}>100+ Activities Across</h3>
              <div className={styles.activitiesGrid}>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>🏃</span>
                  <span className={styles.activityName}>Fitness</span>
                </div>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>⚽</span>
                  <span className={styles.activityName}>Sports</span>
                </div>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>🧘</span>
                  <span className={styles.activityName}>Wellness</span>
                </div>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>📚</span>
                  <span className={styles.activityName}>Learning</span>
                </div>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>🎮</span>
                  <span className={styles.activityName}>Games</span>
                </div>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>🎨</span>
                  <span className={styles.activityName}>Arts</span>
                </div>
                <div className={styles.activityCard}>
                  <span className={styles.activityIcon}>🌍</span>
                  <span className={styles.activityName}>CSR</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className={styles.featuresSection}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Platform Capabilities</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🎯</div>
              <h3 className={styles.featureTitle}>Customized Programs</h3>
              <p className={styles.featureDescription}>
                Leagues, events, tournaments, and R&R programs tailored to your organization
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>⚡</div>
              <h3 className={styles.featureTitle}>Automated Communication</h3>
              <p className={styles.featureDescription}>
                Seamless notifications and updates across all engagement initiatives
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🏆</div>
              <h3 className={styles.featureTitle}>Rewards Integration</h3>
              <p className={styles.featureDescription}>
                Connected reward systems that recognize and motivate participation
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>📊</div>
              <h3 className={styles.featureTitle}>Real-time Analytics</h3>
              <p className={styles.featureDescription}>
                Live tracking and insights on engagement metrics and participation
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🛠️</div>
              <h3 className={styles.featureTitle}>Admin WorkBench</h3>
              <p className={styles.featureDescription}>
                Powerful tools to manage and scale engagement effortlessly
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🌐</div>
              <h3 className={styles.featureTitle}>Global Reach</h3>
              <p className={styles.featureDescription}>
                Consistent, high-quality engagement across all geographies
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={styles.statsBanner}>
        <div className={styles.container}>
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <div className={styles.statValue}>350+</div>
              <div className={styles.statDesc}>Companies</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statValue}>250K+</div>
              <div className={styles.statDesc}>Employees</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statValue}>100+</div>
              <div className={styles.statDesc}>Activities</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statValue}>Global</div>
              <div className={styles.statDesc}>Reach</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.container}>
          <div className={styles.ctaContent}>
            <h2 className={styles.ctaTitle}>
              Transform employee engagement into a strategic advantage
            </h2>
            <p className={styles.ctaDescription}>
              Join 350+ companies in creating meaningful workplace experiences
            </p>
            <button className={styles.ctaButton}>
              Get Started
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;