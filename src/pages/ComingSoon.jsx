import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styles from '../styles/ComingSoon.module.css';

const ComingSoon = () => {
  const navigate = useNavigate();
  const { featureName } = useParams();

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

  const formattedFeatureName = featureName
    ? featureName
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    : "Feature";

  return (
    <section className={styles.comingSoonSection}>
      <div className={styles.contentWrapper}>


        <h1 className={styles.title}>Coming Soon</h1>

        <p className={styles.featureName}>{formattedFeatureName}</p>

        <button
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          ← Back to Categories
        </button>
      </div>
    </section>
  );
};

export default ComingSoon;
