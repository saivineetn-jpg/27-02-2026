import { useState } from 'react'
import '../styles/TournamentSetup.css'

export default function TournamentSetup({ onBack }) {
    const [currentStep, setCurrentStep] = useState(1)
    const [rounds, setRounds] = useState([
        { 
            id: 1, 
            name: 'Round 1', 
            gameType: 'Quiz', 
            participantSource: 'list', // list, previous, auto
            inviteTemplate: 'suggested',
            status: 'draft'
        }
    ])
    
    const [formData, setFormData] = useState({
        tournamentName: '',
        teamFormation: 'individual', // individual, teams
        rounds: rounds,
    })

    const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, 4))
    const handlePrev = () => setCurrentStep(prev => Math.max(prev - 1, 1))

    const addRound = () => {
        const newRound = {
            id: rounds.length + 1,
            name: `Round ${rounds.length + 1}`,
            gameType: 'Quiz',
            participantSource: 'previous',
            inviteTemplate: 'suggested',
            status: 'draft'
        }
        setRounds([...rounds, newRound])
    }

    return (
        <div className="tournament-setup-container container-fluid py-4">
            <div className="setup-wrapper container">
                {/* 1. Header */}
                <header className="setup-header mb-4 p-4 rounded-4 glass-panel border-glass shadow-lg">
                    <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                            <button className="btn-back-circle me-3" onClick={onBack}>
                                <i className="bi bi-arrow-left"></i>
                            </button>
                            <div>
                                <h2 className="fw-bold mb-0 text-white">Create Tournament</h2>
                                <p className="text-secondary-custom small mb-0">Setup your competitive event flow</p>
                            </div>
                        </div>
                        <div className="step-count-pill">Step {currentStep} of 4</div>
                    </div>
                </header>

                {/* 2. Stepper Nav */}
                <div className="custom-stepper mb-5">
                    {[
                        { step: 1, label: 'General', icon: 'bi-trophy' },
                        { step: 2, label: 'Rounds Setup', icon: 'bi-layers' },
                        { step: 3, label: 'Invites', icon: 'bi-envelope' },
                        { step: 4, label: 'Schedule', icon: 'bi-calendar-check' }
                    ].map((item) => (
                        <div key={item.step} className={`stepper-item ${currentStep >= item.step ? 'active' : ''}`}>
                            <div className="stepper-icon">
                                {currentStep > item.step ? <i className="bi bi-check-lg"></i> : <i className={`bi ${item.icon}`}></i>}
                            </div>
                            <span className="stepper-label">{item.label}</span>
                        </div>
                    ))}
                </div>

                {/* 3. Content Area */}
                <div className="setup-content-card p-4 p-md-5 rounded-4 border-glass shadow-lg">
                    
                    {/* STEP 1: General Info */}
                    {currentStep === 1 && (
                        <div className="animate-fade-in">
                            <h4 className="mb-4 text-primary">2.1 & 2.2 Basic Information</h4>
                            <div className="mb-4">
                                <label className="form-label text-secondary-custom">Tournament Name</label>
                                <input 
                                    type="text" 
                                    className="form-control form-control-lg bg-dark-input border-glass text-white" 
                                    placeholder="e.g. Winter Coding Championship"
                                    value={formData.tournamentName}
                                    onChange={(e) => setFormData({...formData, tournamentName: e.target.value})}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="form-label text-secondary-custom d-block">Team Formation</label>
                                <div className="btn-group w-100" role="group">
                                    <input type="radio" className="btn-check" name="teamType" id="indiv" checked={formData.teamFormation === 'individual'} onChange={() => setFormData({...formData, teamFormation: 'individual'})} />
                                    <label className="btn btn-outline-primary py-3" htmlFor="indiv"><i className="bi bi-person me-2"></i>Individual</label>
                                    
                                    <input type="radio" className="btn-check" name="teamType" id="teams" checked={formData.teamFormation === 'teams'} onChange={() => setFormData({...formData, teamFormation: 'teams'})} />
                                    <label className="btn btn-outline-primary py-3" htmlFor="teams"><i className="bi bi-people me-2"></i>Team Based</label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Rounds & Game Setup */}
                    {currentStep === 2 && (
                        <div className="animate-fade-in">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h4 className="mb-0 text-primary">2.3 Configure Rounds</h4>
                                <button className="btn btn-sm btn-outline-primary rounded-pill" onClick={addRound}>
                                    <i className="bi bi-plus-lg me-1"></i> Add Round
                                </button>
                            </div>
                            
                            {rounds.map((round, index) => (
                                <div key={round.id} className="round-card p-3 mb-3 border-glass rounded-3 bg-dark-opacity">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h6 className="mb-0 fw-bold">Round {index + 1}: {round.name}</h6>
                                        <span className="badge bg-primary-soft text-primary">Game: {round.gameType}</span>
                                    </div>
                                    
                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <label className="small text-dim-custom">Game Setup</label>
                                            <select className="form-select form-select-sm bg-dark-input border-glass text-white">
                                                <option>Create New Setup</option>
                                                <option>Import Existing</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="small text-dim-custom">Participants</label>
                                            <select className="form-select form-select-sm bg-dark-input border-glass text-white">
                                                <option>Manual List</option>
                                                <option>Auto-pick from Prev Round</option>
                                                <option>Top Scorers only</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="small text-dim-custom">Action</label>
                                            <button className="btn btn-sm btn-secondary w-100 border-glass"><i className="bi bi-gear me-1"></i> Configure Game</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* STEP 3: Invites */}
                    {currentStep === 3 && (
                        <div className="animate-fade-in">
                            <h4 className="mb-4 text-primary">2.4 Invite Templates</h4>
                            <div className="card bg-dark-opacity border-glass p-4 mb-4">
                                <div className="d-flex align-items-start gap-3">
                                    <div className="icon-box-lg bg-primary-soft text-primary"><i className="bi bi-envelope-paper"></i></div>
                                    <div className="flex-grow-1">
                                        <h5>Suggested Template</h5>
                                        <p className="text-secondary-custom small">Auto-generated email with game link, rules, and schedule details.</p>
                                        <textarea className="form-control bg-dark-input border-glass text-white-50 mb-3" rows="4" readOnly defaultValue="Hi [Participant], You have been invited to Round 1 of our tournament! Click here to join..."></textarea>
                                        <button className="btn btn-sm btn-outline-primary">Edit Custom Template</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: Schedule & Launch */}
                    {currentStep === 4 && (
                        <div className="animate-fade-in text-center py-4">
                            <div className="mb-4">
                                <i className="bi bi-rocket-takeoff text-primary display-1"></i>
                            </div>
                            <h3 className="text-white fw-bold">Ready to Launch?</h3>
                            <p className="text-secondary-custom mb-5">All {rounds.length} rounds are configured. Once launched, you can manage them from the Live Dashboard (2.6).</p>
                            
                            <div className="row justify-content-center text-start g-4 mb-5">
                                {rounds.map((r, i) => (
                                    <div key={i} className="col-md-5">
                                        <div className="p-3 border-glass rounded-3 bg-dark-opacity">
                                            <div className="small text-primary mb-1">Schedule Round {i+1}</div>
                                            <input type="datetime-local" className="form-control form-control-sm bg-dark-input border-glass text-white" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                {/* 4. Action Buttons */}
                <div className="d-flex justify-content-between mt-5">
                    <button 
                        className={`btn btn-lg rounded-pill px-5 border-glass transition ${currentStep === 1 ? 'opacity-0' : 'btn-secondary text-white'}`}
                        onClick={handlePrev}
                        disabled={currentStep === 1}
                    >
                        <i className="bi bi-chevron-left me-2"></i> Back
                    </button>

                    {currentStep < 4 ? (
                        <button className="btn btn-primary btn-lg rounded-pill px-5 shadow-glow-primary" onClick={handleNext}>
                            Continue <i className="bi bi-chevron-right ms-2"></i>
                        </button>
                    ) : (
                        <button className="btn btn-success btn-lg rounded-pill px-5 shadow-glow-success" onClick={() => alert('Tournament Launched!')}>
                            🚀 Launch & Send Invites
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}