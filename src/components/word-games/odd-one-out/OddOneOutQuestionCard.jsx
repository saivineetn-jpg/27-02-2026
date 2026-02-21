import styles from '../../../styles/word-games/odd-one-out/OddOneOutQuestionCard.module.css'

export default function OddOneOutQuestionCard({ question, selected, onSelectOption, answered, feedback }) {
  if (!question) return null

  // Get definition from either question or feedback
  const definition = feedback?.definition || question.definition

  return (
    <div className={styles.questionCard}>
      {/* Anchor Word */}
      <div className={styles.anchorWord}>
        <h2>{question.anchor_word}</h2>
        {definition && (
          <div className={styles.definitionBox}>
            <span className={styles.definitionLabel}>Definition:</span>
            <p className={styles.definition}>{definition}</p>
          </div>
        )}
      </div>

      {/* Options Grid */}
      <div className={styles.optionsGrid}>
        {question.options.map((option, index) => {
          const isSelected = selected === option
          const isCorrect = feedback && option === feedback.correct_answer
          const isWrong = feedback && isSelected && !feedback.is_correct

          let optionClass = styles.optionButton
          if (isSelected && !feedback) optionClass += ` ${styles.selected}`
          if (isCorrect) optionClass += ` ${styles.correct}`
          if (isWrong) optionClass += ` ${styles.wrong}`

          return (
            <button
              key={index}
              className={optionClass}
              onClick={() => onSelectOption(option)}
              disabled={answered}
            >
              <span className={styles.optionText}>{option}</span>
              {isCorrect && <span className={styles.feedback}>✓</span>}
              {isWrong && <span className={styles.feedback}>✗</span>}
            </button>
          )
        })}
      </div>

      {/* Feedback Message */}
      {feedback && (
        <div className={`${styles.feedbackMessage} ${feedback.is_correct ? styles.success : styles.error}`}>
          {feedback.is_correct ? (
            <>
              <span className={styles.feedbackIcon}>🎉</span>
              <span>Correct! Well done!</span>
            </>
          ) : (
            <>
              <span className={styles.feedbackIcon}>💡</span>
              <span>The correct answer is: <strong>{feedback.correct_answer}</strong></span>
            </>
          )}
        </div>
      )}
    </div>
  )
}
