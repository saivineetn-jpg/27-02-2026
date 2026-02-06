import { useState } from 'react'
import '../styles/TournamentSetupStep.css'

export default function TournamentSetupStep({ data, onUpdate }) {
    const [localData, setLocalData] = useState(data)
    const [rounds, setRounds] = useState([
        {
            id: 1,
            name: 'Round 1',
            type: 'General Quiz',
            description: 'General Participants',
            quizType: 'self-paced',
            maxParticipants: null,
            passToNextRound: 12,
            scoringRules: 'Top 12 move to next round'
        },
        {
            id: 2,
            name: 'Round 2',
            type: 'Townhall',
            description: 'Teams & Groups',
            quizType: 'townhall',
            teams: 4,
            playersPerTeam: 3,
            scoringRules: '2 winners announced'
        }
    ])

    const [tiebreaker, setTiebreaker] = useState({
        enabled: true,
        description: 'Additional Tie-breaker round for any tied spot'
    })

    const handleRoundChange = (roundId, field, value) => {
        setRounds(prev =>
            prev.map(round =>
                round.id === roundId
                    ? { ...round, [field]: value }
                    : round
            )
        )
    }

    const handleTiebreakerToggle = () => {
        setTiebreaker(prev => ({
            ...prev,
            enabled: !prev.enabled
        }))
    }

    const handleAddRound = () => {
        const newRound = {
            id: Math.max(...rounds.map(r => r.id)) + 1,
            name: `Round ${rounds.length + 1}`,
            type: 'Custom',
            description: '',
            quizType: 'self-paced',
            scoringRules: ''
        }
        setRounds([...rounds, newRound])
    }

    const handleRemoveRound = (roundId) => {
        if (rounds.length > 1) {
            setRounds(rounds.filter(r => r.id !== roundId))
        } else {
            alert('Tournament must have at least one round')
        }
    }

    const handleSave = () => {
        if (rounds.length === 0) {
            alert('Please configure at least one round')
            return
        }

        onUpdate({
            roundConfigs: rounds,
            tiebreakerConfig: tiebreaker
        })
        alert('Tournament setup saved!')
    }

    return (
        <div className="tournament-setup-step animate-fade-in">
            <h2 className="fw-bold mb-4 text-primary h4">3. Finals & Progression</h2>

            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="setup-section p-4 rounded-4 bg-dark-custom border-glass mb-4 shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-0">Rounds & Structure</h3>
                            <button className="btn btn-sm btn-primary rounded-pill px-3 shadow-sm" onClick={handleAddRound}>
                                <i className="bi bi-plus-lg me-2"></i> Add Round
                            </button>
                        </div>

                        <div className="rounds-container d-flex flex-column gap-4">
                            {rounds.map((round) => (
                                <div key={round.id} className="round-card-modern p-4 rounded-4 bg-card-custom border-glass position-relative transition shadow-hover">
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="round-number-badge bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '32px', height: '32px', fontSize: '14px' }}>
                                                {round.id}
                                            </div>
                                            <h4 className="h6 fw-bold text-white mb-0">{round.name}</h4>
                                        </div>
                                        {rounds.length > 1 && (
                                            <button
                                                className="btn btn-sm btn-link text-danger p-0"
                                                onClick={() => handleRemoveRound(round.id)}
                                            >
                                                <i className="bi bi-trash3 fs-5"></i>
                                            </button>
                                        )}
                                    </div>

                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <div className="form-group mb-0">
                                                <label className="small fw-bold text-secondary-custom mb-2">Round Type</label>
                                                <select
                                                    className="form-select bg-dark-custom border-glass text-white"
                                                    value={round.type}
                                                    onChange={(e) => handleRoundChange(round.id, 'type', e.target.value)}
                                                >
                                                    <option>General Quiz</option>
                                                    <option>Townhall</option>
                                                    <option>Custom</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="form-group mb-0">
                                                <label className="small fw-bold text-secondary-custom mb-2">Quiz Format</label>
                                                <select
                                                    className="form-select bg-dark-custom border-glass text-white"
                                                    value={round.quizType}
                                                    onChange={(e) => handleRoundChange(round.id, 'quizType', e.target.value)}
                                                >
                                                    <option value="self-paced">Self Paced</option>
                                                    <option value="townhall">Townhall</option>
                                                </select>
                                            </div>
                                        </div>

                                        {round.quizType === 'self-paced' && (
                                            <>
                                                <div className="col-md-6">
                                                    <div className="form-group mb-0">
                                                        <label className="small fw-bold text-secondary-custom mb-2">Max Participants</label>
                                                        <input
                                                            type="number"
                                                            className="form-control bg-dark-custom border-glass text-white"
                                                            value={round.maxParticipants || ''}
                                                            onChange={(e) => handleRoundChange(round.id, 'maxParticipants', e.target.value)}
                                                            placeholder="Unlimited"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="form-group mb-0">
                                                        <label className="small fw-bold text-secondary-custom mb-2">Next Round Cutoff (Top N)</label>
                                                        <input
                                                            type="number"
                                                            className="form-control bg-dark-custom border-glass text-white"
                                                            value={round.passToNextRound || ''}
                                                            onChange={(e) => handleRoundChange(round.id, 'passToNextRound', e.target.value)}
                                                            placeholder="e.g. 10"
                                                        />
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {round.quizType === 'townhall' && (
                                            <>
                                                <div className="col-md-6">
                                                    <div className="form-group mb-0">
                                                        <label className="small fw-bold text-secondary-custom mb-2">Teams</label>
                                                        <input
                                                            type="number"
                                                            className="form-control bg-dark-custom border-glass text-white"
                                                            value={round.teams || ''}
                                                            onChange={(e) => handleRoundChange(round.id, 'teams', e.target.value)}
                                                            placeholder="e.g. 4"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="form-group mb-0">
                                                        <label className="small fw-bold text-secondary-custom mb-2">Players / Team</label>
                                                        <input
                                                            type="number"
                                                            className="form-control bg-dark-custom border-glass text-white"
                                                            value={round.playersPerTeam || ''}
                                                            onChange={(e) => handleRoundChange(round.id, 'playersPerTeam', e.target.value)}
                                                            placeholder="e.g. 3"
                                                        />
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="form-group mb-0">
                                        <label className="small fw-bold text-secondary-custom mb-2">Instructions / Notes</label>
                                        <textarea
                                            className="form-control bg-dark-custom border-glass text-white"
                                            value={round.scoringRules}
                                            onChange={(e) => handleRoundChange(round.id, 'scoringRules', e.target.value)}
                                            placeholder="Special rules for this round..."
                                            rows="2"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="setup-section p-4 rounded-4 bg-dark-custom border-glass shadow-sm">
                        <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-4">Edge Cases</h3>
                        <div className="tiebreaker-card p-3 rounded-4 bg-white bg-opacity-5 border-glass">
                            <div className="form-check form-switch d-flex align-items-center gap-3 ps-5">
                                <input
                                    className="form-check-input fs-4"
                                    type="checkbox"
                                    role="switch"
                                    id="tiebreaker"
                                    checked={tiebreaker.enabled}
                                    onChange={handleTiebreakerToggle}
                                />
                                <label className="form-check-label" htmlFor="tiebreaker">
                                    <span className="d-block fw-bold text-white small">Automatic Tiebreaker Round</span>
                                    <span className="d-block text-dim-custom" style={{ fontSize: '10px' }}>{tiebreaker.description}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="summary-card p-4 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-20 h-100 shadow-sm">
                        <h4 className="h6 fw-bold text-primary mb-4 text-uppercase ls-wide">Tournament Summary</h4>
                        <div className="d-flex flex-column gap-4">
                            <div className="summary-item-modern d-flex align-items-center gap-3 p-3 rounded-4 bg-dark-custom border-glass shadow-sm">
                                <div className="icon-box-sm bg-primary bg-opacity-20 text-primary p-2 rounded-3">
                                    <i className="bi bi-layers-fill"></i>
                                </div>
                                <div>
                                    <span className="d-block text-dim-custom small fw-bold text-uppercase" style={{ fontSize: '10px' }}>Total Rounds</span>
                                    <span className="h5 fw-bold text-white mb-0">{rounds.length}</span>
                                </div>
                            </div>

                            <div className="summary-item-modern d-flex align-items-center gap-3 p-3 rounded-4 bg-dark-custom border-glass shadow-sm">
                                <div className="icon-box-sm bg-info bg-opacity-20 text-info p-2 rounded-3">
                                    <i className="bi bi-diagram-3-fill"></i>
                                </div>
                                <div>
                                    <span className="d-block text-dim-custom small fw-bold text-uppercase" style={{ fontSize: '10px' }}>Tiebreaker</span>
                                    <span className="h5 fw-bold text-white mb-0">{tiebreaker.enabled ? 'Active' : 'Disabled'}</span>
                                </div>
                            </div>

                            <div className="summary-item-modern d-flex align-items-center gap-3 p-3 rounded-4 bg-dark-custom border-glass shadow-sm">
                                <div className="icon-box-sm bg-success bg-opacity-20 text-success p-2 rounded-3">
                                    <i className="bi bi-trophy-fill"></i>
                                </div>
                                <div>
                                    <span className="d-block text-dim-custom small fw-bold text-uppercase" style={{ fontSize: '10px' }}>Tournament Focus</span>
                                    <span className="h5 fw-bold text-white mb-0">Elimination</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 pt-4 border-top border-primary border-opacity-20">
                            <button className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-lg transition" onClick={handleSave}>
                                <i className="bi bi-check-circle-fill me-2"></i> Save Configuration
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
