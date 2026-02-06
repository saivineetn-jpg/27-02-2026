import { useState } from 'react'
import '../styles/PlayGame.css'

export default function PlayGame({ organisation, tournamentName, currentRound, totalRounds, onBack }) {
    const [activeRound, setActiveRound] = useState(1)
    const [tournamentNameState, setTournamentNameState] = useState(tournamentName || 'Uroki Quiz Tournament')
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 5
    
    // Expanded participants data for pagination demo
    const [liveParticipants, setLiveParticipants] = useState([
        { id: 1, name: 'Alice Johnson', email: 'alice@company.com', score: 85, status: 'playing', currentQuestion: 5 },
        { id: 2, name: 'Bob Smith', email: 'bob@company.com', score: 92, status: 'playing', currentQuestion: 7 },
        { id: 3, name: 'Carol White', email: 'carol@company.com', score: 78, status: 'joined', currentQuestion: 0 },
        { id: 4, name: 'David Brown', email: 'david@company.com', score: 88, status: 'completed', currentQuestion: 10 },
        { id: 5, name: 'Eve Davis', email: 'eve@company.com', score: 0, status: 'pending', currentQuestion: 0 },
        { id: 6, name: 'Frank Miller', email: 'frank@company.com', score: 95, status: 'playing', currentQuestion: 8 },
        { id: 7, name: 'Grace Wilson', email: 'grace@company.com', score: 72, status: 'joined', currentQuestion: 0 },
        { id: 8, name: 'Henry Taylor', email: 'henry@company.com', score: 89, status: 'playing', currentQuestion: 6 },
        { id: 9, name: 'Iris Anderson', email: 'iris@company.com', score: 91, status: 'completed', currentQuestion: 10 },
        { id: 10, name: 'Jack Thomas', email: 'jack@company.com', score: 76, status: 'playing', currentQuestion: 4 },
        { id: 11, name: 'Kate Martinez', email: 'kate@company.com', score: 83, status: 'joined', currentQuestion: 0 },
        { id: 12, name: 'Liam Garcia', email: 'liam@company.com', score: 94, status: 'playing', currentQuestion: 9 },
        { id: 13, name: 'Mia Rodriguez', email: 'mia@company.com', score: 87, status: 'completed', currentQuestion: 10 },
        { id: 14, name: 'Noah Wilson', email: 'noah@company.com', score: 79, status: 'playing', currentQuestion: 5 },
        { id: 15, name: 'Olivia Brown', email: 'olivia@company.com', score: 96, status: 'completed', currentQuestion: 10 }
    ])

    const getScoreColor = (score) => {
        if (score >= 0 && score <= 34) return '#ef4444' // red
        if (score >= 35 && score <= 70) return '#f59e0b' // yellow
        if (score >= 71 && score <= 100) return '#10b981' // green
        return '#6b7280' // default gray
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'playing': return '#3498db'
            case 'completed': return '#27ae60'
            case 'joined': return '#f39c12'
            case 'pending': return '#95a5a6'
            default: return '#7f8c8d'
        }
    }

    const getStatusBadge = (status) => {
        switch (status) {
            case 'playing': return 'bg-info bg-opacity-25 text-info border border-info'
            case 'completed': return 'bg-success bg-opacity-25 text-success border border-success'
            case 'joined': return 'bg-warning bg-opacity-25 text-warning border border-warning'
            case 'pending': return 'bg-secondary bg-opacity-25 text-secondary border border-secondary'
            default: return 'bg-dark bg-opacity-25 text-dark border border-dark'
        }
    }

    const stats = {
        totalParticipants: organisation?.participants?.length || 15,
        joined: liveParticipants.filter(p => p.status !== 'pending').length,
        playing: liveParticipants.filter(p => p.status === 'playing').length,
        completed: liveParticipants.filter(p => p.status === 'completed').length
    }

    // Pagination logic
    const totalPages = Math.ceil(liveParticipants.length / itemsPerPage)
    const paginatedParticipants = liveParticipants.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    return (
        <div className="play-game container-fluid py-4 py-md-5">
            <div className="play-wrapper container">
                {/* Header - Title on left, controls on right */}
                <header className="play-header mb-3 p-3 rounded-4 shadow-sm bg-card-custom border-glass">
                    <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                            {typeof onBack === 'function' && (
                                <button className="btn btn-primary rounded-pill me-3 shadow-sm px-4 py-2 fw-bold" onClick={onBack}>
                                    Back
                                </button>
                            )}
                            <div>
                                <div className="d-flex align-items-center gap-2 mb-1">
                                    <h1 className="fw-bold mb-0 h3">{tournamentNameState}</h1>
                                </div>
                                <p className="text-secondary-custom mb-0 small">Round {currentRound || activeRound} of {totalRounds || 2} • Monitoring performance & participation</p>
                            </div>
                        </div>
                        
                        {/* Start Button */}
                        <div className="d-flex align-items-center">
                            <button className="btn btn-success btn-sm rounded-pill fw-bold px-4 py-2 shadow-sm">
                                <i className="bi bi-play-fill me-1"></i> Start
                            </button>
                        </div>
                    </div>
                </header>

                {/* Horizontal Stats - Individual Boxes */}
                <div className="row g-2 mb-3">
                    <div className="col-6 col-md-3">
                        <div className="bg-primary bg-opacity-10 border border-primary border-opacity-25 rounded-3 p-3 text-center">
                            <div className="text-primary fs-3 mb-1">
                                <i className="bi bi-people-fill"></i>
                            </div>
                            <div className="display-6 fw-bold mb-1 text-primary">{stats.totalParticipants}</div>
                            <div className="text-primary small fw-bold text-uppercase" style={{ fontSize: '9px' }}>Participants</div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="bg-success bg-opacity-10 border border-success border-opacity-25 rounded-3 p-3 text-center">
                            <div className="text-success fs-3 mb-1">
                                <i className="bi bi-box-arrow-in-right"></i>
                            </div>
                            <div className="display-6 fw-bold mb-1 text-success">{stats.joined}</div>
                            <div className="text-success small fw-bold text-uppercase" style={{ fontSize: '9px' }}>Joined</div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="bg-info bg-opacity-10 border border-info border-opacity-25 rounded-3 p-3 text-center">
                            <div className="text-info fs-3 mb-1">
                                <i className="bi bi-controller"></i>
                            </div>
                            <div className="display-6 fw-bold mb-1 text-info">{stats.playing}</div>
                            <div className="text-info small fw-bold text-uppercase" style={{ fontSize: '9px' }}>Playing</div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="bg-warning bg-opacity-10 border border-warning border-opacity-25 rounded-3 p-3 text-center">
                            <div className="text-warning fs-3 mb-1">
                                <i className="bi bi-check-all"></i>
                            </div>
                            <div className="display-6 fw-bold mb-1 text-warning">{stats.completed}</div>
                            <div className="text-warning small fw-bold text-uppercase" style={{ fontSize: '9px' }}>Completed</div>
                        </div>
                    </div>
                </div>

                {/* Live Leaderboard with Pagination */}
                <div className="row">
                    <div className="col-12">
                        <div className="card shadow-lg rounded-4 overflow-hidden" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div className="card-header p-3 p-md-4 d-flex justify-content-between align-items-center" style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <h2 className="h5 h4-md fw-bold mb-0" style={{ color: '#ffffff' }}>
                                    <i className="bi bi-bar-chart-line-fill text-warning me-2"></i>
                                    Live Leaderboard
                                </h2>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="btn-group btn-group-sm rounded-pill p-1 bg-dark bg-opacity-50 border border-secondary">
                                        {[1, 2].map(round => (
                                            <button
                                                key={round}
                                                className={`btn rounded-pill px-3 fw-bold border-0 ${activeRound === round ? 'btn-warning shadow-sm text-dark' : 'text-white-50'}`}
                                                onClick={() => setActiveRound(round)}
                                            >
                                                R{round}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0" style={{ backgroundColor: 'transparent' }}>
                                        <thead className="small text-uppercase" style={{ background: 'rgba(0,0,0,0.4)', color: '#9ca3af' }}>
                                            <tr>
                                                <th className="px-3 py-2" style={{ fontSize: '11px' }}>Rank</th>
                                                <th className="px-3 py-2" style={{ fontSize: '11px' }}>Name</th>
                                                <th className="px-3 py-2 text-center" style={{ fontSize: '11px' }}>Score</th>
                                                <th className="px-3 py-2 text-center" style={{ fontSize: '11px' }}>Question</th>
                                                <th className="px-3 py-2 text-center" style={{ fontSize: '11px' }}>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedParticipants
                                                .sort((a, b) => b.score - a.score)
                                                .map((participant, index) => {
                                                    const actualRank = (currentPage - 1) * itemsPerPage + index + 1
                                                    const scoreColor = getScoreColor(participant.score)
                                                    return (
                                                        <tr key={participant.id} style={{ background: index % 2 === 0 ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.1)' }}>
                                                            <td className="px-3 py-2 fw-bold" style={{ fontSize: '12px', color: '#fbbf24' }}>
                                                                {actualRank <= 3 ? ['🥇', '🥈', '🥉'][actualRank - 1] : actualRank}
                                                            </td>
                                                            <td className="px-3 py-2" style={{ fontSize: '12px' }}>
                                                                <div className="fw-bold" style={{ color: '#ffffff' }}>{participant.name}</div>
                                                                <div className="small d-none d-md-block" style={{ fontSize: '10px', color: '#9ca3af' }}>{participant.email}</div>
                                                            </td>
                                                            <td className="px-3 py-2 text-center">
                                                                <strong style={{ fontSize: '14px', color: scoreColor }}>{participant.score}</strong>
                                                            </td>
                                                            <td className="px-3 py-2 text-center" style={{ fontSize: '12px', color: '#d1d5db' }}>
                                                                {participant.currentQuestion}/10
                                                            </td>
                                                            <td className="px-3 py-2 text-center">
                                                                <span className={`badge px-2 py-1 rounded-pill fw-bold`} style={{ 
                                                                    fontSize: '9px',
                                                                    backgroundColor: participant.status === 'playing' ? 'rgba(52, 152, 219, 0.2)' : 
                                                                                     participant.status === 'completed' ? 'rgba(39, 174, 96, 0.2)' : 
                                                                                     participant.status === 'joined' ? 'rgba(243, 156, 18, 0.2)' : 'rgba(149, 165, 166, 0.2)',
                                                                    color: participant.status === 'playing' ? '#3498db' : 
                                                                          participant.status === 'completed' ? '#27ae60' : 
                                                                          participant.status === 'joined' ? '#f39c12' : '#95a5a6',
                                                                    border: `1px solid ${participant.status === 'playing' ? '#3498db' : 
                                                                                     participant.status === 'completed' ? '#27ae60' : 
                                                                                     participant.status === 'joined' ? '#f39c12' : '#95a5a6'}`
                                                                }}>
                                                                    {participant.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    )
                                                })}
                                        </tbody>
                                    </table>
                                </div>
                                
                                {/* Pagination */}
                                <div className="d-flex justify-content-between align-items-center p-3" style={{ background: 'rgba(0,0,0,0.4)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                    <button 
                                        className="btn btn-sm rounded-pill px-3" 
                                        style={{ 
                                            background: 'rgba(255,255,255,0.1)', 
                                            color: '#e5e7eb',
                                            border: '1px solid rgba(255,255,255,0.2)'
                                        }}
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <i className="bi bi-chevron-left me-1"></i> Prev
                                    </button>
                                    <span className="small" style={{ color: '#d1d5db' }}>
                                        Page {currentPage} of {totalPages} • Top 5 Players
                                    </span>
                                    <button 
                                        className="btn btn-sm rounded-pill px-3"
                                        style={{ 
                                            background: 'rgba(255,255,255,0.1)', 
                                            color: '#e5e7eb',
                                            border: '1px solid rgba(255,255,255,0.2)'
                                        }}
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next <i className="bi bi-chevron-right ms-1"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
