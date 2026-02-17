import { useState } from 'react';
import { NavLink } from 'react-router-dom';

import logoImg from '../../odd-one-out/assets/OddOneOut.png';

export default function Header() {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <>
      <header className="app-navbar sticky-top">
        <div className="container">
          <div className="navbar-simple-layout py-3">
            <NavLink className="navbar-logo-link" to="/">
              <img src= {logoImg}  alt="Odd One Out" className="navbar-logo-image" />
            </NavLink>

            <h1 className="navbar-game-title">Odd One Out</h1>

            <button 
              className="btn-instructions"
              onClick={() => setShowInstructions(true)}
              aria-label="Show instructions"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4"></path>
                <path d="M12 8h.01"></path>
              </svg>
              <span>Instructions</span>
            </button>
          </div>
        </div>
      </header>

      {/* Instructions Modal */}
      {showInstructions && (
        <>
          <div className="instructions-modal-overlay" onClick={() => setShowInstructions(false)}></div>
          <div className="instructions-modal">
            <div className="instructions-modal-header">
              <h2 className="instructions-modal-title">How to Play</h2>
              <button 
                className="btn-close-instructions"
                onClick={() => setShowInstructions(false)}
                aria-label="Close instructions"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="instructions-modal-content">
              {/* Goal Section */}
              <div className="instruction-section">
                <div className="instruction-icon-wrapper instruction-icon-purple">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </div>
                <div className="instruction-text">
                  <h3 className="instruction-heading">Goal</h3>
                  <p className="instruction-description">
                    Find the item that doesn't belong in each group. One option is always different from the others!
                  </p>
                </div>
              </div>

              {/* Timer Section */}
              <div className="instruction-section">
                <div className="instruction-icon-wrapper instruction-icon-orange">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                </div>
                <div className="instruction-text">
                  <h3 className="instruction-heading">Timer</h3>
                  <p className="instruction-description">
                    You have 60 seconds to answer all questions. Be quick but accurate!
                  </p>
                </div>
              </div>

              {/* Scoring Section */}
              <div className="instruction-section">
                <div className="instruction-icon-wrapper instruction-icon-green">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                  </svg>
                </div>
                <div className="instruction-text">
                  <h3 className="instruction-heading">Scoring</h3>
                  <div className="scoring-details">
                    <div className="scoring-item">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      <span>Correct answer: <strong>+10 points</strong></span>
                    </div>
                    <div className="scoring-item">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                      <span>Wrong answer: <strong>-2 points</strong></span>
                    </div>
                    <div className="scoring-item">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                      </svg>
                      <span>Timeout: <strong>0 points</strong></span>
                    </div>
                    <div className="scoring-item">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                        <circle cx="12" cy="12" r="10"></circle>
                      </svg>
                      <span>Time bonus for finishing early!</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tips Section */}
              <div className="instruction-section">
                <div className="instruction-icon-wrapper instruction-icon-blue">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                </div>
                <div className="instruction-text">
                  <h3 className="instruction-heading">Tips</h3>
                  <ul className="tips-list">
                    <li>Look for the category pattern</li>
                    <li>Trust your first instinct</li>
                    <li>Practice makes perfect!</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="instructions-modal-footer">
              <button 
                className="btn-got-it"
                onClick={() => setShowInstructions(false)}
              >
                Got it!
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
