import { useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from '../styles/GamifiedLearning.module.css'

const quizImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Quizzes.jpg"
const wordGamesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Word_Games+(2).jpg"
const puzzlesImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Logic_Puzzles.jpg"
const mathImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Math_Games.jpg"

const GamifiedLearning = () => {
  const navigate = useNavigate()
  const containerRef = useRef(null)

  useLayoutEffect(() => {
    const handleResize = () => {
      const container = containerRef.current
      if (!container) return

      if (window.innerWidth <= 768) {
        container.style.zoom = '1'
        container.style.transform = 'none'
        container.style.width = '100%'
        document.body.style.overflow = 'auto'
        return
      }

      container.style.transform = 'none'
      container.style.zoom = '1'

      const windowWidth = window.innerWidth
      const windowHeight = window.innerHeight

      const designWidth = 1440
      const designHeight = 820

      const scaleX = windowWidth / designWidth
      const scaleY = windowHeight / designHeight

      const rawScale = Math.min(scaleX, scaleY)
      const finalScale = Math.round(rawScale * 100) / 100

      if ('zoom' in document.body.style) {
        container.style.zoom = String(finalScale)
      } else {
        container.style.transform = `scale(${finalScale})`
        container.style.transformOrigin = 'center center'
      }

      document.body.style.overflow = 'hidden'
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      window.removeEventListener('resize', handleResize)
      document.body.style.overflow = 'auto'
    }
  }, [])

  const games = [
    { name: 'Word Games', description: 'Test your knowledge with interactive quizzes', image: wordGamesImg },
    { name: 'Quizzes', description: 'Challenge your vocabulary and language skills', image: quizImg },
    { name: 'Logic Puzzles', description: 'Learn through audio-visual content', image: puzzlesImg },
    { name: 'Math Games', description: 'Participate in interactive polls', image: mathImg },
  ]

  const handleGameClick = (game) => {
    if (game.name === 'Word Games') {
      navigate('/word-games')
      return
    }

    navigate(`/word-games/coming-soon/${game.name.toLowerCase().replace(/\s+/g, '-')}`)
  }

  return (
    <div className={styles.gamifiedOuterWrapper}>
      <div ref={containerRef} className={styles.gamifiedPageContainer}>
        <div className={styles.gamifiedHeader}>
          <h1 className={styles.title}>Gamified Learning</h1>
          <p className={styles.subtitle}>Enhance your skills through interactive games</p>
        </div>

        <div className={styles.gamesgrid}>
          {games.map((game) => (
            <div key={game.name} className={styles.gameCard}>
              <div className={styles.imageWrapper}>
                <img src={game.image} alt={game.name} className={styles.gameImage} />
              </div>
              <h3 className={styles.gameTitle}>{game.name}</h3>
              <p className={styles.gameDescription}>{game.description}</p>
              <button className={styles.gameButton} onClick={() => handleGameClick(game)}>
                Explore
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GamifiedLearning
