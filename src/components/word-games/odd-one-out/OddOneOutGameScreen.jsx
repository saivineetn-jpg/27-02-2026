import { useState, useEffect } from 'react'
import { fetchQuestions, validateAnswer, submitSet } from '../../../api/word-games/oddOneOutApi'
import OddOneOutGameHeader from './OddOneOutGameHeader'
import OddOneOutQuestionCard from './OddOneOutQuestionCard'
import styles from '../../../styles/word-games/odd-one-out/OddOneOutGameScreen.module.css'

// Guest mode hardcoded questions
const GUEST_QUESTIONS = [
  {
    word_id: 'guest_1',
    anchor_word: 'HAPPY',
    definition: 'Feeling or showing pleasure or contentment',
    options: ['Joyful', 'Delighted', 'Sad', 'Cheerful'],
    correct_answer: 'Sad'
  },
  {
    word_id: 'guest_2',
    anchor_word: 'STRONG',
    definition: 'Having the power to move heavy weights or perform physically demanding tasks',
    options: ['Powerful', 'Mighty', 'Weak', 'Robust'],
    correct_answer: 'Weak'
  }
]

export default function OddOneOutGameScreen({ playerData, isGuestMode, guestQuestionNumber, onSubmit }) {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [setScore, setSetScore] = useState(0)

  useEffect(() => {
    if (isGuestMode) {
      // Load guest question and reset state for new question
      setQuestions([GUEST_QUESTIONS[guestQuestionNumber - 1]])
      setCurrentQuestion(0)
      setAnswered(false)
      setSelectedOption(null)
      setFeedback(null)
      setSetScore(0)
      setLoading(false)
    } else {
      loadQuestions()
    }
  }, [guestQuestionNumber, isGuestMode, playerData?.round, playerData?.set])

  const loadQuestions = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Reset all game state
      setCurrentQuestion(0)
      setAnswered(false)
      setSelectedOption(null)
      setFeedback(null)
      setSetScore(0)
      
      const response = await fetchQuestions(playerData.rider_id)
      setQuestions(response.questions)
      setSessionId(response.session_id)
    } catch (err) {
      setError(err.error || 'Failed to load questions')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectOption = async (option) => {
    if (answered) return // Prevent selecting again

    setSelectedOption(option)
    setAnswered(true)

    const question = questions[currentQuestion]

    if (isGuestMode) {
      // Guest mode - instant feedback without API
      const is_correct = option === question.correct_answer
      const guestScore = is_correct ? 10 : 0
      
      setFeedback({
        is_correct,
        correct_answer: question.correct_answer,
        definition: question.definition
      })
      
      // Update score immediately
      setSetScore(prevScore => prevScore + guestScore)

      // Auto-advance after 2 seconds
      setTimeout(() => {
        onSubmit({
          set_score: guestScore,
          round_score: guestScore,
          session_score: guestScore,
          total_score: guestScore,
          message: 'guest_question_complete'
        })
      }, 2000)
    } else {
      // Real user - validate via API
      try {
        const response = await validateAnswer({
          rider_id: playerData.rider_id,
          session_id: sessionId,
          word_id: question.word_id,
          selected: option
        })

        setFeedback({
          is_correct: response.is_correct,
          correct_answer: response.correct_answer,
          definition: response.definition
        })

        // Calculate the new score
        const answerScore = response.is_correct ? 10 : 0
        const newSetScore = setScore + answerScore
        
        // Update set score state
        setSetScore(newSetScore)

        // Auto-advance after 2 seconds
        setTimeout(() => {
          if (currentQuestion < questions.length - 1) {
            // Move to next question
            setCurrentQuestion(prev => prev + 1)
            setAnswered(false)
            setSelectedOption(null)
            setFeedback(null)
          } else {
            // All questions answered - go to results with the correct score
            finishSet(newSetScore)
          }
        }, 2000)
      } catch (err) {
        setError(err.error || 'Failed to validate answer')
        setAnswered(false)
        setSelectedOption(null)
      }
    }
  }

  const finishSet = async (finalScore) => {
    try {
      const response = await submitSet({
        rider_id: playerData.rider_id,
        session_id: sessionId,
        answers: [], // Answers already validated
        set_score: finalScore // Pass the final calculated score
      })
      onSubmit(response)
    } catch (err) {
      setError(err.error || 'Failed to complete set')
    }
  }

  if (loading) {
    return (
      <div className={styles.gameScreenLoading}>
        <div className={styles.spinner}></div>
        <p>Loading questions...</p>
      </div>
    )
  }

  return (
    <div className={styles.gameScreen}>
      <OddOneOutGameHeader 
        level={playerData?.level}
        round={playerData?.round}
        set={playerData?.set}
        totalScore={playerData?.total_score || 0}
        isGuestMode={isGuestMode}
      />

      <div className={styles.gameScreenContainer}>
        {error && (
          <div className={styles.gameErrorMessage}>
            ⚠️ {error}
          </div>
        )}

        <div className={styles.gameForm}>
          {/* Current Set Score Display */}
          <div className={styles.currentScoreDisplay}>
            <div className={styles.scoreLabel}>{isGuestMode ? 'Score' : 'Current Set Score'}</div>
            <div className={styles.scoreValue}>{setScore}</div>
          </div>

          <div className={styles.questionsWrapper}>
            <div className={styles.questionProgress}>
              Question {isGuestMode ? guestQuestionNumber : currentQuestion + 1} of {isGuestMode ? 2 : questions.length}
            </div>

            <OddOneOutQuestionCard
              question={questions[currentQuestion]}
              selected={selectedOption}
              onSelectOption={handleSelectOption}
              answered={answered}
              feedback={feedback}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
