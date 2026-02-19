import React from 'react';
import { useNavigate } from 'react-router-dom';
// import { useDarkMode } from '../context/DarkModeContext.jsx';
import '../../bullsbears/assets/style/style.css';

// ICONS - Updated to Green Theme
const RocketIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5s-4 4.5-6 10c0 0-2 2-2 4a6 6 0 0 0 6 6h4a6 6 0 0 0 6-6c0-2-2-4-2-4s-2-5.5-6-10z" /></svg>
);
const LeaderboardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" /></svg>
);
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" /></svg>
);
const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" /></svg>
);
const ChatIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" /></svg>
);
const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
);
const HelpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" /></svg>
);
const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z" /></svg>
);
const SettingsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.3-.06.61-.06.94s.02.64.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" /></svg>
);
const PlayIconLarge = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
);
const TrophyIconSmall = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 5h-2V3a1 1 0 0 0-1-1h-8a1 1 0 0 0-1 1v2H5a3 3 0 0 0-3 3v1a3 3 0 0 0 3 3h2v1H6a1 1 0 0 0-1 1v4h14v-4a1 1 0 0 0-1-1h-1v-1h2a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3zm-2 5h-2v3h-6v-3H7V8h2V4h6v4h2v1zM5 8v1a1 1 0 0 1-1-1V8h1zm15 1a1 1 0 0 1-1 1h-1V8h1v1z" /></svg>
);

function HomePage({ onPlay }) {
  const navigate = useNavigate();
  const [selectedLevel, setSelectedLevel] = React.useState(1); // Default Level 1

  // TILE DATA - UPDATED TO MATCH REFERENCE (REMOVED 'START CHALLENGE')
  const tiles = [
    {
      title: "Leaderboards",
      subtitle: "View top players and rankings",
      icon: <LeaderboardIcon />, // Chart icon
      color: "purple", // Keep purple for distinction? User said "No purple or pink colors... apply color system consistently".
      // User style guide says: "Cards Background: Cloud Gray or Soft Mint". "Icons: Primary Green for main, Teal for interactive".
      // But the reference image provided shows distinctive icon colors.
      // However, user text says "DO NOT change layout structure. ONLY update colors based on the brand style guide below."
      // "Icons: Primary Green for main, Teal Accent for interactive ones".
      // So I should stick to Green/Teal icons per instructions.
      // OK, I will set all icons to 'primary' or 'teal' variants.
      type: "primary",
      route: '/leaderboard'
    },
    {
      title: "Follow Buddies",
      subtitle: "Connect with friends and compete",
      icon: <UsersIcon />,
      type: "teal",
      route: '/follow'
    },
    {
      title: "Invite",
      subtitle: "Share with others and grow community",
      icon: <ShareIcon />,
      type: "teal",
      route: '/invite'
    },
    {
      title: "Go Social",
      subtitle: "Join the community discussions",
      icon: <ChatIcon />,
      type: "teal",
      route: '/social'
    },
    {
      title: "Star Performers",
      subtitle: "Check out this week's best players",
      icon: <StarIcon />,
      type: "primary",
      route: '/stars'
    },
    {
      title: "Quick Help",
      subtitle: "Get support and learn the rules",
      icon: <HelpIcon />,
      type: "teal",
      route: '/help'
    }
  ];

  return (
    <div className="page-wrapper theme-green">

      <div className="layout-container-green">

        {/* BRAND HEADER (Top) */}
        <div className="brand-header">
          <h1>Bull & Bears</h1>
          <p className="hero-subtitle">Master the art of word sorting!</p>
        </div>

        {/* HERO ACTION (Center) */}
        <div className="hero-center-action">
          {/* MAIN CIRCLE */}
          <div className="hero-circle-green-wrapper">
            <div className="hero-circle-green" onClick={onPlay}>
              <div className="inner-white-circle">
                <div className="play-button-solid">
                  <PlayIconLarge />
                  <span>Let's Play</span>
                </div>
              </div>
            </div>
          </div>
          {/* Floating Badge REMOVED */}
        </div>

        {/* LEVEL SELECTOR (Draggable) */}
        <div className="level-selector-container">
          <span className="level-label">Level: {selectedLevel}</span>
          <input
            type="range"
            min="1"
            max="10"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(parseInt(e.target.value))}
            className="level-slider"
          />
          <div className="level-ticks">
            <span>1</span><span>10</span>
          </div>
        </div>

        {/* FEATURE GRID - All boxes (6 Tiles + Game Master = 7 Total) */}
        <div className="feature-grid-green">
          {tiles.map((tile, index) => (
            <div
              key={index}
              className="feature-card-green"
              onClick={() => navigate(tile.route)}
            >
              <div className={`icon-box-green ${tile.type === 'primary' ? 'icon-primary' : 'icon-teal'}`}>
                {tile.icon}
              </div>
              <div className="card-text-wrapper">
                <h3>{tile.title}</h3>
                <p>{tile.subtitle}</p>
              </div>
            </div>
          ))}

          {/* Game Master Card (The 7th slot) */}
          {/* <div className="game-master-card" onClick={() => navigate('/gamemaster')}>
            <div className="gm-content">
              <div className="gm-icon-large">
                <span style={{ fontSize: '28px' }}>🧙‍♂️</span>
              </div>
              <h3>Game Master</h3>
              <p>Your companion!</p>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
}

export default HomePage;