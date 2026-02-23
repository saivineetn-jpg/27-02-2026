import '../../../styles/word-games/yell-and-spell/YellAndSpellResults.css'

export default function YellAndSpellResults({ results, onPlayAgain, onHome, darkMode, toggleDark }) {
    const {
        isCorrect, isWrong, pointsEarned,
        basePoints, timeBonus, timeTaken, timeSaved
    } = results || {
        isCorrect: false, isWrong: false,
        pointsEarned: 0, basePoints: 0,
        timeBonus: 0, timeTaken: 0, timeSaved: 0
    }

    return (
        <div className={`page${darkMode ? ' dark' : ''}`}>

            {/* Theme Toggle */}
            <button className="themeToggle" onClick={toggleDark} title="Toggle dark mode">
                {darkMode ? '☀️' : '🌙'}
            </button>

            {/* Container — no shake, same calm slide-up for all outcomes */}
            <div className="container">

                {/* Score Card */}
                <div className="scoreCard">

                    {/* Icon */}
                    <div className="headerIcon">
                        {isCorrect ? '🏆' : isWrong ? '❌' : '⏰'}
                    </div>

                    {/* Title — always golden yellow */}
                    <h1 className="statusTitle">
                        {isCorrect ? 'Outstanding!' : isWrong ? 'Wrong Answer!' : "Time's Up!"}
                    </h1>

                    {/* Total Score */}
                    <div className="totalScoreSection">
                        <div className="scoreLabel">Total Points</div>
                        <div className="scoreValue">{pointsEarned}</div>
                    </div>

                    {/* Stats Grid */}
                    <div className="statsGrid">
                        <div className="statBox">
                            <span className="statLabel">Base Points</span>
                            <span className="statValue gold">{basePoints}</span>
                        </div>
                        <div className="statBox">
                            <span className="statLabel">Time Bonus</span>
                            <span className="statValue gold">{timeBonus}</span>
                        </div>
                        <div className="statBox">
                            <span className="statLabel">Time Taken</span>
                            <span className="statValue">{timeTaken}s</span>
                        </div>
                        <div className="statBox">
                            <span className="statLabel">Time Saved</span>
                            <span className="statValue blue">{timeSaved}s</span>
                        </div>
                    </div>

                </div>

                {/* Action Buttons */}
                <div className="actions">
                    <button className="primaryBtn" onClick={onPlayAgain}>Play Again</button>
                    <button className="secondaryBtn" onClick={onHome}>Back to Home</button>
                </div>

            </div>
        </div>
    )
}
