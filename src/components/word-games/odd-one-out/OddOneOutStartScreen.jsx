import { useState, useEffect } from 'react'
import { startGame } from '../../../api/word-games/oddOneOutApi'
import styles from '../../../styles/word-games/odd-one-out/OddOneOutStartScreen.module.css'

export default function OddOneOutStartScreen({ onStartGame, onGuestStart, showLoginMessage }) {
  const [activeTab, setActiveTab] = useState('guest')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  
  const [formData, setFormData] = useState({
    rider_id: '',
    event_id: '',
    which_app: '',
    department_id: ''
  })

  // Auto-switch to login tab when guest session completes
  useEffect(() => {
    if (showLoginMessage) {
      setActiveTab('login')
    }
  }, [showLoginMessage])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await startGame(formData)
      onStartGame({
        ...response,
        rider_id: formData.rider_id,
        event_id: formData.event_id,
        which_app: formData.which_app,
        department_id: formData.department_id
      })
    } catch (err) {
      setError(err.error || 'Failed to start game')
    } finally {
      setLoading(false)
    }
  }

  const handleGuestStart = () => {
    setLoading(true)
    setError(null)
    
    // Direct guest mode - no API call
    onGuestStart()
    setLoading(false)
  }

  return (
    <div className={styles.startScreenWrapper}>
      <div className={styles.startScreenBackground}>
        <div className={styles.startScreenContainer}>
          {/* Header Section */}
          <div className={styles.startScreenHeader}>
            <h1 className={styles.startScreenTitle}>ODD ONE OUT</h1>
            <p className={styles.startScreenSubtitle}>Test your word skills and rise to the challenge!</p>
          </div>

          {/* Modal Card */}
          <div className={styles.startScreenCard}>
            {/* Tab Navigation */}
            <div className={styles.startScreenTabs}>
              <button
                className={`${styles.tabButton} ${activeTab === 'login' ? styles.active : ''}`}
                onClick={() => setActiveTab('login')}
              >
                LOGIN
              </button>
              <button
                className={`${styles.tabButton} ${activeTab === 'guest' ? styles.active : ''}`}
                onClick={() => setActiveTab('guest')}
              >
                GUEST
              </button>
            </div>

            {/* Guest completion message */}
            {showLoginMessage && activeTab === 'login' && (
              <div className={styles.infoMessage}>
                🎮 Guest session completed. Login to continue playing!
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className={styles.errorMessage}>
                ⚠️ {error}
              </div>
            )}

            {/* Login Tab */}
            {activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className={styles.loginForm}>
                <div className={styles.formGroup}>
                  <label htmlFor="rider_id">Rider ID</label>
                  <input
                    type="text"
                    id="rider_id"
                    name="rider_id"
                    value={formData.rider_id}
                    onChange={handleInputChange}
                    placeholder="Enter your rider ID"
                    required
                    disabled={loading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="event_id">Event ID</label>
                  <input
                    type="text"
                    id="event_id"
                    name="event_id"
                    value={formData.event_id}
                    onChange={handleInputChange}
                    placeholder="Enter event ID"
                    required
                    disabled={loading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="which_app">Which App</label>
                  <input
                    type="text"
                    id="which_app"
                    name="which_app"
                    value={formData.which_app}
                    onChange={handleInputChange}
                    placeholder="e.g., LifeCykul"
                    required
                    disabled={loading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="department_id">Department ID</label>
                  <input
                    type="text"
                    id="department_id"
                    name="department_id"
                    value={formData.department_id}
                    onChange={handleInputChange}
                    placeholder="Enter department ID"
                    required
                    disabled={loading}
                  />
                </div>

                <button 
                  type="submit" 
                  className={`${styles.btnPrimary} ${styles.mtLg}`}
                  disabled={loading}
                >
                  {loading ? 'Starting...' : 'START GAME'}
                </button>
              </form>
            )}

            {/* Guest Tab */}
            {activeTab === 'guest' && (
              <div className={styles.guestContent}>
                <div className={styles.guestIcon}>🎮</div>
                <h2>Play as Guest</h2>
                <p>Continue without logging in and enjoy limited gameplay</p>
                <div className={styles.guestInfo}>
                  <p>⏱️ Limited to 2 rounds</p>
                  <p>📊 No score history</p>
                  <p>🎯 Practice mode enabled</p>
                </div>
                <button 
                  onClick={handleGuestStart}
                  className={`${styles.btnOutline} ${styles.mtLg}`}
                  disabled={loading}
                >
                  {loading ? 'Starting...' : 'CONTINUE AS GUEST'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
