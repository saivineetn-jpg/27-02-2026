import styles from "./word_grid_score.module.css";
import { useEffect, useMemo, useState } from "react";
import { finishSession, getBestScore, getSession, getSessionPuzzle } from "../../api/api";

function formatTime(seconds) {
  const mm = String(Math.floor(seconds / 60)).padStart(1, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function Score({ sessionId, onBackHome, onShare, onRetry, identity }) {
  const [session, setSession] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [targetCount, setTargetCount] = useState(0);
  const [bestScores, setBestScores] = useState(null);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!sessionId) {
        setSession(null);
        setSummary(null);
        return;
      }
      try {
        setError(null);
        const s = await getSession(sessionId);
        if (!alive) return;
        setSession(s);

        const puzzle = await getSessionPuzzle(sessionId);
        if (!alive) return;
        setTargetCount((puzzle?.target_words ?? []).length);

        try {
          const finished = await finishSession(sessionId);
          if (!alive) return;
          setSummary(finished);
        } catch (e) {
          const msg = e?.message || "";
          if (msg === "session cannot be finished yet") {
            if (!alive) return;
            setSummary(null);
          } else {
            throw e;
          }
        }
      } catch (e) {
        if (alive) setError(e?.message || "Failed to load score");
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, [sessionId]);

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
        const payload = await getBestScore({ rider_id, which_app });
        if (!alive) return;
        const best = payload?.best ?? null;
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

  const finalScore = summary?.score ?? session?.score ?? 0;
  const bonusPoints = summary?.bonus_points ?? 0;
  const foundCount = session?.found_words?.length ?? 0;
  const missedCount = summary?.missed_words?.length ?? Math.max(0, targetCount - foundCount);

  const timeTakenSeconds = useMemo(() => {
    if (!session?.started_at || !session?.finished_at) return 0;
    const start = new Date(session.started_at).getTime();
    const end = new Date(session.finished_at).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
    return Math.floor((end - start) / 1000);
  }, [session?.started_at, session?.finished_at]);

  const remainingTimeSeconds = useMemo(() => {
    const total = session?.timer_seconds ?? 0;
    const saved = summary?.time_saved_seconds;
    if (Number.isFinite(saved)) return Math.max(0, saved);
    return Math.max(0, total - timeTakenSeconds);
  }, [session?.timer_seconds, summary?.time_saved_seconds, timeTakenSeconds]);

  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        {error ? <div style={{ padding: 10, color: "#b42318" }}>{error}</div> : null}

        <div className={styles.headerIcon}>
          <span className={styles.checkMark}>✓</span>
        </div>

        <div className={styles.heading}>Well Done!</div>
        <div className={styles.subheading}>You completed the round</div>

        <div className={styles.scoreCard}>
          <div className={styles.scoreLabel}>Final Score</div>
          <div className={styles.scoreValue}>{Math.round(finalScore)}</div>
          <div className={styles.bonusLine}>
            ↑ +{Math.round(bonusPoints)} bonus points
          </div>
        </div>

        {bestScores ? (
          <div className={styles.metrics} style={{ marginTop: 12 }}>
            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <div className={`${styles.metricIcon} ${styles.iconBlue}`}>★</div>
                <div>
                  <div className={styles.metricTitle}>Best Scores</div>
                  <div className={styles.metricSub}>Overall</div>
                </div>
              </div>
              <div className={styles.metricValue} style={{ textAlign: "right" }}>
                Score – {Math.round(bestScores.best_score)}
                <br />
                Level – {bestScores.level || "-"}
              </div>
            </div>
          </div>
        ) : null}

        <div className={styles.metrics}>
          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconBlue}`}>⏱</div>
              <div>
                <div className={styles.metricTitle}>Time Saved</div>
                <div className={styles.metricSub}>Remaining time</div>
              </div>
            </div>
            <div className={styles.metricValue}>{formatTime(remainingTimeSeconds)}</div>
          </div>

          <div className={styles.divider} />

          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconGreen}`}>✓</div>
              <div>
                <div className={styles.metricTitle}>Words Found</div>
                <div className={styles.metricSub}>Great job!</div>
              </div>
            </div>
            <div className={styles.metricValue}>{foundCount}</div>
          </div>

          <div className={styles.divider} />

          <div className={styles.metricRow}>
            <div className={styles.metricLeft}>
              <div className={`${styles.metricIcon} ${styles.iconOrange}`}>×</div>
              <div>
                <div className={styles.metricTitle}>Words Missed</div>
                <div className={styles.metricSub}>Could be better</div>
              </div>
            </div>
            <div className={styles.metricValue}>{missedCount}</div>
          </div>
        </div>

        <button className={styles.nextBtn} onClick={onBackHome}>
          Next Round
          <span className={styles.nextArrow}>→</span>
        </button>

        <div className={styles.bottomActions}>
          <button className={styles.actionBtn} onClick={onRetry || onBackHome}>
            <span className={styles.actionGlyph}>⟳</span>
            Retry
          </button>
          <button className={styles.actionBtn} onClick={onShare}>
            <span className={styles.actionGlyph}>↗</span>
            Share
          </button>
          <button className={styles.actionBtn} onClick={onBackHome}>
            <span className={styles.actionGlyph}>⌂</span>
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
