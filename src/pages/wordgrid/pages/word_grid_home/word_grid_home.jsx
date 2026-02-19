import { useEffect, useMemo, useState } from "react";
import styles from "./word_grid_home.module.css";
import { getHome } from "../../api/api";

export default function Home({ onStart, identity }) {
  const [bestScores, setBestScores] = useState(null);

  const sideImageUrl = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Word_Games.jpg";

  const start = () => {
    onStart?.();
  };

  useEffect(() => {
    let alive = true;
    const run = async () => {
      const rider_id = identity?.rider_id;
      const which_app = identity?.which_app;
      if (!rider_id || !which_app) {
        if (alive) setBestScores(null);
        return;
      }

      try {
        const payload = await getHome({ rider_id, which_app });
        if (!alive) return;
        const best = payload?.best_score?.best ?? null;
        if (!best) {
          setBestScores(null);
          return;
        }
        setBestScores({
          best_score: Number(best.best_score || 0),
          level: Number(best.level || 0),
        });
      } catch {
        if (alive) setBestScores(null);
      }
    };
    run();
    return () => {
      alive = false;
    };
  }, [identity?.rider_id, identity?.which_app]);

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <div className={styles.title}>WordGrid Challenge</div>
          {/* <div className={styles.underline} /> */}
        </div>
        <button className={styles.themeBtn} type="button" aria-label="theme">
          ☾
        </button>
      </div>

      <div className={styles.mainGrid}>
        <div className={styles.sideImageWrap}>
          <img src={sideImageUrl} alt="WordGrid" className={styles.sideImage} />
        </div>
        <div className={styles.cardsWrap}>
          <div className="container">
            <div className="row g-3 justify-content-center">
              <div className="col-12 col-sm-6">
                <button type="button" className={`${styles.cardBtn} ${styles.cardPrimary}`} onClick={start}>
                  <div className={styles.cardIcon}>▶</div>
                  <div className={styles.cardTitle}>Let's Play</div>
                  <div className={styles.cardSub}>Start challenge</div>
                </button>
              </div>

              <div className="col-12 col-sm-6">
                <div className={styles.cardMuted}>
                  <div className={styles.cardIcon}>⌘</div>
                  <div className={styles.cardTitle}>Leaderboards</div>
                  <div className={styles.cardSub}>Top players</div>
                </div>
              </div>

         

              <div className="col-12 col-sm-6 ">
                <div className={styles.cardMuted}>
                  <div className={styles.cardIcon}>✉</div>
                  <div className={styles.cardTitle}>Invite</div>
                  <div className={styles.cardSub}>Share with others</div>
                </div>
              </div>
                   <div className="col-12 col-sm-6">
                <div className={styles.cardMuted}>
                  <div className={styles.cardIcon}>👥</div>
                  <div className={styles.cardTitle}>Follow Buddies</div>
                  <div className={styles.cardSub}>Connect with friends</div>
                </div>
              </div>

              {/* <div className="col-12 col-sm-6 col-lg-4">
                <div className={styles.cardMuted}>
                  <div className={styles.cardIcon}>⤴</div>
                  <div className={styles.cardTitle}>Go Social</div>
                  <div className={styles.cardSub}>Community</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-4">
                <div className={styles.cardMuted}>
                  <div className={styles.cardIcon}>★</div>
                  <div className={styles.cardTitle}>Star Performers</div>
                  <div className={styles.cardSub}>Weekly best</div>
                </div>
              </div> */}

              {/* <div className="col-12 col-sm-6 col-lg-4">
                <div className={styles.cardMuted}>
                  <div className={styles.cardIcon}>?</div>
                  <div className={styles.cardTitle}>Quick Help</div>
                  <div className={styles.cardSub}>Support</div>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
