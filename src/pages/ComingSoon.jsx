import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from '../styles/ComingSoon.module.css';

export default function ComingSoon() {
    const { featureName } = useParams();
    const navigate = useNavigate();

    return (
        <div className={styles.comingSoonSection}>
            <div className={styles.contentWrapper}>
                <div className={styles.rocket}>🚀</div>
                <h1 className={styles.title}>Coming Soon!</h1>
                {featureName && (
                    <div className={styles.featureName}>
                        {featureName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </div>
                )}
                <p className={styles.description}>
                    We're working hard to bring you this feature. Stay tuned for updates!
                </p>
                <button
                    className={styles.backButton}
                    onClick={() => navigate(-1)}
                >
                    <span className={styles.arrow}>←</span> Back
                </button>
            </div>
        </div>
    );
}
