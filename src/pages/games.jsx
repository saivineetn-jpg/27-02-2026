import { useState } from "react";
import styles from "../styles/Games.module.css";

const gamesList = [
  {
    name: "Sortonym",
    description: "Arrange words in alphabetical or categorical order",
    icon: "↕️",
    // difficulty: "Medium",
    color: "#0E5F3A"
  },
  {
    name: "Word Grid",
    description: "Find hidden words in a letter grid",
    icon: "🔠",
    // difficulty: "Easy",
    color: "#0E5F3A"
  },
];

export default function Games() {
  const [hoveredCard, setHoveredCard] = useState(null);

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Games</h1>
          <p className={styles.subtitle}>Select a game to challenge your mind</p>
          {/* <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>{gamesList.length}</span>
              <span className={styles.statLabel}>Games Available</span>
            </div>
          </div> */}
        </div>

        <ul className={styles.gamesGrid}>
          {gamesList.map((game, index) => (
            <li
              key={game.name}
              className={styles.gameCard}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                '--card-color': game.color
              }}

            >
              <div className={styles.cardHeader}>
                <div className={styles.gameIcon}>{game.icon}</div>
                <h3 className={styles.gameName}>{game.name}</h3>
                {/* <span className={`${styles.difficulty} ${styles[game.difficulty.toLowerCase()]}`}>
                  {game.difficulty}
                </span> */}
              </div>

              <p className={styles.gameDescription}>{game.description}</p>

              <div className={styles.cardFooter}>
                <div className={styles.playButton}>
                  Play Now
                  <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className={styles.hoverIndicator} data-hover={hoveredCard === index}>
                  <div className={styles.indicatorDot}></div>
                  <div className={styles.indicatorDot}></div>
                  <div className={styles.indicatorDot}></div>
                </div>
              </div>

              <div className={styles.cardGlow}></div>
            </li>
          ))}
        </ul>

        {/* <div className={styles.footer}>
          <p className={styles.footerText}>Refresh the page to see new games or features</p>
        </div> */}
      </div>
    </div>
  );
}