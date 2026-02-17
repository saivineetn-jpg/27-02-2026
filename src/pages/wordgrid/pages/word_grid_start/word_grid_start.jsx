import styles from "./start.module.css";

export default function Start() {
  return (
    <div className={styles.container}>
      {/* Top grid placeholders */}
      <div className={styles.topGrid}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={styles.gridBox}></div>
        ))}
      </div>

      {/* Center content */}
      <div className={styles.centerContent}>
        <div className={styles.logoBox}>
          <span className={styles.question}>?</span>
        </div>

        <h1 className={styles.title}>
          WORD <br /> GRID
        </h1>
      </div>

      {/* Bottom dots */}
      <div className={styles.dots}>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
}
