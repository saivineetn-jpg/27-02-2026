import { useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import '../styles/Analytics.css'

export default function ResultsLeaderboard({ tournamentName, onBack }) {
    const [selectedRound, setSelectedRound] = useState(1)
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 6

    // ... [Data remains exactly the same as your provided code] ...
    const finalResults = [
        { rank: 1, name: 'Alice Johnson', email: 'alice@company.com', score: 320, accuracy: 96, avgTime: '12s', profilePic: 'https://i.pravatar.cc/150?img=1' },
        { rank: 2, name: 'Bob Smith', email: 'bob@company.com', score: 315, accuracy: 95, avgTime: '13s', profilePic: 'https://i.pravatar.cc/150?img=2' },
        { rank: 3, name: 'David Brown', email: 'david@company.com', score: 310, accuracy: 93, avgTime: '14s', profilePic: 'https://i.pravatar.cc/150?img=3' },
        { rank: 4, name: 'Carol White', email: 'carol@company.com', score: 295, accuracy: 89, avgTime: '15s', profilePic: 'https://i.pravatar.cc/150?img=4' },
        { rank: 5, name: 'Eve Davis', email: 'eve@company.com', score: 280, accuracy: 84, avgTime: '16s', profilePic: 'https://i.pravatar.cc/150?img=5' },
        { rank: 6, name: 'Frank Miller', email: 'frank@company.com', score: 265, accuracy: 82, avgTime: '17s', profilePic: 'https://i.pravatar.cc/150?img=6' },
    ]

    const roundResults = {
        1: [
            { rank: 1, name: 'Bob Smith', score: 155, accuracy: 97, avgTime: '11s', profilePic: 'https://i.pravatar.cc/150?img=2' },
            { rank: 2, name: 'Alice Johnson', score: 150, accuracy: 96, avgTime: '12s', profilePic: 'https://i.pravatar.cc/150?img=1' },
            { rank: 3, name: 'David Brown', score: 145, accuracy: 93, avgTime: '13s', profilePic: 'https://i.pravatar.cc/150?img=3' },
        ],
        2: [ /* Round 2 data... */]
    }

    const scoreDistributionData = [
        { range: '0-100', count: 2, color: '#dc3545' },
        { range: '101-200', count: 5, color: '#fd7e14' },
        { range: '201-300', count: 8, color: '#ffc107' },
        { range: '301-400', count: 12, color: '#198754' },
        { range: '401+', count: 3, color: '#0d6efd' }
    ]

    return (
        <div className="results-wrapper bg-dark-custom">
            {/* Header */}
            <header className="results-nav-header glass-panel sticky-top">
                <div className="container d-flex justify-content-between align-items-center py-3">
                    <div className="d-flex align-items-center gap-3">
                        <button className="btn-back-round" onClick={onBack}><i className="fas fa-chevron-left"></i></button>
                        <h3 className="m-0 text-white fw-bold"><i className="fas fa-trophy text-warning me-2"></i> {tournamentName || 'Tournament Results'}</h3>
                    </div>
                    <button className="btn btn-primary rounded-pill px-4 fw-bold">
                        <i className="fas fa-file-export me-2"></i>
                        Export
                    </button>
                </div>
            </header>

            <div className="container py-4">
                <div className="vertical-stack d-flex flex-column gap-4">

                    {/* 1. OVERALL LEADERBOARD CARD */}
                    <section className="glass-card-full">
                        <div className="card-inner-header">
                            <h5 className="m-0"><i className="fas fa-award text-warning me-2"></i> Overall Leaderboard</h5>
                        </div>

                        <div className="p-4">
                            {/* Podium */}
                            <div className="podium-section mb-5">
                                <div className="podium-box silver">
                                    <div className="podium-avatar">
                                        <i className="fas fa-user"></i>
                                    </div>
                                    <div className="rank">2</div>
                                    <div className="name">{finalResults[1].name}</div>
                                    <div className="score text-primary">{finalResults[1].score}</div>
                                </div>
                                <div className="podium-box gold">
                                    <div className="podium-avatar">
                                        <i className="fas fa-user-tie"></i>
                                    </div>
                                    <div className="rank">1</div>
                                    <div className="name">{finalResults[0].name}</div>
                                    <div className="score text-primary">{finalResults[0].score}</div>
                                </div>
                                <div className="podium-box bronze">
                                    <div className="podium-avatar">
                                        <i className="fas fa-user"></i>
                                    </div>
                                    <div className="rank">3</div>
                                    <div className="name">{finalResults[2].name}</div>
                                    <div className="score text-primary">{finalResults[2].score}</div>
                                </div>
                            </div>

                            {/* Main Table */}
                            <div className="table-responsive">
                                <table className="table-modern w-100">
                                    <thead>
                                        <tr>
                                            <th>Rank</th>
                                            <th>Participant</th>
                                            <th className="text-center">Score</th>
                                            <th className="text-center">Accuracy</th>
                                            <th className="text-center">Avg Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {finalResults.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(user => (
                                            <tr key={user.rank}>
                                                <td className="rank-cell">{user.rank}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="table-avatar">
                                                            <i className="fas fa-user"></i>
                                                        </div>
                                                        <div>
                                                            <div className="fw-bold">{user.name}</div>
                                                            <div className="small text-muted">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center fw-bold text-primary">{user.score}</td>
                                                <td className="text-center">{user.accuracy}%</td>
                                                <td className="text-center">{user.avgTime}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-secondary border-opacity-25">
                                <button className="btn btn-sm btn-outline-secondary px-3" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                                    <i className="fas fa-chevron-left me-1"></i> Previous
                                </button>
                                <span className="small text-muted">Page {currentPage} of 2</span>
                                <button className="btn btn-sm btn-outline-secondary px-3" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === 2}>
                                    Next <i className="fas fa-chevron-right ms-1"></i>
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* 2. ROUND-WISE RANKING CARD */}
                    <section className="glass-card-full">
                        <div className="card-inner-header d-flex justify-content-between align-items-center">
                            <h5 className="m-0"><i className="fas fa-chart-line text-info me-2"></i> Round-wise Ranking</h5>
                            <div className="btn-group btn-group-sm bg-dark p-1 rounded-pill">
                                <button className={`btn rounded-pill px-3 ${selectedRound === 1 ? 'btn-primary' : 'text-white'}`} onClick={() => setSelectedRound(1)}>
                                    <i className="fas fa-layer-group me-1"></i> Round 1
                                </button>
                                <button className={`btn rounded-pill px-3 ${selectedRound === 2 ? 'btn-primary' : 'text-white'}`} onClick={() => setSelectedRound(2)}>
                                    <i className="fas fa-layer-group me-1"></i> Round 2
                                </button>
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="row g-4">
                                {(roundResults[selectedRound] || []).map((res, i) => (
                                    <div key={i} className="col-md-4">
                                        <div className="round-mini-card d-flex align-items-center gap-3 p-3 rounded-3 bg-white bg-opacity-05">
                                            <div className="display-6 fw-bold opacity-25">{res.rank}</div>
                                            <div className="round-avatar">
                                                <i className="fas fa-user"></i>
                                            </div>
                                            <div className="flex-grow-1">
                                                <div className="fw-bold">{res.name}</div>
                                                <div className="small text-primary fw-bold">{res.score} pts</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 3. SCORE DISTRIBUTION CARD */}
                    <section className="glass-card-full mb-5">
                        <div className="card-inner-header text-center">
                            <h5 className="m-0"><i className="fas fa-chart-pie text-success me-2"></i> Analytics: Score Distribution</h5>
                        </div>
                        <div className="p-4 d-flex flex-column align-items-center">
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={scoreDistributionData}
                                        innerRadius={80}
                                        outerRadius={110}
                                        paddingAngle={5}
                                        dataKey="count"
                                    >
                                        {scoreDistributionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="d-flex flex-wrap justify-content-center gap-4 mt-3">
                                {scoreDistributionData.map(item => (
                                    <div key={item.range} className="small d-flex align-items-center gap-2">
                                        <div style={{ width: 12, height: 12, background: item.color, borderRadius: 2 }}></div>
                                        <span>{item.range}: <b>{item.count}</b> users</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                </div>
            </div>
        </div>
    )
}