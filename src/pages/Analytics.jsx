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

const parseMaybeDateMs = (value) => {
  if (!value) return null
  if (typeof value === 'number') return value
  const t = new Date(value).getTime()
  return Number.isNaN(t) ? null : t
}

// ---------- main component ----------
export default function Analytics({ organisation }) {
  const [nowMs, setNowMs] = useState(Date.now())

  const [isLoading, setIsLoading] = useState(false)

  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const baseUrl = useMemo(() => (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, ''), [])

  const isDev = useMemo(
    () => Boolean(import.meta?.env?.DEV)
      || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')),
    []
  )

  const apiRoot = useMemo(() => (isDev ? '/api' : `${baseUrl}/api`), [baseUrl, isDev])

  const [tournaments, setTournaments] = useState([])

  const normalizeTournament = (raw) => {
    const id = raw?.id_tournament
      ?? raw?.id_league_tournament
      ?? raw?.id
      ?? raw?.tournament_id
      ?? null

    const name = raw?.tournament_name
      ?? raw?.name
      ?? raw?.league_name
      ?? `Tournament ${id ?? ''}`

    const rawRounds = raw?.rounds
      ?? raw?.round_details
      ?? raw?.round_list
      ?? raw?.round
      ?? []

    const roundsArr = Array.isArray(rawRounds) ? rawRounds : []

    const rounds = roundsArr.map((r, idx) => {
      const rid = r?.id_round ?? r?.id ?? r?.round_id ?? `${id || 't'}-r-${idx + 1}`
      const startMs = parseMaybeDateMs(r?.quiz_start_at ?? r?.quizStartAt ?? r?.start_at ?? r?.start_time ?? r?.quiz_start_time)
      const endMs = parseMaybeDateMs(r?.quiz_end_at ?? r?.quizEndAt ?? r?.end_at ?? r?.end_time ?? r?.quiz_end_time)
      const regCloseMs = parseMaybeDateMs(r?.registration_close_at ?? r?.registrationCloseAt ?? r?.close_at ?? r?.close_time)

      const open = r?.registration_open
        ?? r?.registrationOpen
        ?? r?.is_registration_open
        ?? r?.registration?.open

      return {
        id: String(rid),
        name: r?.round_name ?? r?.name ?? `Round ${idx + 1}`,
        mode: r?.mode ?? r?.round_mode ?? r?.sub_type ?? r?.type ?? 'individual',
        quizStartAtMs: startMs,
        quizEndAtMs: endMs,
        registration: {
          open: Boolean(open),
          invited: r?.invited ?? r?.registration?.invited ?? 0,
          accepted: r?.accepted ?? r?.registration?.accepted ?? 0,
          pending: r?.pending ?? r?.registration?.pending ?? 0,
          closeAtMs: regCloseMs,
        },
        organisationAnalytics: r?.organisationAnalytics ?? r?.organisation_analytics ?? r?.org_analytics ?? { organisations: [], locations: [], departments: [] },
        leaderboard: r?.leaderboard ?? [],
        admin: r?.admin ?? { publicDashboard: false, selectedWinners: [] },
      }
    })

    const sharePath = raw?.public_path ?? raw?.share?.publicPath ?? raw?.share_path ?? ''

    return {
      id: String(id ?? name),
      name,
      share: { enabled: Boolean(sharePath), publicPath: sharePath || '' },
      rounds,
    }
  }

  useEffect(() => {
    let mounted = true
    const controller = new AbortController()

    ;(async () => {
      setIsLoading(true)
      setLoadError(null)
      try {
        const res = await fetch(`${apiRoot}/quiz_standardization/league/tournaments/`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        })
        const payload = await res.json().catch(() => null)
        if (!res.ok) {
          const msg = payload?.message || payload?.detail || `Request failed (${res.status})`
          throw new Error(msg)
        }

        const data = payload?.data ?? payload?.results ?? payload ?? []
        const list = Array.isArray(data) ? data : []
        const normalized = list.map(normalizeTournament).filter(Boolean)

        if (!mounted) return
        if (normalized.length) setTournaments(normalized)
      } catch (e) {
        if (!mounted) return
        if (e?.name === 'AbortError') return
        setLoadError(e?.message || 'Failed to load tournaments')
      } finally {
        if (!mounted) return
        setIsLoading(false)
      }
    })()

    return () => {
      mounted = false
      controller.abort()
    }
  }, [apiRoot])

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
      {loadError && (
        <div className="qh-search-row" style={{ paddingBottom: '0px' }}>
          <div style={{ width: '100%', color: '#ffb4b4' }}>{loadError}</div>
        </div>
      )}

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

      {isLoading && (
        <div className="qh-search-row" style={{ paddingTop: '0px' }}>
          <div style={{ width: '100%', opacity: 0.8 }}>Loading tournaments...</div>
        </div>
      )}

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
            <button type="button" className="live-mode-btn">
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