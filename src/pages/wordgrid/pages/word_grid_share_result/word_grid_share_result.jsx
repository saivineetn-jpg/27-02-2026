import styles from "./word_grid_share_result.module.css";
import { useEffect, useMemo, useState } from "react";
import { getSession, getSessionPuzzle } from "../../api/api";

export default function ShareResult({ sessionId, onBack }) {
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);
  const [grid, setGrid] = useState([]);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!sessionId) {
        setSession(null);
        return;
      }
      try {
        setError(null);
        const s = await getSession(sessionId);
        const puzzle = await getSessionPuzzle(sessionId);
        if (alive) {
          setSession(s);
          setGrid(puzzle?.grid ?? []);
        }
      } catch (e) {
        if (alive) setError(e?.message || "Failed to load share result");
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, [sessionId]);

  const highlighted = useMemo(() => {
    const set = new Set();
    for (const fw of session?.found_words ?? []) {
      for (const step of fw.path ?? []) {
        set.add(`${step.r},${step.c}`);
      }
    }
    return set;
  }, [session?.found_words]);

  return (
    <div className={styles.page}>
      {error ? <div style={{ padding: 10, color: "#b42318" }}>{error}</div> : null}
      <div className={styles.topBar}>
        <button className={styles.closeBtn} onClick={onBack} aria-label="Close">
          ×
        </button>
        <div className={styles.topTitle}>Share Result</div>
        <button className={styles.shareBtn}>Share</button>
      </div>

      <div className={styles.resultCard}>
        <div className={styles.logoIcon}>
          <div className={styles.logoRing}>?</div>
        </div>

        <div className={styles.brand}>WORD GRID</div>

        <div className={styles.miniGrid}>
          {grid.map((row, r) => (
            <div key={r} className={styles.gridRow}>
              {row.map((cell, c) => {
                const key = `${r},${c}`;
                const isOn = highlighted.has(key);
                return (
                  <div
                    key={key}
                    className={`${styles.gridCell} ${isOn ? styles.gridCellOn : styles.gridCellOff}`}
                  >
                    {cell}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
