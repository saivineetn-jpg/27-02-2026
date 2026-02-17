import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Helper: Animated Counter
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

// Toast Component for Copy Feedback
const Toast = ({ message, show }) => (
    <div className={`rm-toast ${show ? 'rm-toastShow' : 'rm-toastHide'}`}>
        {message}
    </div>
);

// Main Modal Component
const ResultModal = ({
    finalScore,
    wordsSolved,
    hintsUsed,
    timeRemaining = "0s",
    accuracy = "100%",
    onRetry,
    onNextLevel,
    onHome
}) => {
    const navigate = useNavigate();
    const [showToast, setShowToast] = useState(false);

    // Prevent scrolling when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleHomeNavigation = () => {
        if (onHome) onHome();
        else navigate('/');
    };

    const handleShare = async () => {
        const shareData = {
            title: "MAGRANA Game",
            text: `I scored ${finalScore} points in MAGRANA! Can you beat my score?`,
            url: window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.log('Share canceled or failed', err);
            }
        } else {
            try {
                await navigator.clipboard.writeText(window.location.href);
                setShowToast(true);
                setTimeout(() => setShowToast(false), 2000);
            } catch (err) {
                console.error('Failed to copy', err);
            }
        }
    };

    // Calculate progress bar widths based on score logic (Visual approximation for UI)
    const baseWidth = "70%";
    const bonusWidth = "25%";
    const penaltyWidth = "5%";

    return (
        <div className="rm-root">

            <Toast message="Link copied to clipboard!" show={showToast} />

            {/* Backdrop Overlay */}
            <div
                className="rm-backdrop"
                onClick={handleHomeNavigation}
            ></div>

            {/* Modal Container */}
            <div className="rm-card">

                {/* --- LEFT SIDE: Celebration Panel --- */}
                <div className="rm-left">

                    {/* Background Glow Effect */}
                    <div className="rm-leftGlowTop"></div>
                    <div className="rm-leftGlowBottom"></div>

                    {/* Trophy Icon */}
                    <div className="rm-trophy">
                        <div className="rm-trophyGlow"></div>
                        <div className="rm-trophyBox">
                            <span className="rm-trophyEmoji">🏆</span>
                        </div>
                        <div className="rm-bestBadge">
                            New Best!
                        </div>
                    </div>

                    <h2 className="rm-leftTitle">Excellent!</h2>
                    <p className="rm-leftSub">You've mastered this level.</p>

                    {/* Final Score Card */}
                    <div className="rm-scoreCard">
                        <p className="rm-scoreLabel">FINAL SCORE</p>
                        <div className="rm-scoreValue">
                            <AnimatedNumber value={finalScore} />
                        </div>
                        <div className="rm-scoreMeta">
                            <svg className="rm-iconXs rm-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                            Top 5% of players today
                        </div>
                    </div>

                    {/* Actions Row */}
                    <div className="rm-actions">
                        <button
                            onClick={onNextLevel}
                            className="rm-btn rm-btnPrimary"
                        >
                            <svg className="rm-iconXs" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" /></svg>
                            <span className="rm-btnText">Next Level</span>
                        </button>

                        <button
                            onClick={onRetry}
                            className="rm-btn rm-btnGhost"
                            title="Retry Level"
                        >
                            <svg className="rm-iconSm rm-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        </button>

                        <button
                            onClick={handleShare}
                            className="rm-btn rm-btnGhost rm-btnGhostAlt"
                            title="Share Score"
                        >
                            <svg className="rm-iconSm rm-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                        </button>
                    </div>
                </div>

                {/* --- RIGHT SIDE: Performance Stats (Dark Mode Supported) --- */}
                <div className="rm-right">

                    {/* Header */}
                    <div className="rm-rightHeader">
                        <h2 className="rm-rightTitle">Performance Stats</h2>
                        <div className="rm-difficulty">
                            <div className="rm-dotPulse"></div>
                            <span className="rm-difficultyText">Difficulty: <span className="rm-difficultyVal">Hard</span></span>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="rm-statsGrid">
                        {/* Words Solved */}
                        <div className="rm-stat rm-statGreen">
                            <div className="rm-statTop">
                                <div className="rm-statIconWrap rm-statIconWrapGreen">
                                    <svg className="rm-iconXs rm-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <span className="rm-statBadge rm-statBadgePos">+120 pts</span>
                            </div>
                            <div>
                                <h4 className="rm-statValue">{wordsSolved}</h4>
                                <p className="rm-statLabel">Words Solved</p>
                            </div>
                        </div>

                        {/* Hints Used */}
                        <div className="rm-stat rm-statRed">
                            <div className="rm-statTop">
                                <div className="rm-statIconWrap rm-statIconWrapRed">
                                    <svg className="rm-iconXs rm-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 18h.01M12 9v6" /></svg>
                                </div>
                                <span className="rm-statBadge rm-statBadgeNeg">-3 pts</span>
                            </div>
                            <div>
                                <h4 className="rm-statValue">{hintsUsed}</h4>
                                <p className="rm-statLabel">Hints Used</p>
                            </div>
                        </div>

                        {/* Time Remaining */}
                        <div className="rm-stat rm-statBlue">
                            <div className="rm-statTop">
                                <div className="rm-statIconWrap rm-statIconWrapBlue">
                                    <svg className="rm-iconXs rm-iconStroke" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <span className="rm-statBadge rm-statBadgeInfo">Bonus x0.1</span>
                            </div>
                            <div>
                                <h4 className="rm-statValue">{timeRemaining}</h4>
                                <p className="rm-statLabel">Time Remaining</p>
                            </div>
                        </div>

                        {/* Accuracy */}
                        <div className="rm-stat rm-statYellow">
                            <div className="rm-statTop">
                                <div className="rm-statIconWrap rm-statIconWrapYellow">
                                    <svg className="rm-iconXs" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                </div>
                            </div>
                            <div>
                                <h4 className="rm-statValue">{accuracy}</h4>
                                <p className="rm-statLabel">Accuracy Rate</p>
                            </div>
                        </div>
                    </div>

                    {/* Score Breakdown */}
                    <div className="mb-auto">
                        <h4 className="rm-breakdownTitle">Score Breakdown</h4>
                        <div className="rm-bar">
                            <div style={{ width: baseWidth }} className="rm-barSeg rm-barBase" title="Base Score">
                                <div className="rm-tooltip">Base Score</div>
                            </div>
                            <div style={{ width: bonusWidth }} className="rm-barSeg rm-barBonus" title="Time Bonus">
                                <div className="rm-tooltip">Time Bonus</div>
                            </div>
                            <div style={{ width: penaltyWidth }} className="rm-barSeg rm-barPenalty" title="Penalty">
                                <div className="rm-tooltip">Penalty</div>
                            </div>
                        </div>
                        <div className="rm-legend">
                            <div className="rm-legendItem"><div className="rm-legendDot rm-legendDotBase"></div> Base Score</div>
                            <div className="rm-legendItem"><div className="rm-legendDot rm-legendDotBonus"></div> Time Bonus</div>
                            <div className="rm-legendItem"><div className="rm-legendDot rm-legendDotPenalty"></div> Penalty</div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="rm-footer">
                        <button
                            onClick={handleHomeNavigation}
                            className="rm-footerBtn"
                        >
                            <svg className="rm-iconSm rm-iconStroke rm-footerIconLeft" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                            Back to Home
                        </button>

                        <button className="rm-footerBtn rm-footerBtnPrimary">
                            View Detailed Report
                            <svg className="rm-iconSm rm-iconStroke rm-footerIconRight" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </button>
                    </div>

                </div>
            </div>

            <style>{`
                @keyframes scale-up { 0% { transform: scale(0.95); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
                @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
                .animate-scale-up { animation: scale-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default ResultModal;
