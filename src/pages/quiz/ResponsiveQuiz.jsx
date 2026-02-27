import React, { useState } from 'react';
import styles from '../../styles/quiz/responsive.module.css';
import AnimatedKeywordTitle from '../../components/common/AnimatedKeywordTitle';

const quizData = [
  {
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Madrid"],
    correct: 2
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correct: 1
  },
  {
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"],
    correct: 1
  },
  {
    question: "Who painted the Mona Lisa?",
    options: ["Van Gogh", "Picasso", "Da Vinci", "Monet"],
    correct: 2
  },
  {
    question: "What is the largest ocean?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correct: 3
  }
];

export default function ResponsiveQuiz() {
  const [screen, setScreen] = useState('intro');
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    { icon: '📚', name: 'General Knowledge' },
    { icon: '🧠', name: 'Brain Teasers' },
    { icon: '🌍', name: 'Geography' },
    { icon: '🎨', name: 'Arts & Culture' },
    { icon: '⚽', name: 'Sports' },
    { icon: '🔬', name: 'Science' }
  ];

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStart = () => setScreen('quiz');

  const handleAnswer = (idx) => {
    if (showResult) return;
    setSelected(idx);
  };

  const handleNext = () => {
    if (selected === null) return;
    
    if (selected === quizData[currentQ].correct) {
      setScore(score + 1);
    }
    
    setShowResult(true);
    
    setTimeout(() => {
      if (currentQ < quizData.length - 1) {
        setCurrentQ(currentQ + 1);
        setSelected(null);
        setShowResult(false);
      } else {
        setScreen('complete');
      }
    }, 1500);
  };

  const handleRestart = () => {
    setScreen('intro');
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
    setShowResult(false);
  };

  if (screen === 'intro') {
    return (
      <div className={styles.appContainer}>
        <aside className={styles.sidebar}>
          <div className={styles.searchBox}>
            <input 
              type="text" 
              placeholder="Search categories..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
            {searchTerm && (
              <div className={styles.searchDisplay}>
                Searching for: <strong>{searchTerm}</strong>
              </div>
            )}
          </div>
          {filteredCategories.map((cat, idx) => (
            <div key={idx} className={styles.card}>
              <div className={styles.cardIcon}>{cat.icon}</div>
              <h3>{cat.name}</h3>
            </div>
          ))}
          {filteredCategories.length === 0 && (
            <div className={styles.noResults}>No categories found for "{searchTerm}"</div>
          )}
        </aside>

        <main className={styles.mainContent}>
          <div className={`${styles.mainContentInner} keyword-container`}>
            <div className={styles.illustration}>🎯</div>
            <AnimatedKeywordTitle text="Quiz Challenge" className={styles.mainTitle} />
            <p className={styles.mainSubtitle}>Test your knowledge with {quizData.length} questions</p>
            <button className={styles.startBtn} onClick={handleStart}>
              Start Quiz
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (screen === 'quiz') {
    const q = quizData[currentQ];
    const isCorrect = selected === q.correct;
    
    return (
      <div className={styles.appContainer}>
        <aside className={styles.sidebar}>
          {quizData.map((_, idx) => (
            <div key={idx} className={`${styles.card} ${idx === currentQ ? styles.cardActive : ''} ${idx < currentQ ? styles.cardCompleted : ''}`}>
              <div className={styles.cardIcon}>{idx < currentQ ? '✓' : idx + 1}</div>
              <h3>Question {idx + 1}</h3>
            </div>
          ))}
        </aside>

        <main className={styles.mainContent}>
          <div className={styles.quizCard}>
            <div className={styles.header}>
              <div className={styles.progress}>
                Question {currentQ + 1}/{quizData.length}
              </div>
              <div className={styles.scoreBox}>
                Score: {score}
              </div>
            </div>

            <div className={styles.questionBox}>
              <div className="keyword-container">
                <h2 className={`${styles.question} keyword-title`}>{q.question}</h2>
              </div>
            </div>

            <div className={styles.options}>
              {q.options.map((opt, idx) => {
                let className = styles.option;
                
                if (showResult) {
                  if (idx === q.correct) {
                    className += ` ${styles.correct}`;
                  } else if (idx === selected) {
                    className += ` ${styles.wrong}`;
                  }
                } else if (selected === idx) {
                  className += ` ${styles.selected}`;
                }
                
                return (
                  <button
                    key={idx}
                    className={className}
                    onClick={() => handleAnswer(idx)}
                    disabled={showResult}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {showResult && (
              <div className={isCorrect ? styles.resultCorrect : styles.resultWrong}>
                {isCorrect ? '✓ Correct!' : '✗ Wrong Answer'}
              </div>
            )}

            <button
              className={styles.btnPrimary}
              onClick={handleNext}
              disabled={selected === null || showResult}
            >
              {currentQ === quizData.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (screen === 'complete') {
    const percentage = Math.round((score / quizData.length) * 100);
    
    return (
      <div className={styles.appContainer}>
        <aside className={styles.sidebar}>
          {quizData.map((_, idx) => (
            <div key={idx} className={`${styles.card} ${styles.cardCompleted}`}>
              <div className={styles.cardIcon}>✓</div>
              <h3>Question {idx + 1}</h3>
            </div>
          ))}
        </aside>

        <main className={styles.mainContent}>
          <div className={`${styles.mainContentInner} keyword-container`}>
            <div className={styles.illustration}>🏆</div>
            <AnimatedKeywordTitle text="Quiz Complete!" className={styles.mainTitle} />
            
            <div className={styles.finalScore}>
              <div className={styles.scoreCircle}>
                <div className={styles.scoreNumber}>{score}</div>
                <div className={styles.scoreTotal}>/ {quizData.length}</div>
              </div>
              <div className={styles.percentage}>{percentage}%</div>
            </div>

            <div className={styles.message}>
              {percentage === 100 && "Perfect! Outstanding! 🌟"}
              {percentage >= 80 && percentage < 100 && "Excellent work! 🎉"}
              {percentage >= 60 && percentage < 80 && "Good job! 👍"}
              {percentage >= 40 && percentage < 60 && "Not bad! Keep practicing! 💪"}
              {percentage < 40 && "Keep trying! You'll do better! 📚"}
            </div>

            <button className={styles.startBtn} onClick={handleRestart}>
              Play Again
            </button>
          </div>
        </main>
      </div>
    );
  }
}
