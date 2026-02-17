import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/style.css';

// Helper: Animated Counter for scores
const AnimatedNumber = ({ value }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let start = 0;
        const end = value;
        const duration = 1500;
        const increment = end / (duration / 16);

        const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
                setDisplayValue(end);
                clearInterval(timer);
            } else {
                setDisplayValue(Math.floor(start));
            }
        }, 16);

        return () => clearInterval(timer);
    }, [value]);

    return <span>{displayValue.toLocaleString()}</span>;
};

// Stat Card Component
const StatCard = ({ icon, value, label, subLabel, colorClass, delay }) => (
    <div
        className="rp-statCard"
        style={{ animationDelay: `${delay}ms` }}
    >
        <div className="rp-statCardTop">
            <div className={`rp-statIconWrap ${colorClass}`}> 
                <span className="rp-statIcon">{icon}</span>
            </div>
            {subLabel && (
                <span className={`rp-statBadge ${subLabel.includes('-') ? 'rp-statBadgeNeg' : 'rp-statBadgePos'}`}>
                    {subLabel}
                </span>
            )}
        </div>
        <div>
            <h4 className="rp-statValue">{value}</h4>
            <p className="rp-statLabel">{label}</p>
        </div>
    </div>
);

const ResultPage = ({
    finalScore = 1240,
    wordsSolved = 12,
    hintsUsed = 3,
    timeRemaining = "45s",
    accuracy = "92%",
    onRetry,
    onNextLevel,
    onHome
}) => {
    const navigate = useNavigate();

    // Default handlers if not provided (for standalone testing)
    const handleRetry = onRetry || (() => window.location.reload());
    const handleNext = onNextLevel || (() => console.log("Next Level"));
    const handleHome = onHome || (() => navigate('/'));

    return (
        <div className="rp-root">

            {/* Main Card Container */}
            <div className="rp-card">

                {/* --- LEFT SIDE: Celebration Panel --- */}
                <div className="rp-left">
                    {/* Background Pattern */}
                    <div className="rp-leftPattern" style={{ backgroundImage: 'radial-gradient(#4ade80 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                    <div className="rp-leftTopLine"></div>

                    {/* Trophy Icon */}
                    <div className="rp-trophy">
                        <div className="rp-trophyGlow"></div>
                        <div className="rp-trophyBox">
                            <span className="rp-trophyEmoji">🏆</span>
                        </div>
                        {/* 'New Best' Badge */}
                        <div className="rp-bestBadge">
                            New Best!
                        </div>
                    </div>

                    <h2 className="rp-leftTitle">Excellent!</h2>
                    <p className="rp-leftSub">You've mastered this level.</p>

                    {/* Final Score Card */}
                    <div className="rp-scoreCard">
                        <p className="rp-scoreLabel">FINAL SCORE</p>
                        <div className="rp-scoreValue">
                            <AnimatedNumber value={finalScore} />
                        </div>
                        <div className="rp-scoreMeta">
                            <svg className="rp-iconXs rp-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                            Top 5% of players today
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="rp-actions">
                        <button
                            onClick={handleNext}
                            className="rp-btn rp-btnPrimary"
                        >
                            <svg className="rp-iconSm" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" /></svg>
                            Next Level
                        </button>

                        <button
                            onClick={handleRetry}
                            className="rp-btn rp-btnDark"
                        >
                            <svg className="rp-iconSm rp-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            Retry
                        </button>

                        <button className="rp-btn rp-btnDark rp-btnIcon">
                            <svg className="rp-iconSm rp-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                        </button>
                    </div>
                </div>

                {/* --- RIGHT SIDE: Performance Stats --- */}
                <div className="rp-right">

                    {/* Header */}
                    <div className="rp-rightHeader">
                        <h2 className="rp-rightTitle">Performance Stats</h2>
                        <div className="rp-difficulty">
                            <div className="rp-dotPulse"></div>
                            <span className="rp-difficultyText">Difficulty: <span className="rp-difficultyVal">Hard</span></span>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="rp-statsGrid">
                        <StatCard
                            icon="✓"
                            label="Words Solved"
                            value={wordsSolved}
                            subLabel="+120 pts"
                            colorClass="rp-colorGreen"
                            delay={100}
                        />
                        <StatCard
                            icon="💡"
                            label="Hints Used"
                            value={hintsUsed}
                            subLabel="-3 pts"
                            colorClass="rp-colorRed"
                            delay={200}
                        />
                        <StatCard
                            icon="⏱"
                            label="Time Remaining"
                            value={timeRemaining}
                            subLabel="Bonus x0.1"
                            colorClass="rp-colorBlue"
                            delay={300}
                        />
                        <StatCard
                            icon="★"
                            label="Accuracy Rate"
                            value={accuracy}
                            colorClass="rp-colorYellow"
                            delay={400}
                        />
                    </div>

                    {/* Score Breakdown */}
                    <div className="rp-breakdown">
                        <h4 className="rp-breakdownTitle">Score Breakdown</h4>

                        {/* Progress Bar */}
                        <div className="rp-bar">
                            <div className="rp-barSeg rp-barBase" title="Base Score"></div>
                            <div className="rp-barSeg rp-barBonus" title="Time Bonus"></div>
                            <div className="rp-barSeg rp-barPenalty" title="Penalty"></div>
                        </div>

                        {/* Legend */}
                        <div className="rp-legend">
                            <div className="rp-legendItem">
                                <div className="rp-legendDot rp-legendDotBase"></div> Base Score
                            </div>
                            <div className="rp-legendItem">
                                <div className="rp-legendDot rp-legendDotBonus"></div> Time Bonus
                            </div>
                            <div className="rp-legendItem">
                                <div className="rp-legendDot rp-legendDotPenalty"></div> Penalty
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="rp-footer">
                        <button
                            onClick={handleHome}
                            className="rp-footerBtn"
                        >
                            <svg className="rp-iconXs rp-iconStroke rp-footerIconLeft" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                            Back to Home
                        </button>

                        <button className="rp-footerBtn rp-footerBtnPrimary">
                            View Detailed Report
                            <svg className="rp-iconXs rp-iconStroke rp-footerIconRight" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </button>
                    </div>

                </div>
            </div>

            <style>{`
                @keyframes scale-up { 0% { transform: scale(0.95); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
                @keyframes fade-in-up { 0% { transform: translateY(10px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
                .animate-scale-up { animation: scale-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-fade-in-up { animation: fade-in-up 0.5s ease-out forwards; }
                .animate-bounce-slow { animation: bounce-slow 3s infinite ease-in-out; }
                @keyframes bounce-slow { 0%, 100% { transform: translateY(-5%); } 50% { transform: translateY(5%); } }
            `}</style>
        </div>
    );
};

export default ResultPage;
