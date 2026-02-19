import React, { useEffect, useMemo, useState } from 'react';
import styles from '../styles/play.module.css';

import WinRecordPanel from './WinRecordPanel';
import Header from '../components/Header/Header';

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

  const [isPlayerRole] = useState(() => {
    try {
      return (localStorage.getItem('userRole') || '').toLowerCase() === 'player';
    } catch {
      return false;
    }
  });

  const [playerInitials] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      const user = raw ? JSON.parse(raw) : null;
      const name = (user?.name || user?.email || '').toString().trim();
      if (!name) return 'AU';
      const parts = name.split(/\s+/).filter(Boolean);
      const initials = `${(parts[0]?.[0] || '').toUpperCase()}${(parts[1]?.[0] || '').toUpperCase()}`.trim();
      return initials || (name[0] || 'A').toUpperCase();
    } catch {
      return 'AU';
    }
  });

  const [tournamentsLoading, setTournamentsLoading] = useState(false);
  const [tournamentsError, setTournamentsError] = useState('');

  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState('');
  const [lastQuestionsRoundId, setLastQuestionsRoundId] = useState(null);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedScore, setSubmittedScore] = useState(null);

  // Global Timer Ticker
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // 1. SCREEN STATE
  const [screen, setScreen] = useState('tiles'); // tiles, instructions, quiz, complete

  // 2. DATA STATE (MOCKING DATABASE)
  const baseNow = useMemo(() => Date.now(), []);
  const baseStart = useMemo(() => baseNow + 14 * 60 * 1000 + 5000, [baseNow]); // Starts in ~15 mins
  const [events, setEvents] = useState([
    {
      id: 'ev-1',
      tournamentTitle: 'ZdotAPPS Quiz Tournament ICC T20 WC',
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

  useEffect(() => {
    let cancelled = false;

    const loadMyTournaments = async () => {
      setTournamentsError('');
      setTournamentsLoading(true);

      try {
        let user = null;
        try {
          user = JSON.parse(localStorage.getItem('user') || 'null');
        } catch {
          user = null;
        }

        const participantId = user?.participant_id;
        if (!participantId) {
          throw new Error('Participant not found. Please login as player.');
        }

        const resp = await fetch('/api/quiz_standardization/participate/my-tournaments/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            participant_id: participantId,
          }),
        });

        const data = await resp.json().catch(() => null);
        if (!resp.ok) {
          const message = (data && (data.message || data.detail)) || 'Failed to load tournaments';
          throw new Error(message);
        }

        const tournaments = Array.isArray(data?.tournaments) ? data.tournaments : [];
        const mappedEvents = tournaments.flatMap((t) => {
          const rounds = Array.isArray(t?.rounds) ? t.rounds : [];
          if (!rounds.length) {
            return [
              {
                id: `t-${t?.id_tournament ?? Math.random().toString(16).slice(2)}`,
                tournamentTitle: t?.tournament_name || 'Tournament',
                roundTitle: 'Round',
                mode: 'individual',
                startAtMs: Date.now() - 60 * 1000,
                endAtMs: Date.now() + 60 * 60 * 1000,
                requiresCheckIn: false,
                requiresRSVP: false,
                rsvp: 'accepted',
                checkedIn: true,
                allowLateEntry: true,
                isEligible: true,
                removed: false,
                instructions: 'Answer all questions. You have one attempt.',
                scoringRule: '+10 per correct answer',
              },
            ];
          }

          return rounds.map((r) => ({
            id: `t-${t?.id_tournament}-r-${r?.id_tround}`,
            tournamentTitle: t?.tournament_name || 'Tournament',
            roundTitle: r?.round_name ? `Round ${r?.round_number}: ${r.round_name}` : `Round ${r?.round_number || ''}`,
            mode: 'individual',
            startAtMs: Date.now() - 60 * 1000,
            endAtMs: Date.now() + 60 * 60 * 1000,
            requiresCheckIn: false,
            requiresRSVP: false,
            rsvp: 'accepted',
            checkedIn: true,
            allowLateEntry: true,
            isEligible: true,
            removed: false,
            instructions: 'Answer all questions. You have one attempt.',
            scoringRule: '+10 per correct answer',
            id_tournament: t?.id_tournament,
            id_tround: r?.id_tround,
            round_number: r?.round_number,
          }));
        });

        if (!cancelled) {
          setEvents(mappedEvents);
        }
      } catch (e) {
        if (!cancelled) {
          setTournamentsError(e?.message || 'Failed to load tournaments');
        }
      } finally {
        if (!cancelled) {
          setTournamentsLoading(false);
        }
      }
    };

    loadMyTournaments();
    return () => {
      cancelled = true;
    };
  }, []);

  // Player Stats
  const [playerStats] = useState({
    totalMatches: 12,
    wins: 8,
    winRate: '66.7%',
    recentMatches: [
      {
        id: 1,
        tournament: 'Global Tech Cup 2026',
        round: 'Round 1: Logic & Speed',
        score: 85,
        leaderboardPosition: 3,
        status: 'completed'
      },
      {
        id: 2,
        tournament: 'Company Townhall',
        round: 'Live Q&A Session',
        score: 72,
        leaderboardPosition: 7,
        status: 'completed'
      },
      {
        id: 3,
        tournament: 'Word Masters 2026',
        round: 'Round 2: Wordplay',
        score: 0,
        leaderboardPosition: '--',
        status: 'upcoming'
      }
    ]
  });

  // 3. QUIZ SESSION STATE
  const [activeEventId, setActiveEventId] = useState(null);
  const activeEvent = useMemo(() => events.find(e => e.id === activeEventId), [events, activeEventId]);
  
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [quizStartedAt, setQuizStartedAt] = useState(null);
  const [quizFlowType, setQuizFlowType] = useState('one-by-one'); // 'one-by-one' or 'one-shot'
  const [answerSheet, setAnswerSheet] = useState([]);
  
  // Townhall Specifics
  const [townhallTimerEnds, setTownhallTimerEnds] = useState(null);
  const [townhallLocked, setTownhallLocked] = useState(false);
  const [adminRevealed, setAdminRevealed] = useState(false);
  
  // Media replay state
  const [mediaReplaying, setMediaReplaying] = useState(false);

  // 4. MODALS/GATING
  const [gateOpen, setGateOpen] = useState(false);
  const [gateReason, setGateReason] = useState('');
  const [exitWarnOpen, setExitWarnOpen] = useState(false);
  const [tournamentExitOpen, setTournamentExitOpen] = useState(false);
  const [tournamentToExit, setTournamentToExit] = useState(null);

  const [questions, setQuestions] = useState(() => {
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
  });

  /**
   * LOGIC HANDLERS
   */

  // Entry gating (no auth required, just eligibility checks)
  const tryEnterEvent = async (event) => {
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
    setQuestionsError('');

    const roundId = event?.id_tround;
    if (roundId) {
      setLastQuestionsRoundId(roundId);
      setQuestionsLoading(true);
      try {
        const resp = await fetch('/api/quiz_standardization/participate/round/questions/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            round_id: roundId,
          }),
        });

        const data = await resp.json().catch(() => null);
        try {
          console.log('[round/questions] round_id:', roundId);
          console.log('[round/questions] status:', resp.status);
          console.log('[round/questions] response:', data);
        } catch {
        }
        if (!resp.ok) {
          const message = (data && (data.message || data.detail)) || 'Failed to load questions';
          throw new Error(message);
        }

        const apiQuestions = Array.isArray(data?.questions) ? data.questions : [];
        const mappedQuestions = apiQuestions.map((q) => {
          const options = [q?.option1, q?.option2, q?.option3, q?.option4, q?.option5].filter(Boolean);
          const rightIndex1Based = Number(q?.right_answer_index);
          const correct = Number.isFinite(rightIndex1Based) ? Math.max(0, rightIndex1Based - 1) : 0;
          return {
            id: q?.id_trquestion ?? `q-${Math.random().toString(16).slice(2)}`,
            text: q?.question_text || '',
            options,
            correct,
            scoringRule: '+10 per correct answer',
            id_trquestion: q?.id_trquestion,
          };
        });

        if (mappedQuestions.length) {
          setQuestions(mappedQuestions);
        } else {
          throw new Error('No questions found for this round');
        }
      } catch (e) {
        setQuestionsError(e?.message || 'Failed to load questions');
        setGateReason(e?.message || 'Failed to load questions');
        setGateOpen(true);
        return;
      } finally {
        setQuestionsLoading(false);
      }
    }

    startQuiz(event);
  };

  const startQuiz = (event) => {
    setActiveEventId(event.id);
    if (event.mode === 'individual') {
      setScreen('instructions'); // Show instructions first for individual mode
    } else {
      setScreen('quiz');
      setQuizStartedAt(Date.now());
      setQuestionIndex(0);
      setScore(0);
      startTownhallQuestion();
    }
  };

  const handleStartQuiz = () => {
    setScreen('quiz');
    setQuizStartedAt(Date.now());
    setQuestionIndex(0);
    setScore(0);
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

  const handleNext = async () => {
    setSubmitError('');

    const currentQuestion = questions?.[questionIndex];
    const questionId = currentQuestion?.id_trquestion ?? currentQuestion?.id;

    let nextAnswerSheet = Array.isArray(answerSheet) ? [...answerSheet] : [];

    if (questionId !== undefined && questionId !== null && selectedAnswer !== null) {
      const selectedOption1Based = Number(selectedAnswer) + 1;

      const idx = nextAnswerSheet.findIndex((a) => a?.question_id === questionId);
      const row = { question_id: questionId, selected_option: selectedOption1Based };
      if (idx >= 0) nextAnswerSheet[idx] = row;
      else nextAnswerSheet.push(row);

      setAnswerSheet(nextAnswerSheet);
    }

    // Scoring
    const isCorrect = selectedAnswer === questions[questionIndex].correct;
    const points = activeEvent.mode === 'individual' ? 10 : 5;
    if (isCorrect) setScore(s => s + points);

    if (questionIndex < questions.length - 1) {
      setQuestionIndex(q => q + 1);
      setSelectedAnswer(null);
      if (activeEvent.mode === 'townhall') startTownhallQuestion();
    } else {
      const roundId = activeEvent?.id_tround;

      let user = null;
      try {
        user = JSON.parse(localStorage.getItem('user') || 'null');
      } catch {
        user = null;
      }
      const participantId = user?.participant_id;

      if (!roundId || !participantId) {
        setSubmittedScore(null);
        setSubmitError('Missing round or participant. Please login again.');
        setScreen('complete');
        return;
      }

      const startedAt = quizStartedAt || Date.now();
      const timeTakenSeconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

      setSubmitLoading(true);
      try {
        const payload = {
          round_id: roundId,
          participant_id: participantId,
          time_taken: timeTakenSeconds,
          answers: nextAnswerSheet,
        };

        const resp = await fetch('/api/quiz_standardization/participate/submit/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await resp.json().catch(() => null);
        if (!resp.ok) {
          const message = (data && (data.message || data.detail)) || 'Submit failed';
          throw new Error(message);
        }

        if (data && typeof data.score !== 'undefined' && data.score !== null) {
          setSubmittedScore(Number(data.score));
        } else {
          setSubmittedScore(null);
        }
      } catch (e) {
        setSubmittedScore(null);
        setSubmitError(e?.message || 'Submit failed');
      } finally {
        setSubmitLoading(false);
        setScreen('complete');
      }
    }
  };

  const handleReplayMedia = () => {
    setMediaReplaying(true);
    // Simulate media replay - in real implementation, this would replay actual audio/video
    setTimeout(() => {
      setMediaReplaying(false);
      alert('Media replayed successfully! (In real app, audio/video would play again)');
    }, 1000);
  };

  const handleTournamentExit = (event) => {
    setTournamentToExit(event);
    setTournamentExitOpen(true);
  };

  const confirmTournamentExit = () => {
    if (tournamentToExit) {
      setEvents(prev => prev.filter(item => item.id !== tournamentToExit.id));
      setTournamentExitOpen(false);
      setTournamentToExit(null);
      // In real app, this would also call API to remove player from tournament
      alert(`You have successfully exited "${tournamentToExit.tournamentTitle}"`);
    }
  };

  const cancelTournamentExit = () => {
    setTournamentExitOpen(false);
    setTournamentToExit(null);
  };

  const resetQuizProgress = () => {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizStartedAt(null);
    setAnswerSheet([]);
    setSubmittedScore(null);
    setSubmitError('');
    setTownhallLocked(false);
    setAdminRevealed(false);
    setMediaReplaying(false);
  };

  const exitQuiz = () => {
    resetQuizProgress();
    setScreen('tiles');
    setExitWarnOpen(false);
  };

  /**
   * RENDER HELPERS
   */

  if (screen === 'tiles') return (
    <div className={styles.page}>
      {isPlayerRole ? (
        <Header
          title="Player Arena"
          showNewButton={false}
          showSearch={false}
          userInitials={playerInitials}
        />
      ) : null}

      <div style={{ display: 'flex', gap: '20px', maxWidth: '1400px', margin: '0 auto', padding: '20px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <h1 className={styles.title}>Your Tournaments</h1>
          {tournamentsLoading ? (
            <div className={styles.tileDesc} style={{ marginBottom: 10 }}>Loading tournaments...</div>
          ) : null}
          {tournamentsError ? (
            <div className={styles.tileDesc} style={{ marginBottom: 10, color: 'crimson' }}>{tournamentsError}</div>
          ) : null}
          {questionsLoading ? (
            <div className={styles.tileDesc} style={{ marginBottom: 10 }}>Loading questions...</div>
          ) : null}
          {questionsError ? (
            <div className={styles.tileDesc} style={{ marginBottom: 10, color: 'crimson' }}>{questionsError}</div>
          ) : null}
          {lastQuestionsRoundId ? (
            <div className={styles.tileDesc} style={{ marginBottom: 10 }}>
              Round Id: {lastQuestionsRoundId}
            </div>
          ) : null}
          <div className={styles.grid}>
            {events.map(ev => {
              const status = getEventStatus(ev, nowMs);
              const isWithin15 = status === 'upcoming' && (ev.startAtMs - nowMs < 15 * 60 * 1000);
              const isEnabled = status === 'live' && ev.isEligible && !ev.removed;
              
              // Automatically hide tiles for removed/ineligible players
              if (ev.removed || !ev.isEligible) {
                return null; // Don't render the tile at all
              }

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
                         handleTournamentExit(ev);
                       }}>Exit Tournament</button>
                     )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <WinRecordPanel playerStats={playerStats} />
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

  if (screen === 'instructions') return (
    <div className={styles.page}>
      {isPlayerRole ? (
        <Header
          title="Player Arena"
          showNewButton={false}
          showSearch={false}
          userInitials={playerInitials}
        />
      ) : null}

      <div className={styles.container} style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
        <div className={styles.instructionsHeader}>
          <h1 className={styles.tournamentTitle} style={{ textAlign: 'center', marginBottom: '10px' }}>
            🏆 {activeEvent.tournamentTitle}
          </h1>
          <h2 className={styles.roundTitle} style={{ textAlign: 'center', marginBottom: '30px' }}>
            📋 {activeEvent.roundTitle}
          </h2>
        </div>

        <div className={styles.instructionsCard} style={{ 
          backgroundColor: '#fff', 
          border: '2px solid #4caf50', 
          borderRadius: '12px', 
          padding: '30px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
        }}>
          <h3 style={{ color: '#2e7d32', marginBottom: '20px', textAlign: 'center' }}>
            📝 Quiz Instructions
          </h3>
          
          <div className={styles.instructionsContent}>
            <div style={{ marginBottom: '20px' }}>
              <strong>📖 General Instructions:</strong>
              <ul style={{ margin: '10px 0 0 20px', color: '#333' }}>
                <li>Read each question carefully before answering</li>
                <li>Once submitted, you cannot go back to previous questions</li>
                <li>The timer will continue running until you complete all questions</li>
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <strong>🎯 Scoring Information:</strong>
              <ul style={{ margin: '10px 0 0 20px', color: '#333' }}>
                <li>Each correct answer: +10 points</li>
                <li>Total questions: {questions.length}</li>
                <li>Total possible score: {questions.length * 10} points</li>
                <li>No negative marking for wrong answers</li>
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <strong>⏱️ Time Information:</strong>
              <ul style={{ margin: '10px 0 0 20px', color: '#333' }}>
                <li>Quiz duration: 20 minutes</li>
                <li>Timer starts when you click "Start Quiz"</li>
                <li>Quiz will auto-submit when time expires</li>
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <strong>🔄 Replay Option:</strong>
              <p style={{ margin: '10px 0 0 0', color: '#333' }}>
                If a question contains audio or video content, you can replay it using the "Replay Audio/Video" button.
              </p>
            </div>

            <div style={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '6px', padding: '15px', marginTop: '20px' }}>
              <strong style={{ color: '#856404' }}>⚠️ Important:</strong>
              <p style={{ margin: '5px 0 0 0', color: '#856404' }}>
                Make sure you have a stable internet connection. Your progress will be lost if you exit the quiz midway.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.instructionsActions} style={{ textAlign: 'center', marginTop: '30px' }}>
          <button className={styles.secondaryBtn} onClick={() => setScreen('tiles')} style={{ marginRight: '15px' }}>
            ← Back to Tournaments
          </button>
          <button className={styles.primaryBtn} onClick={handleStartQuiz} style={{ fontSize: '18px', padding: '12px 30px' }}>
            🚀 Start Quiz
          </button>
        </div>
      </div>
    </div>
  );

  if (screen === 'quiz') return (
    <div className={styles.page}>
      {isPlayerRole ? (
        <Header
          title="Player Arena"
          showNewButton={false}
          showSearch={false}
          userInitials={playerInitials}
        />
      ) : null}

      <div className={styles.container}>
        <div className={styles.playHeader}>
          <div className={styles.playTitleBlock}>
            <div className={styles.tournamentTitle}>
              🏆 {activeEvent.tournamentTitle}
            </div>
            <div className={styles.roundTitle}>
              📋 {activeEvent.roundTitle}
            </div>
            <div className={styles.modeInfo}>
              Mode: <strong>{activeEvent.mode === 'individual' ? 'Individual Quiz' : 'Townhall Q&A'}</strong>
            </div>
          </div>
          <div className={styles.playHeaderRight}>
             <div className={styles.progressPill}>Q {questionIndex + 1} / {questions.length}</div>
             <div className={styles.timerPill}>
               ⏱️ {activeEvent.mode === 'individual' 
                 ? formatDuration(activeEvent.endAtMs - nowMs) 
                 : formatDuration(townhallTimerEnds - nowMs)}
             </div>
             <div className={styles.scorePill}>🎯 Score: {score}</div>
             <button className={styles.secondaryBtn} onClick={handleReplayMedia} disabled={mediaReplaying}>
               {mediaReplaying ? 'Replaying...' : '🔄 Replay Audio/Video'}
             </button>
             <button className={styles.dangerBtn} onClick={() => setExitWarnOpen(true)}>🚪 Exit</button>
          </div>
        </div>

        {questionIndex === 0 && <div className={styles.instructions}>{activeEvent.instructions}</div>}
        
        {/* One-shot flow total questions display */}
        {quizFlowType === 'one-shot' && questionIndex === 0 && (
          <div className={styles.instructions} style={{ backgroundColor: '#f0f8ff', borderColor: '#0066cc' }}>
            <strong>Total Questions:</strong> {questions.length} questions in this quiz
          </div>
        )}
        
        {/* Enhanced scoring rules display */}
        <div className={styles.scoringInfo} style={{ marginTop: 10, backgroundColor: '#fff9e6', border: '1px solid #ffd700', borderRadius: '8px', padding: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>📊</span>
            <div>
              <strong>Current Question Scoring:</strong> {questions?.[questionIndex]?.scoringRule || activeEvent.scoringRule}
              {activeEvent.mode === 'individual' && (
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  Total Possible Score: {questions.length * 10} points
                </div>
              )}
            </div>
          </div>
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
               <button className={styles.primaryBtn} disabled={selectedAnswer === null || submitLoading} onClick={handleNext}>
                 {submitLoading ? 'Submitting...' : (activeEvent.mode === 'townhall' ? 'Submit Reply' : 'Next Question')}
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
            <p className={styles.exitBody}>Are you sure you want to exit? Your progress will be lost if you exit mid-way.</p>
            <div className={styles.exitWarning}>
              <strong>Warning:</strong> You will lose all your progress and cannot rejoin this quiz session.
            </div>
            <div className={styles.exitActions}>
              <button className={styles.dangerBtn} onClick={exitQuiz}>Exit Anyway</button>
              <button className={styles.secondaryBtn} onClick={() => setExitWarnOpen(false)}>Stay & Continue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (screen === 'complete') return (
    <div className={styles.page}>
      {isPlayerRole ? (
        <Header
          title="Player Arena"
          showNewButton={false}
          showSearch={false}
          userInitials={playerInitials}
        />
      ) : null}

      <div className={styles.container} style={{ textAlign: 'center', paddingTop: 100 }}>
        <div className={styles.completion}>
          <h1 className={styles.completionTitle}>
            {activeEvent.mode === 'individual' ? 'Quiz Completed!' : 'Thank You!'}
          </h1>
          <p className={styles.completionSub}>
            {activeEvent.mode === 'individual' ? 'Your performance was:' : 'Your response has been recorded.'}
          </p>
          {submitLoading ? (
            <div className={styles.tileDesc} style={{ marginTop: 10 }}>Submitting your answers...</div>
          ) : null}
          {submitError ? (
            <div className={styles.tileDesc} style={{ marginTop: 10, color: 'crimson' }}>{submitError}</div>
          ) : null}

          {activeEvent.mode === 'individual' && (
            <>
              <div className={styles.scoreBig}>{submittedScore !== null ? submittedScore : score}</div>
              <div className={styles.adjective}>{(submittedScore !== null ? submittedScore : score) >= 20 ? 'EXCELLENT' : 'GOOD JOB'}</div>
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
