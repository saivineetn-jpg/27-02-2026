import { useNavigate } from 'react-router-dom';
import '../styles/Explore.css';

const Explore = () => {
  const navigate = useNavigate();

  const handleManagerExplore = () => {
    // TODO: Implement manager explore functionality
    console.log('Manager Explore clicked');
  };

  const handlePlayerExplore = () => {
    navigate('/categories');
  };

  return (
    <div className="explore-container">
      <div className="explore-content">
        <h1 className="explore-title">Choose Your Path</h1>
        <p className="explore-subtitle">Select how you want to explore the platform</p>
        
        <div className="explore-options">
          <div className="explore-card manager-card" onClick={handleManagerExplore}>
            <div className="card-icon">
              <i className="bi bi-briefcase-fill"></i>
            </div>
            <h2 className="card-title">Manager Explore</h2>
            <p className="card-description">
              Manage tournaments, create games, and track analytics for your organization
            </p>
            <button className="explore-btn manager-btn">Get Started</button>
          </div>

          <div className="explore-card player-card" onClick={handlePlayerExplore}>
            <div className="card-icon">
              <i className="bi bi-controller"></i>
            </div>
            <h2 className="card-title">Player Explore</h2>
            <p className="card-description">
              Play games, compete in tournaments, and track your progress
            </p>
            <button className="explore-btn player-btn">Start Playing</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Explore;
