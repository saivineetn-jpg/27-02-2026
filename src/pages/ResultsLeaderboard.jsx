import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import '../styles/ResultsLeaderboard.css'

export default function ResultsLeaderboard({ organisation, tournamentName, onBack }) {
    const [selectedRound, setSelectedRound] = useState(1)
    const [tournamentNameState, setTournamentNameState] = useState(tournamentName || 'Uroki Quiz Tournament')
    const [showExportModal, setShowExportModal] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 6

    const finalResults = [
        { rank: 1, name: 'Alice Johnson', email: 'alice@company.com', score: 320, accuracy: 96, avgTime: '12s', round1: 160, round2: 160, profilePic: 'https://i.pravatar.cc/150?img=1' },
        { rank: 2, name: 'Bob Smith', email: 'bob@company.com', score: 315, accuracy: 95, avgTime: '13s', round1: 155, round2: 160, profilePic: 'https://i.pravatar.cc/150?img=2' },
        { rank: 3, name: 'David Brown', email: 'david@company.com', score: 310, accuracy: 93, avgTime: '14s', round1: 150, round2: 160, profilePic: 'https://i.pravatar.cc/150?img=3' },
        { rank: 4, name: 'Carol White', email: 'carol@company.com', score: 295, accuracy: 89, avgTime: '15s', round1: 140, round2: 155, profilePic: 'https://i.pravatar.cc/150?img=4' },
        { rank: 5, name: 'Eve Davis', email: 'eve@company.com', score: 280, accuracy: 84, avgTime: '16s', round1: 130, round2: 150, profilePic: 'https://i.pravatar.cc/150?img=5' },
        { rank: 6, name: 'Frank Miller', email: 'frank@company.com', score: 265, accuracy: 82, avgTime: '17s', round1: 120, round2: 145, profilePic: 'https://i.pravatar.cc/150?img=6' },
        { rank: 7, name: 'Grace Wilson', email: 'grace@company.com', score: 250, accuracy: 78, avgTime: '18s', round1: 115, round2: 135, profilePic: 'https://i.pravatar.cc/150?img=7' },
        { rank: 8, name: 'Henry Taylor', email: 'henry@company.com', score: 235, accuracy: 75, avgTime: '19s', round1: 110, round2: 125, profilePic: 'https://i.pravatar.cc/150?img=8' },
        { rank: 9, name: 'Iris Anderson', email: 'iris@company.com', score: 220, accuracy: 72, avgTime: '20s', round1: 105, round2: 115, profilePic: 'https://i.pravatar.cc/150?img=9' },
        { rank: 10, name: 'Jack Thomas', email: 'jack@company.com', score: 205, accuracy: 68, avgTime: '21s', round1: 100, round2: 105, profilePic: 'https://i.pravatar.cc/150?img=10' },
        { rank: 11, name: 'Kate Martinez', email: 'kate@company.com', score: 190, accuracy: 65, avgTime: '22s', round1: 95, round2: 95, profilePic: 'https://i.pravatar.cc/150?img=11' },
        { rank: 12, name: 'Liam Garcia', email: 'liam@company.com', score: 175, accuracy: 62, avgTime: '23s', round1: 90, round2: 85, profilePic: 'https://i.pravatar.cc/150?img=12' }
    ]

    const roundResults = {
        1: [
            { rank: 1, name: 'Bob Smith', score: 155, accuracy: 97, avgTime: '11s', profilePic: 'https://i.pravatar.cc/150?img=2' },
            { rank: 2, name: 'Alice Johnson', score: 150, accuracy: 96, avgTime: '12s', profilePic: 'https://i.pravatar.cc/150?img=1' },
            { rank: 3, name: 'David Brown', score: 145, accuracy: 93, avgTime: '13s', profilePic: 'https://i.pravatar.cc/150?img=3' },
            { rank: 4, name: 'Carol White', score: 140, accuracy: 89, avgTime: '15s', profilePic: 'https://i.pravatar.cc/150?img=4' },
            { rank: 5, name: 'Eve Davis', score: 130, accuracy: 84, avgTime: '16s', profilePic: 'https://i.pravatar.cc/150?img=5' }
        ],
        2: [
            { rank: 1, name: 'Alice Johnson', score: 160, accuracy: 96, avgTime: '12s', profilePic: 'https://i.pravatar.cc/150?img=1' },
            { rank: 2, name: 'David Brown', score: 160, accuracy: 93, avgTime: '14s', profilePic: 'https://i.pravatar.cc/150?img=3' },
            { rank: 3, name: 'Bob Smith', score: 155, accuracy: 93, avgTime: '15s', profilePic: 'https://i.pravatar.cc/150?img=2' },
            { rank: 4, name: 'Carol White', score: 155, accuracy: 89, avgTime: '15s', profilePic: 'https://i.pravatar.cc/150?img=4' },
            { rank: 5, name: 'Eve Davis', score: 150, accuracy: 84, avgTime: '16s', profilePic: 'https://i.pravatar.cc/150?img=5' }
        ]
    }

    // Chart data
    const scoreDistributionData = [
        { range: '0-100', count: 2, color: '#dc3545' },
        { range: '101-200', count: 5, color: '#fd7e14' },
        { range: '201-300', count: 8, color: '#ffc107' },
        { range: '301-400', count: 12, color: '#198754' },
        { range: '401+', count: 3, color: '#0d6efd' }
    ]

    const accuracyData = [
        { round: 'Round 1', accuracy: 92 },
        { round: 'Round 2', accuracy: 88 },
        { round: 'Overall', accuracy: 90 }
    ]

    const participationData = [
        { status: 'Completed', value: 85, color: '#198754' },
        { status: 'In Progress', value: 10, color: '#ffc107' },
        { status: 'Not Started', value: 5, color: '#dc3545' }
    ]

    return (
        <div className="results-leaderboard vh-100 vw-100 overflow-hidden bg-dark-custom d-flex flex-column">
            {/* Header with Export Button */}
            <header className="py-2 px-3 border-bottom border-secondary flex-shrink-0">
                <div className="d-flex align-items-center justify-content-between">
                    {typeof onBack === 'function' ? (
                        <button className="btn btn-outline-primary rounded-pill px-3 py-1 fw-bold shadow-sm" onClick={onBack}>
                            <i className="bi bi-arrow-left me-1"></i> Back
                        </button>
                    ) : (
                        <div style={{ width: '74px' }} />
                    )}
                    <div className="text-center flex-grow-1">
                        <h1 className="fw-bold mb-0 h4 text-white">🏆 {tournamentNameState} Results</h1>
                    </div>
                    <button className="btn btn-primary rounded-pill px-3 py-1 fw-bold shadow-sm" onClick={() => setShowExportModal(false)}>
                        <i className="bi bi-download me-1"></i> Export
                    </button>
                </div>
            </header>

            {/* Main Content - Split Screen */}
            <div className="d-flex flex-grow-1 overflow-hidden">
                {/* Left Half - Overall Leaderboard */}
                <div className="w-50 border-end border-secondary d-flex flex-column">
                    <div className="p-3 flex-grow-1 overflow-auto">
                        <h3 className="text-white fw-bold mb-3" style={{ fontSize: '18px' }}>🥇 Overall Leaderboard</h3>
                        
                        {/* Compact Podium */}
                        <div className="d-flex justify-content-center align-items-end mb-3" style={{ height: '120px' }}>
                            {/* Second Place */}
                            <div className="text-center mx-2">
                                <div className="bg-secondary bg-opacity-25 border border-secondary p-2 rounded-top-3 position-relative" style={{ height: '80px', width: '80px' }}>
                                    <div className="position-absolute top-0 start-50 translate-middle-x" style={{ marginTop: '-10px' }}>
                                        <div className="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow" style={{ width: '20px', height: '20px', fontSize: '10px' }}>2</div>
                                    </div>
                                    <img src={finalResults[1].profilePic} alt={finalResults[1].name} className="rounded-circle mb-1 border border-2 border-white shadow" width="35" height="35" />
                                    <h6 className="text-white fw-bold mb-0" style={{ fontSize: '8px' }}>{finalResults[1].name}</h6>
                                    <div className="text-white" style={{ fontSize: '9px' }}>{finalResults[1].score}</div>
                                </div>
                            </div>

                            {/* First Place */}
                            <div className="text-center mx-2">
                                <div className="bg-warning bg-opacity-25 border border-warning p-2 rounded-top-3 position-relative" style={{ height: '100px', width: '90px' }}>
                                    <div className="position-absolute top-0 start-50 translate-middle-x" style={{ marginTop: '-12px' }}>
                                        <div className="bg-warning text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow" style={{ width: '24px', height: '24px', fontSize: '12px' }}>1</div>
                                    </div>
                                    <img src={finalResults[0].profilePic} alt={finalResults[0].name} className="rounded-circle mb-1 border border-2 border-white shadow" width="40" height="40" />
                                    <h5 className="text-white fw-bold mb-0" style={{ fontSize: '9px' }}>{finalResults[0].name}</h5>
                                    <div className="text-white" style={{ fontSize: '10px' }}>{finalResults[0].score}</div>
                                </div>
                            </div>

                            {/* Third Place */}
                            <div className="text-center mx-2">
                                <div className="bg-danger bg-opacity-25 border border-danger p-2 rounded-top-3 position-relative" style={{ height: '70px', width: '80px' }}>
                                    <div className="position-absolute top-0 start-50 translate-middle-x" style={{ marginTop: '-10px' }}>
                                        <div className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow" style={{ width: '20px', height: '20px', fontSize: '10px' }}>3</div>
                                    </div>
                                    <img src={finalResults[2].profilePic} alt={finalResults[2].name} className="rounded-circle mb-1 border border-2 border-white shadow" width="35" height="35" />
                                    <h6 className="text-white fw-bold mb-0" style={{ fontSize: '8px' }}>{finalResults[2].name}</h6>
                                    <div className="text-white" style={{ fontSize: '9px' }}>{finalResults[2].score}</div>
                                </div>
                            </div>
                        </div>

                        {/* Full Table with Pagination */}
                        <div className="table-responsive">
                            <table className="table table-dark table-hover align-middle mb-0">
                                <thead className="text-dim-custom small text-uppercase">
                                    <tr>
                                        <th className="px-2 py-2" style={{ fontSize: '11px' }}>Rank</th>
                                        <th className="px-2 py-2" style={{ fontSize: '11px' }}>Name</th>
                                        <th className="px-2 py-2 text-center" style={{ fontSize: '11px' }}>Score</th>
                                        <th className="px-2 py-2 text-center d-none d-md-table-cell" style={{ fontSize: '11px' }}>Accuracy</th>
                                        <th className="px-2 py-2 text-center d-none d-md-table-cell" style={{ fontSize: '11px' }}>Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {finalResults
                                        .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                                        .map(result => (
                                            <tr key={result.rank} className="border-glass">
                                                <td className="px-2 fw-bold text-secondary-custom" style={{ fontSize: '12px' }}>
                                                    {result.rank <= 3 ? ['🥇', '🥈', '🥉'][result.rank - 1] : result.rank}
                                                </td>
                                                <td className="px-2" style={{ fontSize: '12px' }}>
                                                    <div className="fw-bold">{result.name}</div>
                                                    <div className="small text-dim-custom d-none d-sm-block" style={{ fontSize: '10px' }}>{result.email}</div>
                                                </td>
                                                <td className="px-2 text-center"><strong className="text-primary" style={{ fontSize: '13px' }}>{result.score}</strong></td>
                                                <td className="px-2 text-center d-none d-md-table-cell" style={{ fontSize: '12px' }}>{result.accuracy}%</td>
                                                <td className="px-2 text-center d-none d-md-table-cell" style={{ fontSize: '12px' }}>{result.avgTime}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <button 
                                className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                            >
                                <i className="bi bi-chevron-left me-1"></i> Prev
                            </button>
                            <span className="text-white small">
                                Page {currentPage} of {Math.ceil(finalResults.length / itemsPerPage)}
                            </span>
                            <button 
                                className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                                onClick={() => setCurrentPage(prev => Math.min(Math.ceil(finalResults.length / itemsPerPage), prev + 1))}
                                disabled={currentPage === Math.ceil(finalResults.length / itemsPerPage)}
                            >
                                Next <i className="bi bi-chevron-right ms-1"></i>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Half - Split Horizontally */}
                <div className="w-50 d-flex flex-column overflow-hidden">
                    {/* Top Right - Round-wise Leaderboard */}
                    <div className="p-3 border-bottom border-secondary">
                        <div className="bg-card-custom border-glass rounded-3 p-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <h4 className="text-white fw-bold mb-0" style={{ fontSize: '14px' }}>📊 Round-wise Leaderboard</h4>
                                <div className="btn-group btn-group-sm rounded-pill p-1 bg-dark-custom border-glass">
                                    {[1, 2].map(round => (
                                        <button
                                            key={round}
                                            className={`btn rounded-pill px-2 fw-bold border-0 ${selectedRound === round ? 'btn-primary shadow-sm' : 'text-secondary-custom'}`}
                                            onClick={() => setSelectedRound(round)}
                                            style={{ fontSize: '10px' }}
                                        >
                                            R{round}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="table-responsive">
                                <table className="table table-dark table-hover align-middle mb-0">
                                    <thead className="text-dim-custom small text-uppercase">
                                        <tr>
                                            <th className="px-1 py-1" style={{ fontSize: '9px' }}>Rank</th>
                                            <th className="px-1 py-1" style={{ fontSize: '9px' }}>Name</th>
                                            <th className="px-1 py-1 text-center" style={{ fontSize: '9px' }}>Score</th>
                                            <th className="px-1 py-1 text-center" style={{ fontSize: '9px' }}>Acc</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {roundResults[selectedRound].slice(0, 4).map(result => (
                                            <tr key={result.rank} className="border-glass">
                                                <td className="px-1 fw-bold text-secondary-custom" style={{ fontSize: '10px' }}>{result.rank}</td>
                                                <td className="px-1" style={{ fontSize: '10px' }}>
                                                    <div className="d-flex align-items-center">
                                                        <img src={result.profilePic} alt={result.name} className="rounded-circle me-1" width="18" height="18" />
                                                        <div className="fw-bold" style={{ fontSize: '9px' }}>{result.name.split(' ')[0]}</div>
                                                    </div>
                                                </td>
                                                <td className="px-1 text-center"><strong className="text-primary" style={{ fontSize: '11px' }}>{result.score}</strong></td>
                                                <td className="px-1 text-center" style={{ fontSize: '10px' }}>{result.accuracy}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Right - Analytics with Pie Chart */}
                    <div className="flex-grow-1 p-2 overflow-hidden d-flex flex-column">
                        <div className="bg-card-custom border-glass rounded-3 p-2 h-100 d-flex flex-column">
                            <h4 className="text-white fw-bold mb-2" style={{ fontSize: '14px' }}>📈 Analytics Dashboard</h4>
                            
                            <div className="flex-grow-1 d-flex flex-column justify-content-center">
                                <ResponsiveContainer width="100%" height={220}>
                                    <PieChart>
                                        <Pie
                                            data={scoreDistributionData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={20}
                                            outerRadius={95}
                                            paddingAngle={1}
                                            dataKey="count"
                                            startAngle={90}
                                            endAngle={-270}
                                            label={({ range, count }) => `${range}: ${count}`}
                                            labelLine={{ stroke: '#999', strokeWidth: 1 }}
                                            labelStyle={{ fontSize: '11px', fill: '#fff' }}
                                        >
                                            {scoreDistributionData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
