import { useEffect, useState, useRef } from 'react'

import '../../styles/wordGamesHome.css'

import adminIconSvg from '../../assets/wordgames/Admin.svg?raw'
import buddiesIconSvg from '../../assets/wordgames/Follow Buddies.svg?raw'
import socialIconSvg from '../../assets/wordgames/Go Social.svg?raw'
import inviteIconSvg from '../../assets/wordgames/Invite.svg?raw'
import leaderboardIconSvg from '../../assets/wordgames/Leaderboards.svg?raw'
import playIconSvg from "../../assets/wordgames/Let's Play.svg?raw"
import helpIconSvg from '../../assets/wordgames/Quick Help.svg?raw'

import MagranaPlay from './magrana/MagranaPlay'
import OddOneOutPlay from './odd-one-out/OddOneOutPlay'
import HangmanPlay from './hangman/HangmanPlay'
import SortonymPlay from './sortonym/SortonymPlay'
import BullsAndBearsPlay from './bulls-and-bears/BullsAndBearsPlay'
import WordGridPlay from './word-grid/WordGridPlay'
import YellAndSpellPlay from './yell-and-spell/YellAndSpellPlay'

export default function WordGameHome({ title, bannerImg, themeColor, onPlay }) {
  const [hoveredBox, setHoveredBox] = useState(null)
  const [activeView, setActiveView] = useState('menu')
  const [isDarkMode, setIsDarkMode] = useState(false)

  const svgToMaskUrl = (svgText) => {
    const encoded = encodeURIComponent(svgText)
      .replace(/%0A/g, '')
      .replace(/%20/g, ' ')
    return `data:image/svg+xml,${encoded}`
  }

  const buildMaskIconStyle = (svgText) => {
    const url = svgToMaskUrl(svgText)
    return {
      WebkitMaskImage: `url(${JSON.stringify(url)})`,
      maskImage: `url(${JSON.stringify(url)})`,
    }
  }

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode)
    return () => document.body.classList.remove('dark-mode')
  }, [isDarkMode])

  const handleBackToMenu = () => setActiveView('menu')

  const isHangman = String(title || '').toLowerCase() === 'hangman'

  const renderConsolePlaceholder = ({ heading, description, actionLabel, onAction }) => {
    if (isHangman) {
      return (
        <div className="hm-intro-root hm-shock-intro">
          {/* Immersive Animated Background for Shock */}
          <div className="hm-intro-bg-glow" />
          <div className="hm-floating-letters">
            {['H', 'A', 'N', 'G', 'M', 'A', 'N'].map((l, i) => (
              <span key={i} className="hm-float-char" style={{ animationDelay: `${i * 0.15}s` }}>{l}</span>
            ))}
          </div>

          <div className="hm-intro-card">
            {/* Full banner image with dramatic frame */}
            <div className="hm-intro-img-wrap">
              <img
                src={bannerImg}
                alt="Hangman Game"
                className="hm-intro-img"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzkyNTQ0NyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSJ3aGl0ZSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjI0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SGFuZ21hbiBHYW1lPC90ZXh0Pjwvc3ZnPg==';
                }}
              />
              <div className="hm-intro-img-shimmer" />
            </div>

            <div className="hm-intro-content">
              {/* Ultra-Modern Play button */}
              <button className="hm-intro-play-btn" onClick={() => setActiveView('how-to-play')}>
                <span className="hm-btn-label">PLAY NOW</span>
                <div className="hm-btn-glow" />
              </button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="console-content">
        <div className="console-image-wrapper">
          <img 
            src={bannerImg} 
            alt={`${title} Game Preview`} 
            className="console-banner-img"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzkyNTQ0NyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSJ3aGl0ZSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjI0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+R2FtZSBQcmV2aWV3PC90ZXh0Pjwvc3ZnPg==';
            }}
          />
        </div>
        <div className="console-instructions-box" style={{ maxWidth: 650 }}>
          <h4>{heading}</h4>
          <ul>
            {typeof description === 'string' ? <li>{description}</li> : description}
          </ul>
          <div className="instructions-footer">
            <button className="console-play-btn" onClick={onAction}>
              {actionLabel}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const renderHangmanHowToPlay = () => (
    <div className="hm-htp-root">
      {/* Header */}
      <div className="hm-htp-header">
        <h2 className="hm-htp-title">How to Play</h2>
        <p className="hm-htp-sub">Master the gallows in seconds</p>
      </div>

      {/* Steps */}
      <div className="hm-htp-steps">
        <div className="hm-htp-step">
          <div className="hm-htp-step-num">1</div>
          <div className="hm-htp-step-body">
            <strong>Guess the hidden word</strong>
            <span>A secret word is chosen — you see only blanks (_ _ _ _)</span>
          </div>
        </div>
        <div className="hm-htp-step">
          <div className="hm-htp-step-num">2</div>
          <div className="hm-htp-step-body">
            <strong>Type a letter</strong>
            <span>Press any key on your keyboard to guess a letter</span>
          </div>
        </div>
        <div className="hm-htp-step">
          <div className="hm-htp-step-num">3</div>
          <div className="hm-htp-step-body">
            <strong>Right guess ✅</strong>
            <span>The letter fills in the correct blank positions</span>
          </div>
        </div>
        <div className="hm-htp-step">
          <div className="hm-htp-step-num">4</div>
          <div className="hm-htp-step-body">
            <strong>Wrong guess ❌</strong>
            <span>The hangman drawing gets one step closer — only 6 chances!</span>
          </div>
        </div>
        <div className="hm-htp-step">
          <div className="hm-htp-step-num">5</div>
          <div className="hm-htp-step-body">
            <strong>Win or Lose</strong>
            <span>Reveal the full word to win 🎉 — or the man hangs and it's game over 💀</span>
          </div>
        </div>
      </div>

      {/* Tip box */}
      <div className="hm-htp-tip">
        <span className="hm-htp-tip-icon">⌨️</span>
        <span>Use your <strong>keyboard</strong> to type letters — no mouse needed!</span>
      </div>

      {/* Score info */}
      <div className="hm-htp-score-row">
        <div className="hm-htp-score-pill">🏆 +100 per word</div>
      </div>

      {/* Action buttons */}
      <div className="hm-htp-actions">
        <button className="hm-htp-back-btn" onClick={() => setActiveView('menu')}>← Back</button>
        <button className="hm-htp-play-btn" onClick={() => setActiveView('play')}>
          <span className="hm-intro-play-glow"></span>
          🎮 Let's Play!
        </button>
      </div>
    </div>
  )

  const renderConsoleGameView = () => (
    <div className="console-content">
      <div className="console-instructions-box" style={{ width: '100%', maxWidth: 700 }}>
        <h4>{title}</h4>
        <ul>
          <li>This is the main console area for the game.</li>
          <li>The assigned developer will implement the game UI here.</li>
        </ul>
        <div className="instructions-footer">
          <button className="console-play-btn" onClick={handleBackToMenu}>
            Back
          </button>
        </div>
      </div>
    </div>
  )

  const renderPlayView = () => {
    if (String(title || '').toLowerCase() === 'magrana') {
      return (
        <div className="console-content" style={{ maxWidth: 900 }}>
          <MagranaPlay onBack={handleBackToMenu} />
        </div>
      )
    }

    if (String(title || '').toLowerCase() === 'odd one out') {
      return (
        <div className="console-content" style={{ maxWidth: 900 }}>
          <OddOneOutPlay onBack={handleBackToMenu} />
        </div>
      )
    }

    if (String(title || '').toLowerCase() === 'hangman') {
      return (
        <div className="console-content" style={{ maxWidth: 900, width: '100%', height: '100%', padding: 0 }}>
          <HangmanPlay onBack={handleBackToMenu} />
        </div>
      )
    }

    if (String(title || '').toLowerCase() === 'sortonym') {
      return (
        <div className="console-content" style={{ maxWidth: 900 }}>
          <SortonymPlay onBack={handleBackToMenu} />
        </div>
      )
    }

    if (String(title || '').toLowerCase() === 'bulls and bears') {
      return (
        <div className="console-content" style={{ maxWidth: 900, width: '100%', height: '100%', padding: 0 }}>
          <BullsAndBearsPlay onBack={handleBackToMenu} themeColor={themeColor} embedded />
        </div>
      )
    }

    if (String(title || '').toLowerCase() === 'word grid') {
      return (
        <div className="console-content" style={{ maxWidth: 900, width: '100%', height: '100%', padding: 0 }}>
          <WordGridPlay bannerImg={bannerImg} themeColor={themeColor} onBack={handleBackToMenu} />
        </div>
      )
    }

    if (String(title || '').toLowerCase() === 'yell and spell') {
      return (
        <div className="console-content" style={{ maxWidth: 900, width: '100%', height: '100%', padding: 0 }}>
          <YellAndSpellPlay onBack={handleBackToMenu} />
        </div>
      )
    }

    return renderConsoleGameView()
  }

  const renderConsoleComingSoonView = (heading) => (
    <div className="console-content">
      <div className="console-instructions-box" style={{ width: '100%', maxWidth: 700 }}>
        <h4>{heading}</h4>
        <ul>
          <li>Coming soon.</li>
        </ul>
        <div className="instructions-footer">
          <button className="console-play-btn" onClick={handleBackToMenu}>
            Back
          </button>
        </div>
      </div>
    </div>
  )

  const menuItems = [
    {
      id: 1,
      title: "Let's Play",
      icon: <span className="mask-icon" style={buildMaskIconStyle(playIconSvg)} />,
      viewKey: 'play',
      action: () => setActiveView('play'),
    },
    {
      id: 2,
      title: 'Leaderboards',
      icon: <span className="mask-icon" style={buildMaskIconStyle(leaderboardIconSvg)} />,
      viewKey: 'leaderboards',
      action: () => setActiveView('leaderboards'),
    },
    {
      id: 3,
      title: 'Invite',
      icon: <span className="mask-icon" style={buildMaskIconStyle(inviteIconSvg)} />,
      viewKey: 'invite',
      action: () => setActiveView('invite'),
    },
    {
      id: 4,
      title: 'Follow Buddies',
      icon: <span className="mask-icon" style={buildMaskIconStyle(buddiesIconSvg)} />,
      viewKey: 'follow',
      action: () => setActiveView('follow'),
    },
    {
      id: 5,
      title: 'Quick Help',
      icon: <span className="mask-icon" style={buildMaskIconStyle(helpIconSvg)} />,
      viewKey: 'help',
      action: () => setActiveView('help'),
    },
    {
      id: 6,
      title: 'Go Social',
      icon: <span className="mask-icon" style={buildMaskIconStyle(socialIconSvg)} />,
      viewKey: 'social',
      action: () => setActiveView('social'),
    },
    {
      id: 7,
      title: 'Admin',
      icon: <span className="mask-icon" style={buildMaskIconStyle(adminIconSvg)} />,
      viewKey: 'admin',
      action: () => setActiveView('admin'),
    },
  ]

  const toggleDarkMode = () => setIsDarkMode((v) => !v)

  return (
    <div
      className={`page-wrapper ${isDarkMode ? 'dark-mode' : ''}`}
      style={themeColor ? { '--word-game-theme': themeColor } : undefined}
    >
      <div className="floating-theme-toggle">
        {/* <button className="theme-toggle-btn-large" onClick={toggleDarkMode}>
          {isDarkMode ? '☀️' : '🌙'}
        </button> */}
      </div>

      <div className="home-split-layout">
        <div className="left-panel-column">
          <h1 className="game-nav-title">{title}</h1>
          <div className="left-panel-grid">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className={`action-box ${hoveredBox === item.id || activeView === item.viewKey
                  ? 'active'
                  : ''
                  }`}
                onMouseEnter={() => setHoveredBox(item.id)}
                onMouseLeave={() => setHoveredBox(null)}
                onClick={item.action}
              >
                {item.icon}
                <h3>{item.title}</h3>
              </div>
            ))}
          </div>
        </div>

        <div className="right-panel-console">
          {activeView === 'menu' && (
            renderConsolePlaceholder({
              heading: 'How to Play',
              description: (
                <>
                  <li>Drag synonyms to the Synonym Box.</li>
                  <li>Drag antonyms to the Antonym Box.</li>
                  <li>Beat the timer to earn bonus points.</li>
                  <li>Use hints if you get stuck!</li>
                </>
              ),
              actionLabel: "Let's Play",
              onAction: () => setActiveView('play'),
            })
          )}

          {activeView === 'play' && renderPlayView()}
          {activeView === 'how-to-play' && isHangman && renderHangmanHowToPlay()}

          {activeView === 'leaderboards' && renderConsoleComingSoonView('Leaderboards')}
          {activeView === 'invite' && renderConsoleComingSoonView('Invite')}
          {activeView === 'follow' && renderConsoleComingSoonView('Follow Buddies')}
          {activeView === 'help' && renderConsoleComingSoonView('Quick Help')}
          {activeView === 'social' && renderConsoleComingSoonView('Go Social')}
          {activeView === 'admin' && renderConsoleComingSoonView('Admin')}
        </div>
      </div>
    </div>
  )
}
