import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDarkMode } from '../context/DarkModeContext';
import '../styles/HomePage.css';

// ICONS (Consistent Style)
const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const TrophyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 5h-2V3a1 1 0 0 0-1-1h-8a1 1 0 0 0-1 1v2H5a3 3 0 0 0-3 3v1a3 3 0 0 0 3 3h2v1H6a1 1 0 0 0-1 1v4h14v-4a1 1 0 0 0-1-1h-1v-1h2a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3zm-2 5h-2v3h-6v-3H7V8h2V4h6v4h2v1zM5 8v1a1 1 0 0 1-1-1V8h1zm15 1a1 1 0 0 1-1 1h-1V8h1v1z" />
  </svg>
);

const BuddiesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
  </svg>
);

const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
  </svg>
);

const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
);

const HelpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" />
  </svg>
);

function HomePage() {
  const navigate = useNavigate();
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  // STRICTLY 7 ITEMS as requested
  const tiles = [
    {
      title: "Let's Play",
      subtitle: "Start challenge",
      icon: <PlayIcon />,
      route: '/Sortonymgame',
      isPrimary: true
    },
    {
      title: "Leaderboards",
      subtitle: "Top players",
      icon: <TrophyIcon />,
      route: '/leaderboard'
    },
    {
      title: "Follow Buddies",
      subtitle: "Connect with friends",
      icon: <BuddiesIcon />,
      route: '/follow'
    },
    {
      title: "Invite",
      subtitle: "Share with others",
      icon: <MailIcon />,
      route: '/invite'
    },
    {
      title: "Go Social",
      subtitle: "Community",
      icon: <ShareIcon />,
      route: '/social'
    },
    {
      title: "Star Performers",
      subtitle: "Weekly best",
      icon: <StarIcon />,
      route: '/stars'
    },
    {
      title: "Quick Help",
      subtitle: "Support",
      icon: <HelpIcon />,
      route: '/help'
    }
  ];

  return (
    <div className={`page-wrapper ${isDarkMode ? 'dark-mode' : ''}`}>

      <div className="content-container">

        {/* Header */}
        <div className="home-header">
          <h1 className="home-title">Sortonym Challenge</h1>
          <button
            className="theme-toggle-btn"
            onClick={toggleDarkMode}
            aria-label="Toggle Theme"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Dashboard Grid - 7 Items */}
        <div className="dashboard-grid">
          {tiles.map((tile, index) => (
            <div
              key={index}
              className={`dash-card ${tile.isPrimary ? 'card-primary' : ''}`}
              onClick={() => navigate(tile.route)}
            >
              <div className="icon-box">
                {tile.icon}
              </div>
              <h3>{tile.title}</h3>
              <p>{tile.subtitle}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default HomePage;
