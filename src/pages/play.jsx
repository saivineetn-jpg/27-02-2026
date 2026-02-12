import React, { useEffect, useMemo, useState } from 'react';
import styles from '../styles/play.module.css';

/** 
 * UTILS 
 */
const pad2 = (n) => String(n).padStart(2, '0');

const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`;
};

const getEventStatus = (event, nowMs) => {
  if (nowMs < event.startAtMs) return 'upcoming';
  if (nowMs >= event.startAtMs && nowMs <= event.endAtMs) return 'live';
  return 'ended';
};

/**
 * MAIN COMPONENT
 */
export default function Play() {
  const [nowMs, setNowMs] = useState(Date.now());

  // Global Timer Ticker
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // 1. SCREEN STATE
  const [screen, setScreen] = useState('tiles'); // tiles, quiz, complete

  // 2. DATA STATE (MOCKING DATABASE)
  const baseNow = useMemo(() => Date.now(), []);
  const baseStart = useMemo(() => baseNow + 14 * 60 * 1000 + 5000, [baseNow]); // Starts in ~15 mins
  const [events, setEvents] = useState([
    {
      id: 'ev-1',
      tournamentTitle: 'Global Tech Cup 2026',
      roundTitle: 'Round 1: Logic & Speed',
      mode: 'individual',
      startAtMs: baseNow - 2 * 60 * 1000,
      endAtMs: baseNow + 20 * 60 * 1000,
      requiresCheckIn: false,
      requiresRSVP: true,
      rsvp: 'pending',
      checkedIn: false,
      allowLateEntry: true,
      isEligible: true,
      removed: false,
      instructions: 'Answer all questions. You have one attempt.',
      scoringRule: '+10 per correct answer',
    },
    {
      id: 'ev-2',
      tournamentTitle: 'Company Townhall',
      roundTitle: 'Live Q&A Session',
      mode: 'townhall',
      startAtMs: baseStart + 30 * 60 * 1000,
      endAtMs: baseStart + 60 * 60 * 1000,
      requiresCheckIn: true,
      requiresRSVP: false,
      rsvp: 'accepted',
      checkedIn: false,
      allowLateEntry: true,
      isEligible: true,
      removed: false,
      instructions: 'Wait for admin to push questions. Answers lock when timer ends.',
      scoringRule: '+5 per correct answer',
    }
  ]);

  // 3. QUIZ SESSION STATE
  const [activeEventId, setActiveEventId] = useState(null);
  const activeEvent = useMemo(() => events.find(e => e.id === activeEventId), [events, activeEventId]);
  
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [quizStartedAt, setQuizStartedAt] = useState(null);
  
  // Townhall Specifics
  const [townhallTimerEnds, setTownhallTimerEnds] = useState(null);
  const [townhallLocked, setTownhallLocked] = useState(false);
  const [adminRevealed, setAdminRevealed] = useState(false);

  // 4. MODALS/GATING
  const [gateOpen, setGateOpen] = useState(false);
  const [gateReason, setGateReason] = useState('');
  const [exitWarnOpen, setExitWarnOpen] = useState(false);

  // MOCK QUESTIONS
  const questions = useMemo(() => {
    return Array.from({ length: 20 }).map((_, idx) => {
      const n = idx + 1
      return {
        id: `q-${n}`,
        text: `Dummy Question ${n}: Choose the correct option`,
        options: [`Option A${n}`, `Option B${n}`, `Option C${n}`, `Option D${n}`],
        correct: n % 4,
        scoringRule: '+10 per correct answer'
      }
    })
  }, []);

  /**
   * LOGIC HANDLERS
   */

  // Entry gating (no auth required, just eligibility checks)
  const tryEnterEvent = (event) => {
    const status = getEventStatus(event, nowMs);

    if (!event.isEligible || event.removed) {
      setGateReason("You are not part of the participant list for this round.");
      setGateOpen(true);
      return;
    }

    if (status === 'upcoming') {
      setGateReason("Game has not started yet.");
      setGateOpen(true);
      return;
    }

    if (status === 'live' && !event.allowLateEntry && !event.checkedIn && event.mode === 'individual') {
        // Simple logic: if live and no late entry allowed, block
        setGateReason("Game is in progress. Late entry is not allowed.");
        setGateOpen(true);
        return;
    }

    // Check-in / RSVP Requirements
    if (event.requiresCheckIn && !event.checkedIn) {
      setActiveEventId(event.id);
      setGateReason("Check-in is required for Townhall.");
      setGateOpen(true);
      return;
    }

    if (event.requiresRSVP && event.rsvp !== 'accepted') {
      setActiveEventId(event.id);
      setGateReason("You must accept the invite (RSVP) to proceed.");
      setGateOpen(true);
      return;
    }

    // Pass all checks
    startQuiz(event);
  };

  const startQuiz = (event) => {
    setActiveEventId(event.id);
    setScreen('quiz');
    setQuizStartedAt(Date.now());
    setQuestionIndex(0);
    setScore(0);
    if (event.mode === 'townhall') {
      startTownhallQuestion();
    }
  };

  const startTownhallQuestion = () => {
    setTownhallTimerEnds(Date.now() + 15000); // 15 sec per question
    setTownhallLocked(false);
    setAdminRevealed(false);
    setSelectedAnswer(null);
  };

  // Townhall Timer Logic (Requirement 6)
  useEffect(() => {
    if (screen === 'quiz' && activeEvent?.mode === 'townhall' && townhallTimerEnds) {
      if (nowMs >= townhallTimerEnds && !townhallLocked) {
        setTownhallLocked(true);
      }
    }
  }, [nowMs, screen, townhallTimerEnds, activeEvent, townhallLocked]);

  const handleNext = () => {
    // Scoring
    const isCorrect = selectedAnswer === questions[questionIndex].correct;
    const points = activeEvent.mode === 'individual' ? 10 : 5;
    if (isCorrect) setScore(s => s + points);

    if (questionIndex < questions.length - 1) {
      setQuestionIndex(q => q + 1);
      setSelectedAnswer(null);
      if (activeEvent.mode === 'townhall') startTownhallQuestion();
    } else {
      setScreen('complete');
    }
  };

  /**
   * RENDER HELPERS
   */

  if (screen === 'tiles') return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>Your Tournaments</h1>
        <div className={styles.grid}>
          {events.map(ev => {
            const status = getEventStatus(ev, nowMs);
            const isWithin15 = status === 'upcoming' && (ev.startAtMs - nowMs < 15 * 60 * 1000);
            const isEnabled = status === 'live' && ev.isEligible && !ev.removed;

            return (
              <div key={ev.id} className={`${styles.tile} ${isEnabled ? styles.tileEnabled : styles.tileDisabled}`} onClick={() => tryEnterEvent(ev)}>
                <div className={styles.tileHeader}>
                  <div>
                    <div className={styles.tileTitle}>{ev.roundTitle}</div>
                    <div className={styles.tileDesc}>{ev.tournamentTitle}</div>
                  </div>
                  <div className={styles.tileBadge}>{ev.mode.toUpperCase()}</div>
                </div>

                {isWithin15 ? (
                  <div className={styles.countdownWrap}>
                    <div className={styles.countdownLabel}>STARTING SOON</div>
                    <div className={styles.countdownValue}>{formatDuration(ev.startAtMs - nowMs)}</div>
                  </div>
                ) : (
                  <div className={styles.tileDesc}>Status: {status.toUpperCase()}</div>
                )}

                <div className={styles.tileActionRow}>
                   {ev.removed ? (
                     <span className={styles.badgeBlocked}>Removed from list</span>
                   ) : (
                    <button className={styles.tileAction} disabled={!isEnabled}>Enter Round</button>
                   )}
                   {status === 'ended' && (
                     <button className={styles.exitTileBtn} onClick={(e) => {
                       e.stopPropagation();
                       setEvents(prev => prev.filter(item => item.id !== ev.id));
                     }}>Exit Tournament</button>
                   )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gating Modal (Requirement 5) */}
      {gateOpen && (
        <div className={styles.exitOverlay}>
          <div className={styles.exitModal}>
            <h2 className={styles.exitTitle}>Entry Restricted</h2>
            <p className={styles.exitBody}>{gateReason}</p>
            <div className={styles.exitActions}>
              {activeEvent?.requiresCheckIn && !activeEvent.checkedIn && (
                <button className={styles.primaryBtn} onClick={() => {
                  setEvents(prev => prev.map(e => e.id === activeEventId ? {...e, checkedIn: true} : e));
                  setGateOpen(false);
                }}>Check-in Now</button>
              )}
              {activeEvent?.requiresRSVP && activeEvent.rsvp !== 'accepted' && (
                <button className={styles.primaryBtn} onClick={() => {
                  setEvents(prev => prev.map(e => e.id === activeEventId ? {...e, rsvp: 'accepted'} : e));
                  setGateOpen(false);
                }}>Accept Invite</button>
              )}
              <button className={styles.secondaryBtn} onClick={() => setGateOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (screen === 'quiz') return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.playHeader}>
          <div className={styles.playTitleBlock}>
            <div className={styles.tournamentTitle}>{activeEvent.tournamentTitle}</div>
            <div className={styles.roundTitle}>{activeEvent.roundTitle}</div>
          </div>
          <div className={styles.playHeaderRight}>
             <div className={styles.progressPill}>Q {questionIndex + 1} / {questions.length}</div>
             <div className={styles.timerPill}>
               {activeEvent.mode === 'individual' 
                 ? formatDuration(activeEvent.endAtMs - nowMs) 
                 : formatDuration(townhallTimerEnds - nowMs)}
             </div>
             <div className={styles.scorePill}>Score: {score}</div>
             <button className={styles.secondaryBtn} onClick={() => alert('Replay media (dummy)')}>Replay Audio/Video</button>
             <button className={styles.dangerBtn} onClick={() => setExitWarnOpen(true)}>Exit</button>
          </div>
        </div>

        {questionIndex === 0 && <div className={styles.instructions}>{activeEvent.instructions}</div>}
        <div className={styles.instructions} style={{ marginTop: 10 }}>
          Scoring: {questions?.[questionIndex]?.scoringRule || activeEvent.scoringRule}
        </div>

        <div className={styles.questionCard}>
          <div className={styles.questionBody}>
            <h2 className={styles.questionText}>{questions[questionIndex].text}</h2>
            <div className={styles.answers}>
              {questions[questionIndex].options.map((opt, i) => (
                <button 
                  key={i} 
                  disabled={townhallLocked}
                  className={`${styles.answerOption} ${selectedAnswer === i ? styles.answerSelected : ''}`}
                  onClick={() => setSelectedAnswer(i)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className={styles.townhallSubmitRow}>
               {activeEvent.mode === 'townhall' && (
                 <button className={styles.secondaryBtn} onClick={() => setAdminRevealed(true)}>Show Answer (Admin)</button>
               )}
               <button className={styles.primaryBtn} disabled={selectedAnswer === null} onClick={handleNext}>
                 {activeEvent.mode === 'townhall' ? 'Submit Reply' : 'Next Question'}
               </button>
            </div>

            {adminRevealed && (
              <div className={styles.instructions} style={{borderColor: 'green', marginTop: 20}}>
                Correct Answer: {questions[questionIndex].options[questions[questionIndex].correct]}
              </div>
            )}
          </div>
        </div>
      </div>

      {exitWarnOpen && (
        <div className={styles.exitOverlay}>
          <div className={styles.exitModal}>
            <h2 className={styles.exitTitle}>Exit Quiz?</h2>
            <p className={styles.exitBody}>Your progress will be lost if you exit mid-way.</p>
            <div className={styles.exitActions}>
              <button className={styles.dangerBtn} onClick={() => setScreen('tiles')}>Exit Anyway</button>
              <button className={styles.secondaryBtn} onClick={() => setExitWarnOpen(false)}>Stay</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (screen === 'complete') return (
    <div className={styles.page}>
      <div className={styles.container} style={{ textAlign: 'center', paddingTop: 100 }}>
        <div className={styles.completion}>
          <h1 className={styles.completionTitle}>
            {activeEvent.mode === 'individual' ? 'Quiz Completed!' : 'Thank You!'}
          </h1>
          <p className={styles.completionSub}>
            {activeEvent.mode === 'individual' ? 'Your performance was:' : 'Your response has been recorded.'}
          </p>
          {activeEvent.mode === 'individual' && (
            <>
              <div className={styles.scoreBig}>{score}</div>
              <div className={styles.adjective}>{score >= 20 ? 'EXCELLENT' : 'GOOD JOB'}</div>
            </>
          )}
          <div style={{marginTop: 30}}>
            <button className={styles.primaryBtn} onClick={() => setScreen('tiles')}>Back to Home</button>
          </div>
        </div>
      </div>
    </div>
  );
}