import { useNavigate } from "react-router-dom";
import styles from "../styles/landing.module.css";

const HeroSection = ({ onStart }) => (
    <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
            <h1 className={styles.heroTitle}>LifeCykul</h1>
            <p className={styles.heroSubtitle}>
                360° Digital Engagement Platform
                <br /><br />
                Employees | Students | Families | Individuals
                <br /><br />
                100+ Activities, 30+ Categories
            </p>
            <button className={styles.heroBtn} onClick={onStart}>
                Get Started Now
            </button>
        </div>
    </section>
);

const EngagementSection = () => (
    <section className={styles.engagementSection}>
        <div className={styles.engagementContainer}>
            <div className={styles.engagementGrid}>
                <div className={styles.engagementImageWrapper}>
                    <img
                        src="https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Slide1.jpg"
                        alt="Productivity"
                        className={styles.engagementImg}
                    />
                </div>
                <div className={styles.engagementContent}>
                    <h2 className={styles.engagementTitle}>
                        Transform Your workplace with Employee Engagement
                    </h2>
                    <p className={styles.engagementDesc}>
                        LifeCykul helps hundreds of organizations boost productivity, retention
                        and satisfaction through data driven employee engagement strategies
                    </p>
                </div>
            </div>
        </div>
    </section>
);


const DigitalSection = () => (
    <section className={styles.digitalSection}>
        <div className={styles.digitalContainer}>
            <div className={styles.digitalGrid}>
                <div className={styles.digitalText}>
                    <h2 className={styles.digitalTitle}>
                        <span className={styles.digitalStat}>100+</span> Activities,
                        <span className={styles.digitalStat}> 30+</span> Categories
                    </h2>
                </div>
                <div className={styles.digitalImageWrapper}>
                    <img
                        src="https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Slide2.jpg"
                        alt="Activities"
                        className={styles.digitalImg}
                    />
                </div>
            </div>
        </div>
    </section>
);



export default function Home() {
    const navigate = useNavigate();
    const handleStart = () => navigate("/categories");

    return (
        <div className={styles.pageWrapper}>
            <HeroSection onStart={handleStart} />
            <EngagementSection />
            <DigitalSection />
        </div>
    );
}