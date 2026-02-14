import { useEffect, useMemo, useRef, useState } from 'react'
import '../styles/Analytics.css'

// ---------- helpers ----------
const pad2 = (n) => String(n).padStart(2, '0')

const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`
}

const getRoundStatus = (round, nowMs) => {
  if (!round?.quizStartAtMs || !round?.quizEndAtMs) return 'upcoming'
  if (nowMs < round.quizStartAtMs) return 'upcoming'
  if (nowMs >= round.quizStartAtMs && nowMs <= round.quizEndAtMs) return 'live'
  return 'completed'
}

const getTournamentStatus = (tournament, nowMs) => {
  const rounds = tournament?.rounds || []
  if (rounds.length === 0) return 'upcoming'

  const statuses = rounds.map((r) => getRoundStatus(r, nowMs))
  const hasUpcoming = statuses.includes('upcoming')
  const hasLive = statuses.includes('live')
  const hasCompleted = statuses.includes('completed')

  if (hasUpcoming && (hasLive || hasCompleted)) return 'ongoing'
  if (statuses.every((s) => s === 'upcoming')) return 'upcoming'
  if (statuses.every((s) => s === 'completed')) return 'completed'
  return hasLive ? 'ongoing' : 'upcoming'
}

const tournamentStatusOrder = (status) => {
  if (status === 'ongoing') return 0
  if (status === 'upcoming') return 1
  return 2
}

const roundStatusOrder = (status) => {
  if (status === 'live') return 0
  if (status === 'upcoming') return 1
  return 2
}

const toLocalDateTimeInputValue = (ms) => {
  if (!ms) return ''
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

const parseLocalDateTimeInput = (val) => {
  if (!val) return null
  const d = new Date(val)
  const t = d.getTime()
  return Number.isNaN(t) ? null : t
}

// ---------- main component ----------
export default function Analytics({ organisation }) {
  const [nowMs, setNowMs] = useState(Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const baseStart = useMemo(() => Date.now() + 7 * 60 * 1000, [])

  const [tournaments, setTournaments] = useState(() => [
    {
      id: 't-1',
      name: 'LifeCykul Premier Quiz',
      share: { enabled: true, publicPath: '/public/tournaments/t-1' },
      rounds: [
        {
          id: 't-1-r-1',
          name: 'Round 1 – Individual',
          mode: 'individual',
          quizStartAtMs: baseStart - 4 * 60 * 1000,
          quizEndAtMs: baseStart + 10 * 60 * 1000,
          registration: {
            open: false,
            invited: 120,
            accepted: 94,
            pending: 26,
            closeAtMs: baseStart - 6 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'LifeCykul', count: 60 },
              { label: 'ZdotApps', count: 34 },
            ],
            locations: [
              { label: 'Colombo', count: 52 },
              { label: 'Bangalore', count: 42 },
            ],
            departments: [
              { label: 'Engineering', count: 58 },
              { label: 'Sales', count: 22 },
              { label: 'HR', count: 14 },
            ],
          },
          leaderboard: [
            { id: 'p1', name: 'Team Alpha', score: 92 },
            { id: 'p2', name: 'John Doe', score: 88 },
            { id: 'p3', name: 'Jane Smith', score: 83 },
            { id: 'p4', name: 'Participant K', score: 79 },
            { id: 'p5', name: 'Participant L', score: 74 },
          ],
          admin: { publicDashboard: true, selectedWinners: [] },
        },
        {
          id: 't-1-r-2',
          name: 'Round 2 – Townhall',
          mode: 'townhall',
          quizStartAtMs: baseStart + 25 * 60 * 1000,
          quizEndAtMs: baseStart + 50 * 60 * 1000,
          registration: {
            open: true,
            invited: 120,
            accepted: 52,
            pending: 68,
            closeAtMs: baseStart + 20 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'LifeCykul', count: 66 },
              { label: 'ZdotApps', count: 54 },
            ],
            locations: [
              { label: 'Colombo', count: 70 },
              { label: 'Bangalore', count: 50 },
            ],
            departments: [
              { label: 'Engineering', count: 72 },
              { label: 'Sales', count: 30 },
              { label: 'HR', count: 18 },
            ],
          },
          leaderboard: [],
          admin: { publicDashboard: false, selectedWinners: [] },
        },
        {
          id: 't-1-r-3',
          name: 'Round 3 – Individual (Final)',
          mode: 'individual',
          quizStartAtMs: baseStart - 70 * 60 * 1000,
          quizEndAtMs: baseStart - 55 * 60 * 1000,
          registration: {
            open: false,
            invited: 50,
            accepted: 50,
            pending: 0,
            closeAtMs: baseStart - 75 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'LifeCykul', count: 28 },
              { label: 'ZdotApps', count: 22 },
            ],
            locations: [
              { label: 'Colombo', count: 20 },
              { label: 'Bangalore', count: 30 },
            ],
            departments: [
              { label: 'Engineering', count: 34 },
              { label: 'Sales', count: 10 },
              { label: 'HR', count: 6 },
            ],
          },
          leaderboard: [
            { id: 'f1', name: 'Team Alpha', score: 132 },
            { id: 'f2', name: 'Jane Smith', score: 124 },
            { id: 'f3', name: 'John Doe', score: 118 },
            { id: 'f4', name: 'Participant K', score: 110 },
            { id: 'f5', name: 'Participant L', score: 102 },
          ],
          admin: { publicDashboard: true, selectedWinners: ['f1', 'f2', 'f3'] },
        },
      ],
    },
    {
      id: 't-2',
      name: 'ZdotApps Knowledge Cup',
      share: { enabled: false, publicPath: '/public/tournaments/t-2' },
      rounds: [
        {
          id: 't-2-r-1',
          name: 'Round 1 – Team',
          mode: 'team',
          quizStartAtMs: baseStart + 70 * 60 * 1000,
          quizEndAtMs: baseStart + 95 * 60 * 1000,
          registration: {
            open: true,
            invited: 60,
            accepted: 12,
            pending: 48,
            closeAtMs: baseStart + 60 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'ZdotApps', count: 32 },
              { label: 'LifeCykul', count: 28 },
            ],
            locations: [
              { label: 'Bangalore', count: 44 },
              { label: 'Colombo', count: 16 },
            ],
            departments: [
              { label: 'Engineering', count: 40 },
              { label: 'Sales', count: 14 },
              { label: 'HR', count: 6 },
            ],
          },
          leaderboard: [],
          admin: { publicDashboard: false, selectedWinners: [] },
        },
        {
          id: 't-2-r-2',
          name: 'Round 2 – Individual (Sprint)',
          mode: 'individual',
          quizStartAtMs: baseStart + 105 * 60 * 1000,
          quizEndAtMs: baseStart + 120 * 60 * 1000,
          registration: {
            open: true,
            invited: 60,
            accepted: 0,
            pending: 60,
            closeAtMs: baseStart + 100 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'ZdotApps', count: 40 },
              { label: 'LifeCykul', count: 20 },
            ],
            locations: [
              { label: 'Bangalore', count: 48 },
              { label: 'Colombo', count: 12 },
            ],
            departments: [
              { label: 'Engineering', count: 46 },
              { label: 'Sales', count: 10 },
              { label: 'HR', count: 4 },
            ],
          },
          leaderboard: [],
          admin: { publicDashboard: false, selectedWinners: [] },
        },
      ],
    },
    {
      id: 't-4',
      name: 'Townhall Mega Quiz',
      share: { enabled: true, publicPath: '/public/tournaments/t-4' },
      rounds: [
        {
          id: 't-4-r-1',
          name: 'Round 1 – Townhall (Live)',
          mode: 'townhall',
          quizStartAtMs: baseStart - 2 * 60 * 1000,
          quizEndAtMs: baseStart + 13 * 60 * 1000,
          registration: {
            open: false,
            invited: 300,
            accepted: 248,
            pending: 52,
            closeAtMs: baseStart - 5 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'LifeCykul', count: 132 },
              { label: 'ZdotApps', count: 116 },
              { label: 'Partners', count: 52 },
            ],
            locations: [
              { label: 'Colombo', count: 140 },
              { label: 'Bangalore', count: 120 },
              { label: 'Remote', count: 40 },
            ],
            departments: [
              { label: 'Engineering', count: 188 },
              { label: 'Sales', count: 62 },
              { label: 'HR', count: 28 },
              { label: 'Ops', count: 22 },
            ],
          },
          leaderboard: [
            { id: 'th1', name: 'Audience A', score: 14 },
            { id: 'th2', name: 'Audience B', score: 13 },
            { id: 'th3', name: 'Audience C', score: 12 },
            { id: 'th4', name: 'Audience D', score: 11 },
            { id: 'th5', name: 'Audience E', score: 10 },
          ],
          admin: { publicDashboard: true, selectedWinners: [] },
        },
        {
          id: 't-4-r-2',
          name: 'Round 2 – Townhall',
          mode: 'townhall',
          quizStartAtMs: baseStart + 22 * 60 * 1000,
          quizEndAtMs: baseStart + 42 * 60 * 1000,
          registration: {
            open: true,
            invited: 300,
            accepted: 120,
            pending: 180,
            closeAtMs: baseStart + 18 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'LifeCykul', count: 140 },
              { label: 'ZdotApps', count: 110 },
              { label: 'Partners', count: 50 },
            ],
            locations: [
              { label: 'Colombo', count: 152 },
              { label: 'Bangalore', count: 118 },
              { label: 'Remote', count: 30 },
            ],
            departments: [
              { label: 'Engineering', count: 196 },
              { label: 'Sales', count: 60 },
              { label: 'HR', count: 24 },
              { label: 'Ops', count: 20 },
            ],
          },
          leaderboard: [],
          admin: { publicDashboard: false, selectedWinners: [] },
        },
      ],
    },
    {
      id: 't-3',
      name: 'Completed Sample Tournament',
      share: { enabled: true, publicPath: '/public/tournaments/t-3' },
      rounds: [
        {
          id: 't-3-r-1',
          name: 'Round 1 – Individual',
          mode: 'individual',
          quizStartAtMs: baseStart - 120 * 60 * 1000,
          quizEndAtMs: baseStart - 100 * 60 * 1000,
          registration: {
            open: false,
            invited: 40,
            accepted: 38,
            pending: 2,
            closeAtMs: baseStart - 121 * 60 * 1000,
          },
          organisationAnalytics: {
            organisations: [
              { label: 'LifeCykul', count: 22 },
              { label: 'ZdotApps', count: 16 },
            ],
            locations: [
              { label: 'Colombo', count: 14 },
              { label: 'Bangalore', count: 24 },
            ],
            departments: [
              { label: 'Engineering', count: 20 },
              { label: 'Sales', count: 10 },
              { label: 'HR', count: 8 },
            ],
          },
          leaderboard: [
            { id: 'c1', name: 'Participant A', score: 97 },
            { id: 'c2', name: 'Participant B', score: 91 },
            { id: 'c3', name: 'Participant C', score: 85 },
            { id: 'c4', name: 'Participant D', score: 82 },
            { id: 'c5', name: 'Participant E', score: 77 },
          ],
          admin: { publicDashboard: true, selectedWinners: ['c1', 'c2', 'c3'] },
        },
      ],
    },
  ])

  const [expandedTournamentIds, setExpandedTournamentIds] = useState(() => new Set())

  const [searchQuery, setSearchQuery] = useState('')

  const toggleExpandedTournament = (tournamentId) => {
    setExpandedTournamentIds((prev) => {
      const next = new Set(prev)
      next.has(tournamentId) ? next.delete(tournamentId) : next.add(tournamentId)
      return next
    })
  }

  const copyShareLink = async (tournament) => {
    const url = `${window.location.origin}${tournament?.share?.publicPath || ''}`
    try {
      await navigator.clipboard.writeText(url)
      alert('Shareable link copied')
    } catch {
      alert('Copy manually: ' + url)
    }
  }

  const effectiveTournaments = useMemo(() => {
    const list = (tournaments || []).map((t) => ({
      ...t,
      _status: getTournamentStatus(t, nowMs),
    }))
    return list
      .filter((t) => {
        if (!searchQuery.trim()) return true
        return String(t.name || '').toLowerCase().includes(searchQuery.trim().toLowerCase())
      })
      .sort((a, b) => tournamentStatusOrder(a._status) - tournamentStatusOrder(b._status))
  }, [tournaments, nowMs, searchQuery])

  const summaryCounts = useMemo(() => {
    const base = { ongoing: 0, upcoming: 0, completed: 0 }
    for (const t of effectiveTournaments) {
      if (t?._status === 'ongoing') base.ongoing += 1
      else if (t?._status === 'upcoming') base.upcoming += 1
      else base.completed += 1
    }
    return base
  }, [effectiveTournaments])

  return (
    <div className="analytics-dashboard">
      <div className="qh-search-row">
        <div className="qh-search">
          <span className="qh-search-icon">🔎</span>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tournaments..."
            className="qh-search-input"
          />
        </div>
        <button type="button" className="qh-filter-btn" onClick={() => alert('Filter (dummy)')}>Filter</button>
      </div>

      <div className="tournament-feed">
        {effectiveTournaments.map((t) => (
          <TournamentCard
            key={t.id}
            tournament={t}
            nowMs={nowMs}
            expanded={expandedTournamentIds.has(t.id)}
            onToggleExpanded={() => toggleExpandedTournament(t.id)}
            onCopyShareLink={() => copyShareLink(t)}
            onUpdateRound={(roundId, updater) => setRound(t.id, roundId, updater)}
          />
        ))}
      </div>
    </div>
  )
}

function TournamentCard({
  tournament,
  nowMs,
  expanded,
  onToggleExpanded,
  onCopyShareLink,
  onUpdateRound,
}) {
  const scrollerRef = useRef(null)
  const status = tournament._status

  const rounds = useMemo(() => {
    const list = (tournament?.rounds || []).map((r) => ({
      ...r,
      _status: getRoundStatus(r, nowMs),
    }))
    return list.sort((a, b) => roundStatusOrder(a._status) - roundStatusOrder(b._status))
  }, [tournament?.rounds, nowMs])

  const [selectedRoundId, setSelectedRoundId] = useState(null)

  useEffect(() => {
    if (!expanded) return
    if (!rounds.length) {
      setSelectedRoundId(null)
      return
    }
    setSelectedRoundId((prev) => {
      if (prev && rounds.some((r) => r.id === prev)) return prev
      return rounds[0].id
    })
  }, [expanded, rounds])

  const selectedRound = useMemo(() => {
    if (!rounds.length) return null
    return rounds.find((r) => r.id === selectedRoundId) || rounds[0]
  }, [rounds, selectedRoundId])

  const scroll = (dir) => {
    const el = scrollerRef.current
    if (!el) return
    const amount = Math.max(260, el.clientWidth * 0.75)
    el.scrollBy({ left: dir * amount, behavior: 'smooth' })
  }

  return (
    <div className={`qh-tournament ${status} ${expanded ? 'is-expanded' : ''}`}>
      <div className="qh-tournament-row">
        <div className="qh-tournament-left">
          <div className="qh-tournament-icon">🏆</div>
          <div>
            <div className="qh-tournament-title">{tournament.name}</div>
            <div className="qh-tournament-meta">
              <span>{rounds.length} rounds</span>
              <span className="qh-dot">•</span>
              <span className="qh-meta-status">{status}</span>
            </div>
          </div>
        </div>

        <div className="qh-tournament-right">
          <button
            className="qh-row-btn"
            onClick={onCopyShareLink}
            disabled={!tournament?.share?.enabled}
            title={tournament?.share?.enabled ? 'Copy public link' : 'Sharing disabled'}
          >
            Share
          </button>
          <button className="qh-row-btn primary" onClick={onToggleExpanded}>
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="qh-tournament-body">
          <div className="rounds-scroll-area">
            <button className="scroll-btn" onClick={() => scroll(-1)} aria-label="Scroll left">
              ‹
            </button>
            <div className="rounds-scroller" ref={scrollerRef}>
              {rounds.map((r) => (
                <RoundCard
                  key={r.id}
                  round={r}
                  nowMs={nowMs}
                  selected={r.id === selectedRound?.id}
                  onSelect={() => setSelectedRoundId(r.id)}
                />
              ))}
            </div>
            <button className="scroll-btn" onClick={() => scroll(1)} aria-label="Scroll right">
              ›
            </button>
          </div>

          {selectedRound ? (
            <RoundDetailsPanel
              round={selectedRound}
              nowMs={nowMs}
              onUpdate={(updater) => onUpdateRound(selectedRound.id, updater)}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function RoundCard({ round, nowMs, selected, onSelect }) {
  const status = round._status

  return (
    <button type="button" className={`round-card compact ${selected ? 'is-selected' : ''}`} onClick={onSelect}>
      <div className="round-header">
        <div>
          <div className="round-name">{round.name}</div>
          <div className="badge-group">
            <span className={`round-status ${status}`}>{status}</span>
            <span className="mode-pill">{round.mode}</span>
          </div>
        </div>
        <span className="round-open">Open</span>
      </div>
    </button>
  )
}

function RoundDetailsPanel({ round, nowMs, onUpdate }) {
  const status = round._status
  const isLive = status === 'live'
  const isUpcoming = status === 'upcoming'
  const isCompleted = status === 'completed'

  const [adminOpen, setAdminOpen] = useState(false)
  const [liveMode, setLiveMode] = useState(false)

  const untilStart = (round.quizStartAtMs || 0) - nowMs
  const untilEnd = (round.quizEndAtMs || 0) - nowMs

  const leaderboardTop = (round.leaderboard || []).slice().sort((a, b) => b.score - a.score).slice(0, 10)

  const reg = round.registration || {}
  const regStatus = reg.open ? 'open' : 'closed'

  const onChangeRegStatus = (open) => {
    onUpdate((r) => ({
      ...r,
      registration: { ...(r.registration || {}), open },
    }))
  }

  const onChangeRegCloseAt = (val) => {
    const ms = parseLocalDateTimeInput(val)
    if (ms)
      onUpdate((r) => ({
        ...r,
        registration: { ...(r.registration || {}), closeAtMs: ms },
      }))
  }

  const togglePublicDashboard = () => {
    onUpdate((r) => ({
      ...r,
      admin: { ...(r.admin || {}), publicDashboard: !r.admin?.publicDashboard },
    }))
  }

  // Mock question data for live mode
  const mockQuestion = {
    text: "What is the capital of France?",
    options: [
      { id: 'A', text: "London" },
      { id: 'B', text: "Berlin" },
      { id: 'C', text: "Paris", isCorrect: true },
      { id: 'D', text: "Madrid" }
    ],
    hint: "Known as the City of Light"
  }

  const mockLeaderboard = [
    { id: 1, name: "Team Alpha", score: 450 },
    { id: 2, name: "Quiz Masters", score: 420 },
    { id: 3, name: "Brain Busters", score: 390 },
  ]

  if (liveMode) {
    return (
      <div className="round-details-panel live-mode">
        <div className="live-header">
          <button className="exit-live-btn" onClick={() => setLiveMode(false)}>
            <i className="fas fa-arrow-left"></i> Exit Live Mode
          </button>
          <div className="live-title-section">
            <div className="live-title">{round.name} - Live</div>
            <div className="live-subtitle">Moderator Control Panel</div>
          </div>
          <div className="live-badge">
            <span className="live-dot"></span>
            LIVE
          </div>
        </div>

        <div className="live-content">
          <div className="question-area">
            <div className="current-question-badge">Current Question</div>
            <h2 className="question-text">{mockQuestion.text}</h2>
            
            <div className="options-grid">
              {mockQuestion.options.map((option) => (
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
              <p>{mockQuestion.hint}</p>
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
    )
  }

  return (
    <div className="round-details-panel">
      <div className="round-details-head">
        <div>
          <div className="round-details-title">{round.name}</div>
          <div className="round-details-sub">
            <span className={`round-status ${status}`}>{status}</span>
            <span className="mode-pill">{round.mode}</span>
          </div>
        </div>

        <div className="head-actions">
          {(isLive || isUpcoming) && (
            <button type="button" className="live-mode-btn" onClick={() => setLiveMode(true)}>
              <i className="fas fa-play-circle"></i> Live Mode
            </button>
          )}
          <button type="button" className="admin-toggle" onClick={() => setAdminOpen((v) => !v)}>
            {adminOpen ? 'Hide actions' : 'Admin actions'}
          </button>
        </div>
      </div>

      <div className="round-details-grid">
        <div className="section">
          <div className="section-title">Registrations · {regStatus}</div>
          <div className="reg-grid">
            <div>
              <div className="stat">Invited: <strong>{reg.invited ?? 0}</strong></div>
              <div className="stat">Accepted: <strong>{reg.accepted ?? 0}</strong></div>
              <div className="stat">Pending: <strong>{reg.pending ?? 0}</strong></div>
            </div>
            <div className="reg-end">
              <div className="stat-label">Registration end</div>
              <div className="reg-date">{reg.closeAtMs ? new Date(reg.closeAtMs).toLocaleString() : '—'}</div>
            </div>
          </div>
        </div>

        <div className="section">
          <div className="section-title">{isLive ? 'Live countdown' : isUpcoming ? 'Starts in' : 'Event ended'}</div>
          <div className="timer-value">
            {isLive && formatDuration(untilEnd)}
            {isUpcoming && formatDuration(untilStart)}
            {isCompleted && 'COMPLETED'}
          </div>
          <div className="extra-time">
            {isLive && round.quizEndAtMs && `Ends at: ${new Date(round.quizEndAtMs).toLocaleString()}`}
            {isUpcoming && round.quizStartAtMs && `Starts: ${new Date(round.quizStartAtMs).toLocaleString()}`}
            {isCompleted && round.quizEndAtMs && `Ended: ${new Date(round.quizEndAtMs).toLocaleString()}`}
          </div>
        </div>

        <div className="section">
          <div className="section-title">Leaderboard (top 10)</div>
          {leaderboardTop.length === 0 ? (
            <div className="empty-message">No results yet</div>
          ) : (
            <div className="leaderboard-preview">
              {leaderboardTop.map((entry, idx) => (
                <div key={entry.id || idx} className="lb-entry">
                  <span>{idx + 1}. {entry.name}</span>
                  <span className="score">{entry.score}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {adminOpen && (
        <div className="admin-panel">
          <div className="admin-title">⚙️ Admin controls</div>

          <div className="admin-block">
            <div className="admin-block-title">Change registration status</div>
            <div className="button-group">
              <button className="btn-sm" onClick={() => onChangeRegStatus(true)} disabled={reg.open}>Open</button>
              <button className="btn-sm" onClick={() => onChangeRegStatus(false)} disabled={!reg.open}>Close</button>
              <button className="btn-sm warning" onClick={() => onChangeRegStatus(true)} disabled={reg.open}>Reopen</button>
            </div>
          </div>

          <div className="admin-block">
            <div className="admin-block-title">Registration end date/time</div>
            <input
              type="datetime-local"
              className="datetime-input"
              value={toLocalDateTimeInputValue(reg.closeAtMs)}
              onChange={(e) => onChangeRegCloseAt(e.target.value)}
            />
          </div>

          <div className="admin-block">
            <div className="admin-block-title">Registration analytics</div>
            <div className="analytics-grid">
              <AnalyticsBreakdown title="Organisation" items={round?.organisationAnalytics?.organisations} />
              <AnalyticsBreakdown title="Location" items={round?.organisationAnalytics?.locations} />
              <AnalyticsBreakdown title="Department" items={round?.organisationAnalytics?.departments} />
            </div>
          </div>

          <div className="admin-block">
            <div className="admin-block-title">Reminder</div>
            <button
              className="btn-sm info"
              onClick={() => alert('📧 Reminder sent to pending participants')}
              disabled={(reg.pending || 0) === 0}
            >
              Send to pending
            </button>
          </div>

          <div className="admin-block">
            <div className="admin-block-title">Participants</div>
            <div className="button-group">
              <button className="btn-sm" onClick={() => alert('➕ Add participant')}>Add</button>
              <button className="btn-sm" onClick={() => alert('🗑️ Delete participant')}>Delete</button>
              <button className="btn-sm danger" onClick={() => alert('🚫 Disqualify')}>Disqualify</button>
            </div>
          </div>

          <div className="admin-block">
            <div className="admin-block-title">Select winners</div>
            <button
              className={`btn-sm warning ${!isCompleted ? 'disabled' : ''}`}
              disabled={!isCompleted}
              onClick={() => alert('🏆 Select winners from leaderboard')}
            >
              Select winners
            </button>
            {!isCompleted && <span className="helper-text">(enabled when round completed)</span>}
          </div>

          <div className="admin-block">
            <div className="admin-block-title">Public dashboard</div>
            <label className="toggle-label">
              <input type="checkbox" checked={!!round.admin?.publicDashboard} onChange={togglePublicDashboard} />
              <span>{round.admin?.publicDashboard ? 'YES' : 'NO'}</span>
            </label>
          </div>

          {round.mode === 'townhall' && isLive && (
            <div className="townhall-moderator">
              <div className="admin-title">🎤 Townhall moderator (live)</div>

              <div className="moderator-display">
                <div className="display-card">
                  <div className="display-label">Timer</div>
                  <div className="display-value">{formatDuration(untilEnd)}</div>
                </div>
                <div className="display-card">
                  <div className="display-label">Current question</div>
                  <div className="display-value">Sample question preview ...</div>
                </div>
                <div className="display-card">
                  <div className="display-label">Options / answer</div>
                  <div className="display-value">A) •  B) •  C) •  D) •</div>
                </div>
              </div>

              <div className="button-group">
                <button className="btn-sm" onClick={() => alert('✅ Start quiz now')}>Start</button>
                <button className="btn-sm danger" onClick={() => alert('🛑 End quiz now')}>End</button>
                <button className="btn-sm" onClick={() => alert('⏭️ Next question')}>Next</button>
                <button className="btn-sm" onClick={() => alert('⏸️ Pause timer')}>Pause</button>
                <button className="btn-sm" onClick={() => alert('▶️ Resume timer')}>Resume</button>
                <button className="btn-sm" onClick={() => alert('📢 Broadcast reminder')}>Broadcast</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ---------- analytics breakdown ----------
function AnalyticsBreakdown({ title, items }) {
  const list = Array.isArray(items) ? items : []
  return (
    <div className="breakdown">
      <div className="breakdown-title">{title}</div>
      {list.length === 0 ? (
        <div className="empty">No data</div>
      ) : (
        list.map((x) => (
          <div key={x.label} className="breakdown-row">
            <span>{x.label}</span>
            <span>{x.count}</span>
          </div>
        ))
      )}
    </div>
  )
}