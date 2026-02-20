import { useEffect, useMemo, useState } from 'react'
import styles from '../../styles/quiz/playeradmin.module.css'
import '../../styles/quiz/Analytics.css'

const pad2 = (n) => String(n).padStart(2, '0')

const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`
}

const getRoundStatus = (round, nowMs) => {
  if (nowMs < round.quizStartAtMs) return 'upcoming'
  if (nowMs >= round.quizStartAtMs && nowMs <= round.quizEndAtMs) return 'live'
  return 'ended'
}

export default function PlayerAdmin() {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const [baseStart] = useState(() => Date.now() + 12 * 60 * 1000)

  const [rounds, setRounds] = useState([
    {
      id: 'r-1',
      title: 'Round 1: Logic & Speed',
      mode: 'individual',
      quizStartAtMs: baseStart,
      quizEndAtMs: baseStart + 20 * 60 * 1000,
      registrationCloseAtMs: baseStart - 2 * 60 * 1000,
      registrationOpen: true,
      allowLateEntry: false,
      leaderboardAutoPublic: false,
      leaderboardVisibleNow: false,
      organisationAnalytics: {
        organisations: [{ label: 'LifeCykul', count: 58 }, { label: 'ZdotApps', count: 34 }],
        locations: [{ label: 'Colombo', count: 52 }, { label: 'Bangalore', count: 40 }],
        departments: [{ label: 'Engineering', count: 44 }, { label: 'Sales', count: 22 }, { label: 'HR', count: 10 }]
      },
      leaderboard: []
    },
    {
      id: 'r-2',
      title: 'Round 2: Audio/Video Challenge',
      mode: 'individual',
      quizStartAtMs: baseStart + 35 * 60 * 1000,
      quizEndAtMs: baseStart + 55 * 60 * 1000,
      registrationCloseAtMs: baseStart + 30 * 60 * 1000,
      registrationOpen: true,
      allowLateEntry: true,
      leaderboardAutoPublic: false,
      leaderboardVisibleNow: false,
      organisationAnalytics: {
        organisations: [{ label: 'LifeCykul', count: 40 }, { label: 'ZdotApps', count: 22 }],
        locations: [{ label: 'Colombo', count: 25 }, { label: 'Bangalore', count: 37 }],
        departments: [{ label: 'Engineering', count: 34 }, { label: 'Sales', count: 18 }, { label: 'HR', count: 10 }]
      },
      leaderboard: []
    }
  ])

  const [selectedRoundId, setSelectedRoundId] = useState('r-1')
  const effectiveRounds = useMemo(() => {
    return rounds.map((r) => {
      if (!r.registrationOpen) return r
      if (nowMs >= r.registrationCloseAtMs) return { ...r, registrationOpen: false }
      return r
    })
  }, [rounds, nowMs])

  const selectedRound = useMemo(() => effectiveRounds.find(r => r.id === selectedRoundId), [effectiveRounds, selectedRoundId])

  const readyIndividualRounds = useMemo(() => {
    return effectiveRounds.filter(r => r.mode === 'individual')
  }, [effectiveRounds])

  const extendStart = (mins) => {
    if (!selectedRound) return
    setRounds(prev => prev.map(r => {
      if (r.id !== selectedRound.id) return r
      return {
        ...r,
        quizStartAtMs: r.quizStartAtMs + mins * 60 * 1000,
        quizEndAtMs: r.quizEndAtMs + mins * 60 * 1000,
        registrationCloseAtMs: r.registrationCloseAtMs + mins * 60 * 1000,
      }
    }))
  }

  const extendEnd = (mins) => {
    if (!selectedRound) return
    setRounds(prev => prev.map(r => (r.id === selectedRound.id ? { ...r, quizEndAtMs: r.quizEndAtMs + mins * 60 * 1000 } : r)))
  }

  const endQuizNow = () => {
    if (!selectedRound) return
    setRounds(prev => prev.map(r => (r.id === selectedRound.id ? { ...r, quizEndAtMs: Math.min(r.quizEndAtMs, Date.now()) } : r)))
  }

  const toggleRegistration = () => {
    if (!selectedRound) return
    setRounds(prev => prev.map(r => (r.id === selectedRound.id ? { ...r, registrationOpen: !r.registrationOpen } : r)))
  }

  const toggleAutoPublic = () => {
    if (!selectedRound) return
    setRounds(prev => prev.map(r => (r.id === selectedRound.id ? { ...r, leaderboardAutoPublic: !r.leaderboardAutoPublic } : r)))
  }

  const toggleVisibleNow = () => {
    if (!selectedRound) return
    setRounds(prev => prev.map(r => (r.id === selectedRound.id ? { ...r, leaderboardVisibleNow: !r.leaderboardVisibleNow } : r)))
  }

  const completeAndConfirm = () => {
    if (!selectedRound) return
    alert('Confirmed: leaderboard display settings applied and next-round actions executed (dummy).')
  }

  const [liveMode, setLiveMode] = useState(false)
  const [audienceMode, setAudienceMode] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  const mockQuestions = [
    {
      text: "What is the capital of France?",
      options: [
        { id: 'A', text: "London" },
        { id: 'B', text: "Berlin" },
        { id: 'C', text: "Paris", isCorrect: true },
        { id: 'D', text: "Madrid" }
      ],
      hint: "Known as the City of Light"
    },
    {
      text: "Which planet is known as the Red Planet?",
      options: [
        { id: 'A', text: "Venus" },
        { id: 'B', text: "Mars", isCorrect: true },
        { id: 'C', text: "Jupiter" },
        { id: 'D', text: "Saturn" }
      ],
      hint: "Named after the Roman god of war"
    },
    {
      text: "What is the largest ocean on Earth?",
      options: [
        { id: 'A', text: "Atlantic Ocean" },
        { id: 'B', text: "Indian Ocean" },
        { id: 'C', text: "Pacific Ocean", isCorrect: true },
        { id: 'D', text: "Arctic Ocean" }
      ],
      hint: "Covers about 30% of Earth's surface"
    }
  ]

  const mockLeaderboard = [
    { id: 1, name: "Team Alpha", score: 450 },
    { id: 2, name: "Quiz Masters", score: 420 },
    { id: 3, name: "Brain Busters", score: 390 },
  ]

  const currentMockQuestion = mockQuestions[currentQuestionIndex]

  const goToPreviousQuestion = () => {
    setCurrentQuestionIndex(prev => Math.max(0, prev - 1))
  }

  const goToNextQuestion = () => {
    setCurrentQuestionIndex(prev => Math.min(mockQuestions.length - 1, prev + 1))
  }

  if (!selectedRound) return null

  const status = getRoundStatus(selectedRound, nowMs)
  const untilStart = selectedRound.quizStartAtMs - nowMs
  const untilEnd = selectedRound.quizEndAtMs - nowMs

  const leaderboardRows = (selectedRound.leaderboard || [])
    .slice()
    .sort((a, b) => (b.score || 0) - (a.score || 0))

  // Live Mode UI
  if (liveMode) {
    return (
      <div className={styles.page}>
        <div className="round-details-panel live-mode" style={{ margin: '20px', padding: '20px', background: '#1a1d29', borderRadius: '12px' }}>
          <div className="live-header">
            <button className="exit-live-btn" onClick={() => setLiveMode(false)}>
              <i className="fas fa-arrow-left"></i> Exit Live Mode
            </button>
            <div className="live-title-section">
              <div className="live-title">{selectedRound?.title || 'Round'} - Live</div>
              <div className="live-subtitle">Moderator Control Panel</div>
            </div>
            <div className="live-mode-toggle">
              <button 
                className={`mode-btn ${!audienceMode ? 'active' : ''}`}
                onClick={() => setAudienceMode(false)}
              >
                Competition Mode
              </button>
              <button 
                className={`mode-btn ${audienceMode ? 'active' : ''}`}
                onClick={() => setAudienceMode(true)}
              >
                Audience Mode
              </button>
            </div>
            <div className="live-badge">
              <span className="live-dot"></span>
              LIVE
            </div>
          </div>

          <div className="live-content">
            <div className="question-area">
              <div className="question-nav-header">
                <div className="current-question-badge">Current Question {currentQuestionIndex + 1}/{mockQuestions.length}</div>
                <div className="question-nav-buttons">
                  <button 
                    className="nav-btn prev-btn" 
                    onClick={goToPreviousQuestion}
                    disabled={currentQuestionIndex === 0}
                  >
                    <i className="fas fa-chevron-left"></i> Previous
                  </button>
                  <button 
                    className="nav-btn next-btn" 
                    onClick={goToNextQuestion}
                    disabled={currentQuestionIndex === mockQuestions.length - 1}
                  >
                    Next <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              </div>
              <h2 className="question-text">{currentMockQuestion.text}</h2>
              
              <div className="options-grid">
                {currentMockQuestion.options.map((option) => (
                  <button key={option.id} className="option-btn">
                    <span className="option-letter">{option.id}</span>
                    <span className="option-text">{option.text}</span>
                  </button>
                ))}
              </div>

              <div className="hint-box">
                <div className="hint-header">
                  <i className="fas fa-lightbulb"></i>
                  <span>Hint Available</span>
                </div>
                <p>{currentMockQuestion.hint}</p>
              </div>

              <div className="answer-box">
                <div className="answer-header">
                  <i className="fas fa-check-circle"></i>
                  <span>Answer</span>
                </div>
                <p>
                  {currentMockQuestion.options.find(opt => opt.isCorrect)?.id}) {currentMockQuestion.options.find(opt => opt.isCorrect)?.text}
                </p>
              </div>
            </div>

            <div className="controls-area">
              <div className="control-buttons">
                <button className="ctrl-btn orange"><i className="fas fa-lightbulb"></i> Show Clue</button>
                <button className="ctrl-btn blue"><i className="fas fa-plus"></i> Bonus Points</button>
                <button className="ctrl-btn red"><i className="fas fa-forward"></i> Pass Question</button>
                <button className="ctrl-btn green"><i className="fas fa-eye"></i> Show Answer</button>
                <button className="ctrl-btn purple"><i className="fas fa-chart-bar"></i> Show Responses</button>
                <button className="ctrl-btn pink"><i className="fas fa-smile"></i> Result Emojis</button>
              </div>

              <div className="quick-leaderboard">
                <h3><i className="fas fa-trophy"></i> Quick Leaderboard</h3>
                {mockLeaderboard.map((team, idx) => (
                  <div key={team.id} className="leaderboard-row">
                    <span className="rank">{idx + 1}</span>
                    <span className="team">{team.name}</span>
                    <span className="score">{team.score}</span>
                  </div>
                ))}
                <button className="full-lb-btn">Full Leaderboard</button>
              </div>
            </div>
          </div>

          <div className="live-timer-bar">
            <div className="timer-progress"></div>
            <span>Time Left: 30s</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>Play - Admin</div>
          <h1 className={styles.title}>Ready to Play Rounds - Individual</h1>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.left}>
          <div className={styles.panelTitle}>Rounds</div>
          <div className={styles.roundList}>
            {readyIndividualRounds.map(r => {
              const s = getRoundStatus(r, nowMs)
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`${styles.roundItem} ${r.id === selectedRoundId ? styles.roundItemActive : ''}`}
                  onClick={() => setSelectedRoundId(r.id)}
                >
                  <div className={styles.roundName}>{r.title}</div>
                  <div className={styles.roundMeta}>
                    <span className={`${styles.badge} ${s === 'live' ? styles.badgeLive : s === 'upcoming' ? styles.badgeUpcoming : styles.badgeEnded}`}>{s.toUpperCase()}</span>
                    <span className={styles.metaText}>Reg: {r.registrationOpen ? 'OPEN' : 'CLOSED'}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className={styles.right}>
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <div>
                <div className={styles.panelTitle}>Selected Round</div>
                <div className={styles.selectedTitle}>{selectedRound.title}</div>
              </div>
              <div className={styles.actionsRow}>
                <button type="button" className={styles.btnGhost} onClick={() => extendStart(5)} disabled={status !== 'upcoming'}>Extend Start +5m</button>
                <button type="button" className={styles.btnGhost} onClick={() => extendStart(1)} disabled={status !== 'upcoming'}>Extend Start +1m</button>
                <button type="button" className={styles.btnGhost} onClick={() => extendEnd(5)} disabled={status !== 'live'}>Extend End +5m</button>
                <button type="button" className={styles.btnDanger} onClick={endQuizNow} disabled={status !== 'live'}>End Now</button>
                {(status === 'live' || status === 'upcoming') && (
                  <button type="button" className="live-mode-btn" onClick={() => setLiveMode(true)}>
                    <i className="fas fa-play-circle"></i> Live Mode
                  </button>
                )}
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.card}>
                <div className={styles.cardTitle}>Quiz Start</div>
                <div className={styles.bigValue}>{status === 'upcoming' ? formatDuration(untilStart) : 'STARTED'}</div>
                <div className={styles.smallValue}>Start time: {new Date(selectedRound.quizStartAtMs).toLocaleString()}</div>
              </div>
              <div className={styles.card}>
                <div className={styles.cardTitle}>Quiz End</div>
                <div className={styles.bigValue}>{status === 'live' ? formatDuration(untilEnd) : status === 'upcoming' ? formatDuration(selectedRound.quizEndAtMs - nowMs) : 'ENDED'}</div>
                <div className={styles.smallValue}>End time: {new Date(selectedRound.quizEndAtMs).toLocaleString()}</div>
              </div>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionTitle}>Registration Status</div>
              <div className={styles.regRow}>
                <div className={styles.regPill}>Registration: <b>{selectedRound.registrationOpen ? 'OPEN' : 'CLOSED'}</b></div>
                <div className={styles.regPill}>Auto close at: <b>{new Date(selectedRound.registrationCloseAtMs).toLocaleString()}</b></div>
                <button type="button" className={styles.btnPrimary} onClick={toggleRegistration}>{selectedRound.registrationOpen ? 'Close Registrations' : 'Re-open Registrations'}</button>
              </div>

              <div className={styles.analyticsGrid}>
                <div className={styles.analyticsCard}>
                  <div className={styles.analyticsTitle}>Organisation</div>
                  {selectedRound.organisationAnalytics.organisations.map((x) => (
                    <div key={x.label} className={styles.analyticsRow}><span>{x.label}</span><span className={styles.analyticsCount}>{x.count}</span></div>
                  ))}
                </div>
                <div className={styles.analyticsCard}>
                  <div className={styles.analyticsTitle}>Location</div>
                  {selectedRound.organisationAnalytics.locations.map((x) => (
                    <div key={x.label} className={styles.analyticsRow}><span>{x.label}</span><span className={styles.analyticsCount}>{x.count}</span></div>
                  ))}
                </div>
                <div className={styles.analyticsCard}>
                  <div className={styles.analyticsTitle}>Department</div>
                  {selectedRound.organisationAnalytics.departments.map((x) => (
                    <div key={x.label} className={styles.analyticsRow}><span>{x.label}</span><span className={styles.analyticsCount}>{x.count}</span></div>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionTitle}>Leaderboard</div>
              <div className={styles.lbControls}>
                <label className={styles.toggle}>
                  <input type="checkbox" checked={selectedRound.leaderboardAutoPublic} onChange={toggleAutoPublic} />
                  Display Automatically to public
                </label>
                <label className={styles.toggle}>
                  <input type="checkbox" checked={selectedRound.leaderboardVisibleNow} onChange={toggleVisibleNow} />
                  Display Now / Hide
                </label>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Score</th>
                      <th>Winner Position (Auto)</th>
                      <th>Move to Next Round (Auto)</th>
                      <th>Winner Position (Manual)</th>
                      <th>Move to Next Round (Manual)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {status !== 'live' && leaderboardRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className={styles.emptyCell}>Leaderboard will appear when the quiz starts.</td>
                      </tr>
                    ) : leaderboardRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className={styles.emptyCell}>No results yet.</td>
                      </tr>
                    ) : (
                      leaderboardRows.map((row, idx) => (
                        <tr key={row.id || row.name || idx}>
                          <td>{row.name}</td>
                          <td>{row.score}</td>
                          <td>{row.winnerAuto ?? '-'}</td>
                          <td>{row.moveNextAuto ? 'Yes' : 'No'}</td>
                          <td>
                            <input className={styles.tableInput} value={row.winnerManual ?? ''} readOnly />
                          </td>
                          <td>
                            <input className={styles.tableInput} value={row.moveNextManual ?? ''} readOnly />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.confirmRow}>
                <button type="button" className={styles.btnPrimary} onClick={completeAndConfirm}>Confirm & Apply Actions</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
