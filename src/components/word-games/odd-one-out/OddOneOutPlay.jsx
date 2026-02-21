import { useState } from 'react'
import OddOneOutStartScreen from './OddOneOutStartScreen'
import OddOneOutGameScreen from './OddOneOutGameScreen'
import OddOneOutResultScreen from './OddOneOutResultScreen'
import '../../../styles/word-games/odd-one-out/OddOneOutPlay.css'

const GAME_SETTINGS = {
  GUEST_ROUNDS: 2,
};

export default function OddOneOutPlay({ onBack }) {
  const [gameState, setGameState] = useState('start') // 'start', 'game', 'result'
  const [isGuestMode, setIsGuestMode] = useState(false)
  const [guestRoundCount, setGuestRoundCount] = useState(0)
  const [playerData, setPlayerData] = useState(null)
  const [sessionData, setSessionData] = useState(null)
  const [showLoginMessage, setShowLoginMessage] = useState(false)

  const handleStartGame = (data) => {
    // Login flow - registered user
    setPlayerData(data)
    setIsGuestMode(false)
    setGuestRoundCount(0)
    setGameState('game')
    setShowLoginMessage(false)
  }

  const handleGuestStart = () => {
    // Guest flow - start first round
    setIsGuestMode(true)
    setGuestRoundCount(1)
    setPlayerData(null)
    setGameState('game')
    setShowLoginMessage(false)
  }

  const handleGameSubmit = (result) => {
    if (isGuestMode) {
      // Guest mode logic
      if (guestRoundCount < GAME_SETTINGS.GUEST_ROUNDS) {
        // Move to next guest round
        setGuestRoundCount(prev => prev + 1)
        // Stay in game state - GameScreen will reload with new question
      } else {
        // Guest rounds completed - redirect to login
        setGameState('start')
        setShowLoginMessage(true)
        setIsGuestMode(false)
        setGuestRoundCount(0)
      }
    } else {
      // Registered user - go to result screen
      setSessionData(result)
      setGameState('result')
    }
  }

  const handleContinue = () => {
    // For registered users continuing after result
    // Update playerData with new round/set/score from API response
    if (sessionData) {
      setPlayerData(prevData => ({
        ...prevData,
        round: sessionData.next_round || prevData.round,
        set: sessionData.next_set || 1,
        total_score: sessionData.total_score || prevData.total_score,
        level: sessionData.level || prevData.level
      }))
    }
    setGameState('game')
  }

  const handleRestart = () => {
    // Reset everything and go back to start
    setGameState('start')
    setIsGuestMode(false)
    setGuestRoundCount(0)
    setPlayerData(null)
    setSessionData(null)
    setShowLoginMessage(false)
  }

  return (
    <div className="odd-one-out-container">
      <div className="odd-one-out-header">
        <button type="button" className="back-btn" onClick={() => onBack?.()}>
          Back
        </button>
        <div className="game-title">Odd One Out</div>
      </div>

      <div className="odd-one-out-body">
        {gameState === 'start' && (
          <OddOneOutStartScreen 
            onStartGame={handleStartGame} 
            onGuestStart={handleGuestStart}
            showLoginMessage={showLoginMessage}
          />
        )}
        
        {gameState === 'game' && (
          <OddOneOutGameScreen 
            playerData={playerData}
            isGuestMode={isGuestMode}
            guestQuestionNumber={guestRoundCount}
            onSubmit={handleGameSubmit}
          />
        )}
        
        {gameState === 'result' && (
          <OddOneOutResultScreen 
            playerData={playerData}
            sessionData={sessionData}
            onContinue={handleContinue}
            onRestart={handleRestart}
          />
        )}
      </div>
    </div>
  )
}
