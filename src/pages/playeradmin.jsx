
import { useEffect, useMemo, useState } from 'react'
import styles from '../styles/playeradmin.module.css'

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
  const [nowMs, setNowMs] = useState(Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const baseStart = useMemo(() => Date.now() + 12 * 60 * 1000, [])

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
  const selectedRound = useMemo(() => rounds.find(r => r.id === selectedRoundId), [rounds, selectedRoundId])

  useEffect(() => {
    setRounds(prev => prev.map(r => {
      if (!r.registrationOpen) return r
      if (nowMs >= r.registrationCloseAtMs) return { ...r, registrationOpen: false }
      return r
    }))
  }, [nowMs])

  const readyIndividualRounds = useMemo(() => {
    return rounds.filter(r => r.mode === 'individual')
  }, [rounds])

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

  if (!selectedRound) return null

  const status = getRoundStatus(selectedRound, nowMs)
  const untilStart = selectedRound.quizStartAtMs - nowMs
  const untilEnd = selectedRound.quizEndAtMs - nowMs

  const leaderboardRows = (selectedRound.leaderboard || [])
    .slice()
    .sort((a, b) => (b.score || 0) - (a.score || 0))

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

